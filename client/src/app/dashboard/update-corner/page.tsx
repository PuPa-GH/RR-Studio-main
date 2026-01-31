'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import { Home, ChevronRight, FileText, Layers, Layout } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function UpdateCornerPage() {
    const {
        smartContentHierarchy, fetchSmartContent, updateCornerTitle,
        updateSections, updatePosts, fetchUpdateCorner
    } = useStore();

    // Selection state
    const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
    const [activePageId, setActivePageId] = useState<string | null>(null);
    const [activeTabId, setActiveTabId] = useState<string | null>(null);
    const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

    const router = useRouter();

    useEffect(() => {
        fetchSmartContent();
        fetchUpdateCorner();
    }, [fetchSmartContent, fetchUpdateCorner]);

    // Compute Active Objects
    const activeSection = useMemo(() => {
        if (activeSectionId) {
            return smartContentHierarchy.find(s => s.id === activeSectionId);
        }
        return null;
    }, [smartContentHierarchy, activeSectionId]);

    const activePage = useMemo(() => {
        if (!activeSection) return null;
        if (activePageId) {
            return activeSection.children.find(c => c.id === activePageId);
        }
        return null;
    }, [activeSection, activePageId]);

    useEffect(() => {
        if (activePage && activePage.tabs && activePage.tabs.length > 0) {
            const isValid = activePage.tabs.some(t => t.id === activeTabId);
            if (!isValid || !activeTabId) {
                setActiveTabId(activePage.tabs[0].id);
            }
        } else {
            setActiveTabId(null);
        }
    }, [activePage, activeTabId]);

    // Auto-expand group containing active page
    useEffect(() => {
        if (activePage && activePage.group) {
            setExpandedGroups(prev => ({ ...prev, [activePage.group as string]: true }));
        }
    }, [activePage]);

    // Auto-select first page when section changes
    useEffect(() => {
        if (activeSection && !activePageId) {
            const children = [...(activeSection.children || [])].sort((a, b) => a.order - b.order);
            if (children.length > 0) {
                setActivePageId(children[0].id);
            }
        }
    }, [activeSection, activePageId]);


    return (
        <main className="min-h-screen bg-[#F6F8FA] text-[#1A1A1A] font-sans selection:bg-[#2F6FDB]/10 flex flex-col h-screen overflow-hidden">
            {/* 1. Global Header Strip */}
            <div className="h-[96px] bg-[#0f1115] border-b border-white/5 flex items-center justify-center px-6 shrink-0 z-50 shadow-xl relative">
                <div className="absolute left-6 flex flex-col items-center gap-0.5">
                    <Link href="/" className="p-1.5 text-[#9CA3AF] hover:text-white transition-colors" title="Home">
                        <Home size={20} />
                    </Link>
                    <button
                        onClick={() => { setActiveSectionId(null); setActivePageId(null); }}
                        className={`
                            px-2 py-0.5 text-[10px] font-black transition-all duration-300 whitespace-nowrap uppercase tracking-wider
                            ${!activeSectionId ? 'text-brand-primary' : 'text-[#777] hover:text-[#ccc]'}
                        `}
                    >
                        Highlights
                    </button>
                </div>
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-[#F0F0F0] leading-tight tracking-tight">
                        {activeSection ? activeSection.title : updateCornerTitle}
                    </h1>
                    <p className="text-sm text-[#9CA3AF] leading-tight mt-1 opacity-80">Evidence Based Learning</p>
                </div>
            </div>

            {/* 2. Top Navigation (Parent Sections) */}
            <div className="bg-[#161a20] border-b border-[#27272A] px-6 z-40 h-[64px] shrink-0 flex items-center justify-center overflow-x-auto no-scrollbar">
                <nav className="flex items-center space-x-6">
                    {smartContentHierarchy.sort((a, b) => a.order - b.order).map((section) => {
                        const isActive = activeSectionId === section.id;
                        return (
                            <button
                                key={section.id}
                                onClick={() => { setActiveSectionId(section.id); setActivePageId(null); }}
                                className={`
                                    relative py-4 px-1 text-[14px] font-black transition-all duration-300 whitespace-nowrap uppercase tracking-wider
                                    ${isActive ? 'text-white' : 'text-[#777] hover:text-[#ccc]'}
                                `}
                            >
                                {section.title}
                                {isActive && (
                                    <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#2F6FDB] rounded-t-full shadow-[0_-1px_6px_rgba(47,111,219,0.3)]" />
                                )}
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* 3. Main Split View */}
            <div className="flex-1 flex overflow-hidden">
                {activeSection ? (
                    <>
                        {/* LEFT SIDEBAR: Pages (Children) */}
                        <div className="w-72 bg-[#1e2329] border-r border-[#2d333b] flex flex-col shrink-0 z-30">
                            <div className="px-6 py-4 border-b border-[#2d333b] bg-[#1e2329]">
                                <h2 className="text-xs font-black text-[#6B7280] uppercase tracking-wider opacity-80">
                                    {activeSection.title} Pages
                                </h2>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {(() => {
                                    const children = [...(activeSection.children || [])].sort((a, b) => a.order - b.order);
                                    const groups: Record<string, any[]> = {};
                                    const ungrouped: any[] = [];

                                    children.forEach(page => {
                                        if (page.group && page.group.trim()) {
                                            if (!groups[page.group]) groups[page.group] = [];
                                            groups[page.group].push(page);
                                        } else {
                                            ungrouped.push(page);
                                        }
                                    });

                                    const toggleGroup = (groupName: string) => {
                                        const willExpand = !expandedGroups[groupName];
                                        setExpandedGroups(prev => ({ ...prev, [groupName]: willExpand }));

                                        // Auto-select first page of group if expanding and no active page or current active page is not in this group
                                        if (willExpand) {
                                            const groupPages = groups[groupName] || [];
                                            if (groupPages.length > 0) {
                                                const isAnyPageInGroupActive = groupPages.some(p => p.id === activePageId);
                                                if (!isAnyPageInGroupActive) {
                                                    setActivePageId(groupPages[0].id);
                                                }
                                            }
                                        }
                                    };

                                    return (
                                        <>
                                            {Object.entries(groups).map(([groupName, pages]) => {
                                                const isExpanded = !!expandedGroups[groupName];
                                                return (
                                                    <div key={groupName} className="space-y-1">
                                                        <button
                                                            onClick={() => toggleGroup(groupName)}
                                                            className="w-full flex items-center justify-between px-3 py-2 text-sm font-black text-[#6B7280] tracking-tight hover:text-white transition-colors group"
                                                        >
                                                            <div className="flex items-center gap-2 text-left">
                                                                <ChevronRight
                                                                    size={14}
                                                                    className={`transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
                                                                />
                                                                <span className="leading-tight">{groupName}</span>
                                                            </div>
                                                            <span className="bg-[#2d333b] text-[10px] px-2 py-0.5 rounded-full group-hover:bg-[#2F6FDB] group-hover:text-white transition-colors">
                                                                {pages.length}
                                                            </span>
                                                        </button>

                                                        {isExpanded && (
                                                            <div className="space-y-1 pl-2 border-l border-[#2d333b] ml-4 mt-1">
                                                                {pages.map(page => (
                                                                    <button
                                                                        key={page.id}
                                                                        onClick={() => setActivePageId(page.id)}
                                                                        className={`w-full text-left px-5 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-between group ${activePageId === page.id
                                                                            ? 'bg-[#2F6FDB] text-white shadow-lg shadow-[#2F6FDB]/20'
                                                                            : 'text-[#9CA3AF] hover:bg-[#2d333b] hover:text-white'
                                                                            }`}
                                                                    >
                                                                        <span className="line-clamp-2 leading-tight">{page.title}</span>
                                                                        {activePageId === page.id && <ChevronRight size={14} className="shrink-0 text-white/50 ml-2" />}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}

                                            {/* Render Ungrouped */}
                                            {ungrouped.length > 0 && (
                                                <div className="space-y-1">
                                                    {Object.keys(groups).length > 0 && (
                                                        <div className="px-3 py-2 text-[10px] font-black text-[#6B7280] uppercase tracking-widest opacity-50">
                                                            Other
                                                        </div>
                                                    )}
                                                    {ungrouped.map(page => (
                                                        <button
                                                            key={page.id}
                                                            onClick={() => setActivePageId(page.id)}
                                                            className={`w-full text-left px-5 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-between group ${activePageId === page.id
                                                                ? 'bg-[#2F6FDB] text-white shadow-lg shadow-[#2F6FDB]/20'
                                                                : 'text-[#9CA3AF] hover:bg-[#2d333b] hover:text-white'
                                                                }`}
                                                        >
                                                            <span className="line-clamp-2 leading-tight">{page.title}</span>
                                                            {activePageId === page.id && <ChevronRight size={14} className="shrink-0 text-white/50 ml-2" />}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </>
                                    );
                                })()}
                                {(activeSection.children || []).length === 0 && (
                                    <div className="text-center py-12 px-6">
                                        <div className="w-12 h-12 bg-[#2d333b] rounded-full flex items-center justify-center mx-auto mb-3 text-[#6B7280]">
                                            <FileText size={20} />
                                        </div>
                                        <p className="text-xs text-[#6B7280] font-medium leading-relaxed">
                                            No pages available.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* RIGHT MAIN AREA: Tabbed Content */}
                        <div className="flex-1 overflow-y-auto bg-white p-0 relative">
                            {activePage ? (
                                <div className="max-w-[1600px] mx-auto animate-in fade-in duration-300 flex flex-col h-full">
                                    {/* Tab Navigation */}
                                    {(activePage.tabs || []).length > 0 ? (
                                        <div className="sticky top-0 z-20 bg-[#EAEEF3] border-b border-[#D1D9E0] px-8 pt-2 mb-2 shadow-sm">
                                            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                                                {(activePage.tabs || []).map(tab => {
                                                    const isActive = activeTabId === tab.id;
                                                    return (
                                                        <button
                                                            key={tab.id}
                                                            onClick={() => setActiveTabId(tab.id)}
                                                            className={`
                                                                px-5 py-3 text-[15px] font-bold border-b-[3px] transition-all whitespace-nowrap rounded-t-lg
                                                                ${isActive
                                                                    ? 'border-[#2F6FDB] text-[#2F6FDB] bg-white shadow-sm border-x border-t border-[#D1D9E0] border-b-transparent translate-y-[1px]'
                                                                    : 'border-transparent text-[#64748B] hover:text-[#1A1A1A] hover:bg-white/50'}
                                                            `}
                                                        >
                                                            {tab.title}
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-4 m-8 bg-amber-50 rounded-lg border border-amber-100 text-amber-800 text-sm flex items-center gap-2">
                                            <Layers size={16} />
                                            This page has no content tabs yet.
                                        </div>
                                    )}

                                    {/* Active Tab Content */}
                                    <div className="flex-1 p-6 md:p-8 overflow-y-auto">
                                        {activeTabId && (activePage.tabs || []).find(t => t.id === activeTabId) ? (
                                            <div
                                                className="tiptap prose prose-lg max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-brand-primary prose-a:no-underline hover:prose-a:underline prose-img:rounded-2xl prose-img:mx-auto prose-img:shadow-lg text-[#374151]"
                                                style={{ whiteSpace: 'pre-wrap' }}
                                                dangerouslySetInnerHTML={{ __html: (activePage.tabs || []).find(t => t.id === activeTabId)?.content || '' }}
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center justify-center h-64 text-[#9CA3AF] border-2 border-dashed border-[#E5EAEF] rounded-2xl">
                                                <Layout size={48} className="mb-4 opacity-50" />
                                                <p className="text-sm font-medium">Select a tab to view content</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-[#9CA3AF]">
                                    <div className="w-20 h-20 bg-[#F6F8FA] rounded-full flex items-center justify-center mb-6 shadow-inner">
                                        <Layers size={40} className="text-[#CBD5E1]" />
                                    </div>
                                    <h3 className="text-xl font-bold text-[#1A1A1A] mb-2">Select a Page</h3>
                                    <p className="text-sm max-w-xs text-center leading-relaxed text-[#6B7C93]">
                                        Choose a page from the usage sidebar to view its documentation and guidelines.
                                    </p>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    /* 4. LANDING PAGE VIEW */
                    <div className="flex-1 overflow-y-auto bg-[#F6F8FA] p-12">
                        <div className="max-w-7xl mx-auto space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-700">

                            {updateSections.sort((a, b) => a.order - b.order).map(section => {
                                const posts = updatePosts.filter(p => p.sectionId === section.id).sort((a, b) => a.order - b.order);
                                if (posts.length === 0) return null;
                                return (
                                    <div key={section.id} className="space-y-8">
                                        <div className="flex items-center gap-4">
                                            <div className="h-px flex-1 bg-brand-primary/10" />
                                            <h2 className="text-xs font-black text-[#1A1A1A] uppercase tracking-[0.2em]">{section.title}</h2>
                                            <div className="h-px flex-1 bg-brand-primary/10" />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                            {posts.map(post => {
                                                const handleCardClick = () => {
                                                    if (post.targetSectionId) {
                                                        setActiveSectionId(post.targetSectionId);
                                                        if (post.targetPageId) {
                                                            setActivePageId(post.targetPageId);
                                                            if (post.targetTabId) {
                                                                setActiveTabId(post.targetTabId);
                                                            }
                                                        }
                                                    }
                                                };

                                                return (
                                                    <button
                                                        key={post.id}
                                                        onClick={handleCardClick}
                                                        className="group bg-white border border-[#E5EAEF] rounded-[2rem] p-8 text-left hover:bg-brand-primary/5 hover:border-brand-primary/30 transition-all duration-500 hover:-translate-y-2 flex flex-col h-full shadow-lg hover:shadow-2xl relative overflow-hidden"
                                                    >
                                                        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/5 blur-[64px] group-hover:bg-brand-primary/10 transition-all" />

                                                        <h3 className="text-base font-black text-[#1A1A1A] mb-4 line-clamp-2 leading-tight group-hover:text-brand-primary transition-colors">
                                                            {post.title}
                                                        </h3>
                                                        <p className="text-sm text-[#4B5563] line-clamp-3 leading-relaxed mb-8 flex-1">
                                                            {post.smallContent}
                                                        </p>

                                                        <div className="pt-6 border-t border-[#E5EAEF] flex items-center justify-between mt-auto">
                                                            <span className="text-[10px] font-black text-[#9CA3AF] uppercase tracking-widest">{post.metadata}</span>
                                                            <div className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center text-[#9CA3AF] group-hover:bg-brand-primary group-hover:text-white transition-all transform group-hover:rotate-45">
                                                                <ChevronRight size={18} />
                                                            </div>
                                                        </div>
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                );
                            })}

                            {updateSections.length === 0 && (
                                <div className="flex flex-col items-center justify-center py-40 opacity-20">
                                    <Layers size={64} className="mb-6" />
                                    <p className="text-xl font-bold uppercase tracking-widest text-[#6B7C93]">Discover More Content</p>
                                    <p className="text-sm mt-2">Select a category above to browse the knowledge base</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .no-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </main>
    );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import {
    Plus, Save, Trash2, ChevronRight,
    Activity, Layers, Layout,
    FileText, Search, ArrowLeft, Globe,
    MoveUp, MoveDown
} from 'lucide-react';
import RichTextEditor from '@/components/RichTextEditor';
import { generateId } from './shared/utils';

export default function SmartContentManager() {
    const {
        smartContentHierarchy, fetchSmartContent, saveSmartContentHierarchy,
        updateCornerTitle, updateSections, updatePosts, fetchUpdateCorner,
        addUpdateSection, updateUpdateSection, deleteUpdateSection,
        addUpdatePost, updateUpdatePost, deleteUpdatePost, saveUpdateCornerBulk
    } = useStore();

    // View State
    const [viewMode, setViewMode] = useState<'main' | 'posts'>('main');

    // Main Content (Smart Content) State
    const [localHierarchy, setLocalHierarchy] = useState<any[]>([]);

    // Landing Highlights Local State
    const [localSections, setLocalSections] = useState<any[]>([]);
    const [localPosts, setLocalPosts] = useState<any[]>([]);
    const [localCornerTitle, setLocalCornerTitle] = useState('');

    const [isSaving, setIsSaving] = useState(false);
    const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
    const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
    const [activeTabIds, setActiveTabIds] = useState<Record<string, string>>({});
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchSmartContent();
        fetchUpdateCorner();
    }, [fetchSmartContent, fetchUpdateCorner]);

    useEffect(() => {
        const hierarchy = JSON.parse(JSON.stringify(smartContentHierarchy));
        setLocalHierarchy(hierarchy);
        // Default select first parent
        if (hierarchy.length > 0 && !selectedParentId) {
            setSelectedParentId(hierarchy.sort((a: any, b: any) => a.order - b.order)[0].id);
        }
    }, [smartContentHierarchy]);

    useEffect(() => {
        setLocalSections(JSON.parse(JSON.stringify(updateSections)));
        setLocalPosts(JSON.parse(JSON.stringify(updatePosts)));
        setLocalCornerTitle(updateCornerTitle);
    }, [updateSections, updatePosts, updateCornerTitle]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await saveSmartContentHierarchy(localHierarchy);
            if (viewMode === 'posts') {
                await saveUpdateCornerBulk(localSections, localPosts, localCornerTitle);
            }
            alert('All changes saved successfully!');
        } catch (error) {
            console.error('Save error:', error);
            alert('Failed to save some changes.');
        } finally {
            setIsSaving(false);
        }
    };

    // --- Parent (Section) Handlers ---
    const addParent = () => {
        const newId = generateId();
        const newParent = {
            id: newId,
            title: 'New Section',
            order: localHierarchy.length,
            children: [],
            isExpanded: true
        };
        setLocalHierarchy([...localHierarchy, newParent]);
        setSelectedParentId(newId);
        setSelectedChildId(null);
    };

    const deleteParent = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Delete this section and all its pages?')) {
            const filtered = localHierarchy.filter(p => p.id !== id);
            setLocalHierarchy(filtered);
            if (selectedParentId === id) {
                setSelectedParentId(filtered.length > 0 ? filtered[0].id : null);
                setSelectedChildId(null);
            }
        }
    };

    const updateParent = (id: string, updates: any) => {
        setLocalHierarchy(localHierarchy.map(p => p.id === id ? { ...p, ...updates } : p));
    };

    const moveParent = (index: number, direction: 'up' | 'down') => {
        const sorted = [...localHierarchy].sort((a, b) => a.order - b.order);
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= sorted.length) return;

        // Swap orders
        const tempOrder = sorted[index].order;
        sorted[index].order = sorted[newIndex].order;
        sorted[newIndex].order = tempOrder;

        setLocalHierarchy(sorted);
    };

    // --- Child (Page) Handlers ---
    const addChild = (parentId: string) => {
        const newChildId = generateId();
        setLocalHierarchy(localHierarchy.map(p => {
            if (p.id === parentId) {
                const newChild = {
                    id: newChildId,
                    title: 'New Page',
                    group: '', // New Field
                    order: p.children.length,
                    isStandalone: true,
                    content: '', // legacy
                    children: [], // legacy
                    tabs: [],
                    isExpanded: true
                };
                return { ...p, children: [...p.children, newChild] };
            }
            return p;
        }));
        setSelectedChildId(newChildId);
        setActiveTabIds(prev => ({ ...prev, [newChildId]: '' })); // Reset tab
    };

    const deleteChild = (parentId: string, childId: string) => {
        if (confirm('Delete this page?')) {
            setLocalHierarchy(localHierarchy.map(p => {
                if (p.id === parentId) {
                    return { ...p, children: p.children.filter((c: any) => c.id !== childId) };
                }
                return p;
            }));
            if (selectedChildId === childId) setSelectedChildId(null);
        }
    };

    const updateChild = (parentId: string, childId: string, updates: any) => {
        setLocalHierarchy(localHierarchy.map(p => {
            if (p.id === parentId) {
                return {
                    ...p,
                    children: p.children.map((c: any) => c.id === childId ? { ...c, ...updates } : c)
                };
            }
            return p;
        }));
    };

    const moveChild = (parentId: string, index: number, direction: 'up' | 'down') => {
        setLocalHierarchy(localHierarchy.map(p => {
            if (p.id === parentId) {
                const sorted = [...p.children].sort((a, b) => a.order - b.order);
                const newIndex = direction === 'up' ? index - 1 : index + 1;
                if (newIndex < 0 || newIndex >= sorted.length) return p;

                // Swap orders
                const tempOrder = sorted[index].order;
                sorted[index].order = sorted[newIndex].order;
                sorted[newIndex].order = tempOrder;

                return { ...p, children: sorted };
            }
            return p;
        }));
    };

    // --- Tab Handlers ---
    const addTab = (parentId: string, childId: string) => {
        const tabId = generateId();
        setLocalHierarchy(localHierarchy.map(p => {
            if (p.id === parentId) {
                return {
                    ...p,
                    children: p.children.map((c: any) => {
                        if (c.id === childId) {
                            const newTabs = [...(c.tabs || []), {
                                id: tabId,
                                title: 'New Tab',
                                content: '',
                                order: (c.tabs?.length || 0)
                            }];
                            // Auto select
                            setActiveTabIds(prev => ({ ...prev, [childId]: tabId }));
                            return { ...c, tabs: newTabs };
                        }
                        return c;
                    })
                };
            }
            return p;
        }));
    };

    const updateTab = (parentId: string, childId: string, tabId: string, updates: any) => {
        setLocalHierarchy(localHierarchy.map(p => {
            if (p.id === parentId) {
                return {
                    ...p,
                    children: p.children.map((c: any) => {
                        if (c.id === childId) {
                            return {
                                ...c,
                                tabs: c.tabs?.map((t: any) => t.id === tabId ? { ...t, ...updates } : t)
                            };
                        }
                        return c;
                    })
                };
            }
            return p;
        }));
    };

    const deleteTab = (parentId: string, childId: string, tabId: string) => {
        setLocalHierarchy(localHierarchy.map(p => {
            if (p.id === parentId) {
                return {
                    ...p,
                    children: p.children.map((c: any) => {
                        if (c.id === childId) {
                            const newTabs = c.tabs?.filter((t: any) => t.id !== tabId);
                            // If we deleted the active tab, select another
                            if (activeTabIds[childId] === tabId) {
                                setActiveTabIds(prev => ({ ...prev, [childId]: newTabs.length > 0 ? newTabs[0].id : '' }));
                            }
                            return { ...c, tabs: newTabs };
                        }
                        return c;
                    })
                };
            }
            return p;
        }));
    };

    // Derived Selection
    const selectedParent = localHierarchy.find(p => p.id === selectedParentId);
    const selectedChild = selectedParent?.children.find((c: any) => c.id === selectedChildId);

    // Auto-select tab if none selected
    useEffect(() => {
        if (selectedChild && selectedChild.tabs && selectedChild.tabs.length > 0 && !activeTabIds[selectedChild.id]) {
            setActiveTabIds(prev => ({ ...prev, [selectedChild.id]: selectedChild.tabs[0].id }));
        }
    }, [selectedChild, activeTabIds]);

    const activeTabId = selectedChild ? activeTabIds[selectedChild.id] : null;

    // Filter pages for sidebar
    const filteredPages = selectedParent?.children.filter((c: any) =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

    return (
        <div className="flex flex-col h-full bg-[#0A0C10] overflow-hidden">
            {/* Sub-Header: View Mode Toggle */}
            <div className="bg-black/20 border-b border-white/5 px-6 py-2 flex items-center justify-between shrink-0">
                <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
                    <button
                        onClick={() => setViewMode('main')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'main' ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'text-gray-500 hover:text-white'}`}
                    >
                        Structure Editor
                    </button>
                    <button
                        onClick={() => setViewMode('posts')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'posts' ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'text-gray-500 hover:text-white'}`}
                    >
                        Landing Highlights & Posts
                    </button>
                </div>
                <div className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">
                    Manage Evidence Based Learning Interface
                </div>
            </div>

            {viewMode === 'main' ? (
                <>
                    {/* Top Navigation Bar (Sections) */}
                    <div className="bg-black/40 border-b border-white/5 py-3 px-6 shrink-0 flex items-center justify-between backdrop-blur-md z-20">
                        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar mask-gradient-right">
                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest shrink-0 mr-2">Sections</span>
                            {localHierarchy.sort((a, b) => a.order - b.order).map((parent, idx) => (
                                <div key={parent.id} className="relative flex items-center">
                                    {selectedParentId === parent.id ? (
                                        // Active State: Edit Mode
                                        <div className="flex items-center gap-1 bg-brand-primary rounded-full pl-4 pr-1.5 py-1.5 border border-brand-primary shadow-lg shadow-brand-primary/20 animate-in fade-in zoom-in-95 group/parent">
                                            <input
                                                value={parent.title}
                                                onChange={(e) => updateParent(parent.id, { title: e.target.value })}
                                                className="bg-transparent text-xs font-bold text-white w-32 outline-none placeholder:text-white/50"
                                            />
                                            <div className="w-px h-3 bg-white/20 mx-1" />

                                            {/* Reorder Controls */}
                                            <div className="flex items-center gap-0.5 mr-1">
                                                <button
                                                    onClick={() => moveParent(idx, 'up')}
                                                    disabled={idx === 0}
                                                    className="p-1 text-white/50 hover:text-white disabled:opacity-20 transition-colors"
                                                    title="Move Left"
                                                >
                                                    <MoveUp size={12} className="-rotate-90" />
                                                </button>
                                                <button
                                                    onClick={() => moveParent(idx, 'down')}
                                                    disabled={idx === localHierarchy.length - 1}
                                                    className="p-1 text-white/50 hover:text-white disabled:opacity-20 transition-colors"
                                                    title="Move Right"
                                                >
                                                    <MoveDown size={12} className="-rotate-90" />
                                                </button>
                                            </div>

                                            <div className="w-px h-3 bg-white/20 mx-1" />
                                            <button
                                                onClick={(e) => deleteParent(parent.id, e)}
                                                className="p-1 text-white/70 hover:text-white hover:bg-black/20 rounded-full transition-colors"
                                                title="Delete Section"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    ) : (
                                        // Inactive State: Selectable
                                        <button
                                            onClick={() => { setSelectedParentId(parent.id); setSelectedChildId(null); }}
                                            className="px-4 py-1.5 rounded-full text-xs font-bold transition-all border bg-white/5 text-gray-400 border-white/5 hover:bg-white/10 hover:text-white whitespace-nowrap"
                                        >
                                            {parent.title}
                                        </button>
                                    )}
                                </div>
                            ))}
                            <button
                                onClick={addParent}
                                className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/5 text-[10px] font-bold transition-all flex items-center gap-1"
                            >
                                <Plus size={12} /> New Section
                            </button>
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="ml-4 px-5 py-1.5 bg-brand-primary hover:bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-lg shadow-brand-primary/20 transition-all shrink-0"
                        >
                            {isSaving ? <Activity className="animate-spin" size={14} /> : <Save size={14} />}
                            Save Changes
                        </button>
                    </div>

                    {/* Split Layout */}
                    <div className="flex items-stretch flex-1 overflow-hidden">
                        {/* 1. LEFT SIDEBAR (Pages List) */}
                        <div className="w-80 border-r border-white/5 bg-black/20 flex flex-col shrink-0">
                            <div className="p-6 border-b border-white/5 space-y-4">
                                <div className="flex items-center justify-between">
                                    <h2 className="font-bold text-white flex items-center gap-2">
                                        <FileText size={18} className="text-brand-primary" />
                                        {selectedParent ? selectedParent.title : 'Pages'}
                                    </h2>
                                    {selectedParent && (
                                        <button
                                            onClick={() => addChild(selectedParent.id)}
                                            className="p-1.5 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white rounded-lg transition-all"
                                            title="Create New Page"
                                        >
                                            <Plus size={16} />
                                        </button>
                                    )}
                                </div>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                                    <input
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Find a page..."
                                        className="w-full bg-black border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:border-brand-primary outline-none"
                                    />
                                </div>
                            </div>
                            {/* Pages List with Grouping */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
                                {(() => {
                                    // Group pages
                                    const groups: Record<string, any[]> = {};
                                    const ungrouped: any[] = [];

                                    filteredPages.sort((a: any, b: any) => a.order - b.order).forEach((page: any) => {
                                        if (page.group && page.group.trim()) {
                                            if (!groups[page.group]) groups[page.group] = [];
                                            groups[page.group].push(page);
                                        } else {
                                            ungrouped.push(page);
                                        }
                                    });

                                    return (
                                        <>
                                            {/* Groups */}
                                            {Object.entries(groups).map(([groupName, pages]) => (
                                                <div key={groupName} className="space-y-2">
                                                    <div className="px-2 flex items-center gap-2">
                                                        <div className="h-px flex-1 bg-white/5" />
                                                        <span className="text-sm font-black text-gray-500 tracking-tight">{groupName}</span>
                                                        <div className="h-px flex-1 bg-white/5" />
                                                    </div>
                                                    {pages.map((page, pIdx) => (
                                                        <div key={page.id} className="relative group/card">
                                                            <button
                                                                onClick={() => setSelectedChildId(page.id)}
                                                                className={`w-full group p-3 rounded-xl border text-left transition-all ${selectedChildId === page.id ? 'bg-brand-primary border-brand-primary shadow-lg shadow-brand-primary/20' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
                                                            >
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <h3 className={`font-bold text-sm line-clamp-1 ${selectedChildId === page.id ? 'text-white' : 'text-gray-200'}`}>{page.title}</h3>
                                                                    <ChevronRight size={14} className={selectedChildId === page.id ? 'text-white' : 'text-gray-600'} />
                                                                </div>
                                                            </button>

                                                            {/* Reorder Controls */}
                                                            <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-0.5 opacity-0 group-hover/card:opacity-100 transition-opacity">
                                                                <button
                                                                    onClick={(e) => { e.stopPropagation(); moveChild(selectedParent!.id, pIdx, 'up'); }}
                                                                    disabled={pIdx === 0}
                                                                    className="p-0.5 text-white/50 hover:text-white disabled:opacity-10"
                                                                >
                                                                    <MoveUp size={12} />
                                                                </button>
                                                                <button
                                                                    onClick={(e) => { e.stopPropagation(); moveChild(selectedParent!.id, pIdx, 'down'); }}
                                                                    disabled={pIdx === pages.length - 1}
                                                                    className="p-0.5 text-white/50 hover:text-white disabled:opacity-10"
                                                                >
                                                                    <MoveDown size={12} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ))}

                                            {/* Ungrouped Pages */}
                                            {ungrouped.length > 0 && (
                                                <div className="space-y-2">
                                                    {Object.keys(groups).length > 0 && (
                                                        <div className="px-2 flex items-center gap-2">
                                                            <div className="h-px flex-1 bg-white/5" />
                                                            <span className="text-sm font-black text-gray-500 tracking-tight">Other Pages</span>
                                                            <div className="h-px flex-1 bg-white/5" />
                                                        </div>
                                                    )}
                                                    {ungrouped.map((page, uIdx) => (
                                                        <div key={page.id} className="relative group/card">
                                                            <button
                                                                onClick={() => setSelectedChildId(page.id)}
                                                                className={`w-full group p-3 rounded-xl border text-left transition-all ${selectedChildId === page.id ? 'bg-brand-primary border-brand-primary shadow-lg shadow-brand-primary/20' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
                                                            >
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <h3 className={`font-bold text-sm line-clamp-1 ${selectedChildId === page.id ? 'text-white' : 'text-gray-200'}`}>{page.title}</h3>
                                                                    <ChevronRight size={14} className={selectedChildId === page.id ? 'text-white' : 'text-gray-600'} />
                                                                </div>
                                                            </button>

                                                            {/* Reorder Controls */}
                                                            <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-0.5 opacity-0 group-hover/card:opacity-100 transition-opacity">
                                                                <button
                                                                    onClick={(e) => { e.stopPropagation(); moveChild(selectedParent!.id, uIdx + (Object.keys(groups).length > 0 ? Object.values(groups).flat().length : 0), 'up'); }}
                                                                    disabled={uIdx === 0}
                                                                    className="p-0.5 text-white/50 hover:text-white disabled:opacity-10"
                                                                >
                                                                    <MoveUp size={12} />
                                                                </button>
                                                                <button
                                                                    onClick={(e) => { e.stopPropagation(); moveChild(selectedParent!.id, uIdx + (Object.keys(groups).length > 0 ? Object.values(groups).flat().length : 0), 'down'); }}
                                                                    disabled={uIdx === ungrouped.length - 1}
                                                                    className="p-0.5 text-white/50 hover:text-white disabled:opacity-10"
                                                                >
                                                                    <MoveDown size={12} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </>
                                    );
                                })()}
                                {filteredPages.length === 0 && (
                                    <div className="text-center py-12 opacity-30">
                                        <FileText size={32} className="mx-auto mb-2" />
                                        <p className="text-xs">{selectedParent ? 'No pages found' : 'Select a section'}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 2. RIGHT MAIN AREA (Editor) */}
                        <div className="flex-1 flex flex-col overflow-hidden bg-black">
                            {!selectedChild ? (
                                <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30">
                                    <Globe size={64} className="mb-4" />
                                    <h3 className="text-lg font-bold">Page Editor</h3>
                                    <p className="text-sm">Select a page from the sidebar to start editing</p>
                                </div>
                            ) : (
                                <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-300">
                                    {/* Editor Header */}
                                    <div className="h-20 border-b border-white/5 px-8 flex items-center justify-between shrink-0 bg-black/40 backdrop-blur-md">
                                        <div className="flex items-center gap-6">
                                            <button onClick={() => setSelectedChildId(null)} className="p-2 hover:bg-white/5 rounded-full text-gray-500 hover:text-white transition-all">
                                                <ArrowLeft size={20} />
                                            </button>
                                            <div className="flex items-center gap-4">
                                                <div>
                                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-1">Page Title</label>
                                                    <input
                                                        value={selectedChild.title}
                                                        onChange={(e) => updateChild(selectedParent!.id, selectedChild.id, { title: e.target.value })}
                                                        className="bg-transparent text-xl font-black text-white focus:outline-none border-b border-transparent focus:border-brand-primary/30 min-w-[200px]"
                                                    />
                                                </div>
                                                <div className="h-10 w-px bg-white/10" />
                                                <div>
                                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-1">Group (Optional)</label>
                                                    <input
                                                        value={selectedChild.group || ''}
                                                        onChange={(e) => updateChild(selectedParent!.id, selectedChild.id, { group: e.target.value })}
                                                        placeholder="e.g. Head & Neck"
                                                        className="bg-white/5 text-xs font-bold text-white px-3 py-2 rounded-lg border border-white/10 focus:border-brand-primary outline-none"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => deleteChild(selectedParent!.id, selectedChild.id)}
                                                className="p-2.5 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                                                title="Delete Page"
                                            >
                                                <Trash2 size={20} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Main Workspace - Tabbed Editor */}
                                    <div className="flex-1 flex flex-col p-8 overflow-hidden">
                                        <div className="flex-1 flex flex-col bg-[#F9FAFB] rounded-3xl border border-white/10 overflow-hidden text-black transition-colors duration-500">
                                            {/* Tab Strip */}
                                            <div className="bg-white border-b border-gray-200 p-2 overflow-x-auto selection:bg-brand-primary/20 shrink-0">
                                                <div className="flex items-center gap-2">
                                                    {(selectedChild.tabs || []).map((tab: any) => {
                                                        const isActive = activeTabId === tab.id;
                                                        return (
                                                            <div key={tab.id} className="group relative flex-shrink-0">
                                                                <input
                                                                    value={tab.title}
                                                                    onChange={(e) => updateTab(selectedParent!.id, selectedChild.id, tab.id, { title: e.target.value })}
                                                                    onClick={() => setActiveTabIds(prev => ({ ...prev, [selectedChild.id]: tab.id }))}
                                                                    className={`w-36 px-4 py-2.5 rounded-t-lg text-xs font-bold border-b-2 outline-none transition-all ${isActive
                                                                        ? 'bg-brand-primary/5 text-brand-primary border-brand-primary'
                                                                        : 'bg-transparent text-gray-500 border-transparent hover:bg-gray-50 hover:text-gray-700'
                                                                        }`}
                                                                    placeholder="Tab Name"
                                                                />
                                                                <button
                                                                    onClick={() => deleteTab(selectedParent!.id, selectedChild.id, tab.id)}
                                                                    className="absolute top-1 right-1 bg-white text-gray-300 hover:text-red-500 rounded-full p-0.5 shadow-sm border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity"
                                                                    title="Delete Tab"
                                                                >
                                                                    <Trash2 size={10} />
                                                                </button>
                                                            </div>
                                                        );
                                                    })}
                                                    <button
                                                        onClick={() => addTab(selectedParent!.id, selectedChild.id)}
                                                        className="px-3 py-2 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700 text-xs font-bold transition-all flex gap-1 whitespace-nowrap items-center"
                                                    >
                                                        <Plus size={14} /> Add Tab
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Content Editor */}
                                            <div className="flex-1 overflow-hidden relative bg-[#F9FAFB]">
                                                {(selectedChild.tabs || []).length > 0 && activeTabId ? (
                                                    (selectedChild.tabs || []).map((tab: any) => {
                                                        if (tab.id !== activeTabId) return null;
                                                        return (
                                                            <div key={tab.id} className="absolute inset-0 flex flex-col animate-in fade-in duration-300">
                                                                <div className="px-6 py-2 bg-gray-50 border-b border-gray-200 flex justify-between items-center shrink-0">
                                                                    <span className="text-[10px] font-black uppercase text-gray-400">Editing Tab Content</span>
                                                                    <div className="text-[10px] text-gray-400 font-mono">ID: {tab.id}</div>
                                                                </div>
                                                                <RichTextEditor
                                                                    value={tab.content || ''}
                                                                    onChange={(val) => updateTab(selectedParent!.id, selectedChild.id, tab.id, { content: val })}
                                                                    height="100%"
                                                                    backgroundColor="#F9FAFB"
                                                                    placeholder={`Start writing content for ${tab.title}...`}
                                                                />
                                                            </div>
                                                        );
                                                    })
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                                        <Layers size={48} className="mb-4 opacity-30" />
                                                        <h3 className="text-sm font-bold text-gray-500">No Active Tab</h3>
                                                        <p className="text-xs">Create or select a tab to start editing content.</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            ) : (
                /* LANDING PAGE HIGHLIGHTS EDITOR */
                <div className="flex-1 overflow-y-auto p-12 bg-black">
                    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Title Editor */}
                        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
                            <label className="text-[10px] font-black text-brand-primary uppercase tracking-widest block mb-1">Landing Page Header Title</label>
                            <input
                                value={localCornerTitle}
                                onChange={(e) => setLocalCornerTitle(e.target.value)}
                                className="bg-transparent text-3xl font-black text-white w-full outline-none focus:border-b border-white/20 pb-2"
                                placeholder="e.g. Evidence Based Learning"
                            />
                        </div>

                        {/* Categories (Sections) */}
                        <div className="grid grid-cols-1 gap-8">
                            {[...localSections].sort((a, b) => a.order - b.order).map((section) => (
                                <div key={section.id} className="bg-white/5 border border-white/10 rounded-3xl p-8 group/section relative overflow-hidden">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="flex-1 mr-8">
                                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-1">Highlight Category Name</label>
                                            <input
                                                value={section.title}
                                                onChange={(e) => setLocalSections(localSections.map(s => s.id === section.id ? { ...s, title: e.target.value } : s))}
                                                className="bg-transparent text-xl font-black text-white w-full outline-none border-b border-transparent focus:border-brand-primary/50 pb-1"
                                                placeholder="e.g. Recent Updates in Onco-Imaging"
                                            />
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button onClick={() => setLocalSections(localSections.filter(s => s.id !== section.id))} className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover/section:opacity-100">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Posts Grid (3 Cards as requested) */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {[...localPosts].filter(p => p.sectionId === section.id).sort((a, b) => a.order - b.order).map((post) => (
                                            <div key={post.id} className="bg-black/40 border border-white/5 rounded-2xl p-6 relative group/post hover:border-brand-primary/30 transition-all flex flex-col">
                                                <input
                                                    value={post.title}
                                                    onChange={(e) => setLocalPosts(localPosts.map(p => p.id === post.id ? { ...p, title: e.target.value } : p))}
                                                    className="bg-transparent font-bold text-white w-full mb-3 outline-none text-sm"
                                                    placeholder="Post Title"
                                                />
                                                <textarea
                                                    value={post.smallContent}
                                                    onChange={(e) => setLocalPosts(localPosts.map(p => p.id === post.id ? { ...p, smallContent: e.target.value } : p))}
                                                    className="bg-transparent text-xs text-gray-400 w-full flex-1 outline-none resize-none min-h-[60px]"
                                                    placeholder="Small content summary..."
                                                />
                                                <input
                                                    value={post.metadata}
                                                    onChange={(e) => setLocalPosts(localPosts.map(p => p.id === post.id ? { ...p, metadata: e.target.value } : p))}
                                                    className="bg-transparent text-[10px] text-gray-600 font-mono w-full mt-4 outline-none uppercase"
                                                    placeholder="Metadata (e.g. Jan 2024)"
                                                />

                                                {/* Navigation Target Selection */}
                                                <div className="mt-4 pt-4 border-t border-white/5 space-y-2">
                                                    <label className="text-[8px] font-black text-brand-primary uppercase tracking-widest block">Linked Content Target</label>
                                                    <select
                                                        value={post.targetSectionId || ''}
                                                        onChange={(e) => setLocalPosts(localPosts.map(p => p.id === post.id ? { ...p, targetSectionId: e.target.value, targetPageId: '', targetTabId: '' } : p))}
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] text-gray-300 outline-none"
                                                    >
                                                        <option value="">Select Section</option>
                                                        {localHierarchy.map(h => <option key={h.id} value={h.id}>{h.title}</option>)}
                                                    </select>

                                                    {post.targetSectionId && (
                                                        <select
                                                            value={post.targetPageId || ''}
                                                            onChange={(e) => setLocalPosts(localPosts.map(p => p.id === post.id ? { ...p, targetPageId: e.target.value, targetTabId: '' } : p))}
                                                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] text-gray-300 outline-none"
                                                        >
                                                            <option value="">Select Page</option>
                                                            {localHierarchy.find(h => h.id === post.targetSectionId)?.children.map((c: any) => (
                                                                <option key={c.id} value={c.id}>{c.title}</option>
                                                            ))}
                                                        </select>
                                                    )}

                                                    {post.targetPageId && (
                                                        <select
                                                            value={post.targetTabId || ''}
                                                            onChange={(e) => setLocalPosts(localPosts.map(p => p.id === post.id ? { ...p, targetTabId: e.target.value } : p))}
                                                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] text-gray-300 outline-none"
                                                        >
                                                            <option value="">Select Tab</option>
                                                            {localHierarchy.find(h => h.id === post.targetSectionId)?.children.find((c: any) => c.id === post.targetPageId)?.tabs?.map((t: any) => (
                                                                <option key={t.id} value={t.id}>{t.title}</option>
                                                            ))}
                                                        </select>
                                                    )}
                                                </div>

                                                <button onClick={() => setLocalPosts(localPosts.filter(p => p.id !== post.id))} className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover/post:opacity-100 transition-opacity shadow-lg">
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        ))}

                                        {/* Add Post Card */}
                                        <button
                                            onClick={() => setLocalPosts([...localPosts, {
                                                id: generateId(),
                                                title: 'New Update Post',
                                                smallContent: 'Summary of the update...',
                                                content: '',
                                                sectionId: section.id,
                                                isFeatured: false,
                                                order: localPosts.filter(p => p.sectionId === section.id).length,
                                                metadata: 'RECENT'
                                            }])}
                                            className="border-2 border-dashed border-white/5 hover:border-brand-primary/30 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-gray-500 hover:text-brand-primary transition-all group"
                                        >
                                            <Plus size={24} className="group-hover:scale-110 transition-transform" />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Add Card</span>
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {/* Add Category */}
                            <button
                                onClick={() => setLocalSections([...localSections, { id: generateId(), title: 'New Category', order: localSections.length, layoutPosition: 'none' }])}
                                className="w-full py-6 border-2 border-dashed border-white/5 hover:border-brand-primary/30 rounded-3xl flex flex-col items-center justify-center gap-3 text-gray-400 hover:text-white transition-all group"
                            >
                                <Layout size={32} className="opacity-40 group-hover:scale-110 transition-transform" />
                                <span className="text-xs font-black uppercase tracking-[0.2em]">Add New Landing Category</span>
                            </button>
                        </div>

                        <div className="h-20" /> {/* Spacer */}

                        {/* Floating Save Button duplication for convenience in long lists */}
                        <div className="fixed bottom-8 right-8 z-50">
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="px-8 py-3 bg-brand-primary hover:bg-blue-600 text-white rounded-2xl text-sm font-black flex items-center gap-3 shadow-[0_8px_32px_rgba(47,111,219,0.4)] transition-all hover:-translate-y-1 active:scale-95"
                            >
                                {isSaving ? <Activity className="animate-spin" size={18} /> : <Save size={18} />}
                                Save All landing Configuration
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

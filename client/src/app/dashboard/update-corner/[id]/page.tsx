'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { Home, ArrowLeft, Bookmark, Share2, Printer, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function UpdatePostDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { smartContentHierarchy, fetchSmartContent, updateCornerTitle, fetchUpdateCorner } = useStore();
    const [contentItem, setContentItem] = useState<{ title: string; content?: string; parentTitle?: string } | null>(null);

    useEffect(() => {
        if (smartContentHierarchy.length === 0) {
            fetchSmartContent();
            fetchUpdateCorner();
        }
    }, [smartContentHierarchy.length, fetchSmartContent, fetchUpdateCorner]);

    useEffect(() => {
        let foundItem: { title: string; content?: string; parentTitle?: string } | null = null;

        for (const parent of smartContentHierarchy) {
            const child = parent.children.find(c => c.id === id);
            if (child) {
                foundItem = {
                    title: child.title,
                    content: child.content,
                    parentTitle: parent.title
                };
                break;
            }
            for (const child of parent.children) {
                const grandchild = child.children?.find(gc => gc.id === id);
                if (grandchild) {
                    foundItem = {
                        title: grandchild.title,
                        content: grandchild.content,
                        parentTitle: `${parent.title} / ${child.title}`
                    };
                    break;
                }
            }
            if (foundItem) break;
        }

        if (foundItem) {
            setContentItem(foundItem);
        }
    }, [id, smartContentHierarchy]);

    if (!contentItem) {
        return (
            <div className="min-h-screen bg-[#F6F8FA] flex items-center justify-center">
                <div className="flex flex-col items-center">
                    <div className="w-8 h-8 border-2 border-[#2F6FDB] border-t-transparent rounded-full animate-spin mb-4" />
                    <p className="text-sm text-[#6B7C93]">Loading clinical brief...</p>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#F6F8FA] text-[#1A1A1A] font-sans">
            {/* Top Bar - Refined: Dark & Centered to match main page */}
            <div className="h-[72px] bg-[#1A1A1A] border-b border-white/5 flex items-center justify-center px-6 sticky top-0 z-50">
                <Link href="/dashboard" className="absolute left-6 p-2 text-[#9CA3AF] hover:text-white transition-colors">
                    <Home size={22} />
                </Link>

                <div className="text-center hidden md:block">
                    <span className="text-xs font-black text-[#2F6FDB] uppercase tracking-wider mb-1 block">
                        {updateCornerTitle} / {contentItem.parentTitle}
                    </span>
                    <h1 className="text-sm font-bold text-[#F0F0F0] line-clamp-1 max-w-md">
                        {contentItem.title}
                    </h1>
                </div>

                <div className="absolute right-6 flex items-center space-x-1">
                    <button className="p-2 text-[#9CA3AF] hover:bg-white/5 rounded-lg transition-colors" title="Print">
                        <Printer size={18} />
                    </button>
                    <button className="p-2 text-[#9CA3AF] hover:bg-white/5 rounded-lg transition-colors" title="Save">
                        <Bookmark size={18} />
                    </button>
                    <button className="p-2 text-[#9CA3AF] hover:bg-white/5 rounded-lg transition-colors" title="Share">
                        <Share2 size={18} />
                    </button>
                </div>
            </div>

            {/* Back Nav */}
            <div className="max-w-3xl mx-auto px-6 pt-12">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-xs font-bold text-[#6B7C93] hover:text-[#2F6FDB] uppercase tracking-wider transition-colors group mb-8"
                >
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Knowledge Feed
                </button>

                <article className="bg-white rounded-3xl border border-[#E5EAEF] p-8 md:p-12 shadow-sm mb-20">
                    <header className="mb-8 space-y-3">
                        <div className="inline-block px-3 py-1 rounded bg-[#EAF1FF] text-[#2F6FDB] text-xs font-bold uppercase tracking-wider">
                            Clinical Guidance
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold text-[#1A1A1A] leading-tight tracking-tight">
                            {contentItem.title}
                        </h1>
                        <div className="pt-6 border-t border-[#F6F8FA] flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-[#2F6FDB] flex items-center justify-center text-[10px] font-bold text-white shadow-sm border border-white/10">
                                    RS
                                </div>
                                <div>
                                    <div className="text-xs font-bold text-[#1A1A1A]">Radiology Studio Editorial</div>
                                    <div className="text-[10px] text-[#6B7C93]">Official Clinical Protocol</div>
                                </div>
                            </div>
                        </div>
                    </header>

                    <div
                        className="text-[15px] leading-relaxed text-[#2D3748] prose prose-blue max-w-none prose-p:my-5 prose-headings:text-[#1A1A1A] prose-strong:text-[#1A1A1A]"
                    >
                        {contentItem.content ? (
                            <div className="ql-snow">
                                <div className="tiptap p-0" style={{ whiteSpace: 'pre-wrap' }} dangerouslySetInnerHTML={{ __html: contentItem.content }} />
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <p className="text-sm text-[#6B7C93] mb-6">Select a sub-topic to explore further:</p>
                                <div className="grid gap-3">
                                    {/* We need to re-fetch or find the sub-subsections for this item if it's a Level 2 item with children */}
                                    {(() => {
                                        const parent = smartContentHierarchy.find(p => p.children.some(c => c.id === id));
                                        const currentSubsection = parent?.children.find(c => c.id === id);
                                        if (currentSubsection?.children && currentSubsection.children.length > 0) {
                                            return currentSubsection.children.sort((a, b) => a.order - b.order).map(gc => (
                                                <Link
                                                    key={gc.id}
                                                    href={`/dashboard/update-corner/${gc.id}`}
                                                    className="flex items-center justify-between p-4 bg-[#F1F4F8] border border-[#E5EAEF] rounded-xl hover:border-[#2F6FDB]/50 hover:bg-white transition-all group/sub"
                                                >
                                                    <span className="text-sm font-bold text-[#1A1A1A] group-hover/sub:text-[#2F6FDB] transition-colors">{gc.title}</span>
                                                    <ChevronRight size={16} className="text-[#6B7C93] group-hover/sub:text-[#2F6FDB] transition-transform group-hover/sub:translate-x-1" />
                                                </Link>
                                            ));
                                        }
                                        return <p className="italic text-[#6B7C93]">No additional content or sub-sections available for this brief.</p>;
                                    })()}
                                </div>
                            </div>
                        )}
                    </div>
                </article>
            </div>

            <style jsx global>{`
                .prose p {
                    margin-top: 1.25em !important;
                    margin-bottom: 1.25em !important;
                }
                .prose strong {
                    color: #1A1A1A;
                    font-weight: 600;
                }
            `}</style>
        </main>
    );
}

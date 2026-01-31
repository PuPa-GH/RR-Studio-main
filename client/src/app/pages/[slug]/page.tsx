'use client';

import React, { useEffect, useState } from 'react';
import { useStore, CustomPage } from '@/store/useStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { Layout, ArrowLeft, Calendar, FileText } from 'lucide-react';

export default function CustomPageView({ params }: { params: { slug: string } }) {
    const { customPages, fetchCustomPages, landingConfig, fetchLandingConfig } = useStore();
    const [page, setPage] = useState<CustomPage | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTabId, setActiveTabId] = useState<string | null>(null);

    useEffect(() => {
        fetchCustomPages();
        fetchLandingConfig();
    }, [fetchCustomPages, fetchLandingConfig]);

    useEffect(() => {
        if (customPages.length > 0) {
            const found = customPages.find(p => p.slug === params.slug);
            setPage(found || null);
            setIsLoading(false);
        } else {
            // Give it a moment to load if empty initially (state mismatch)
            const timer = setTimeout(() => setIsLoading(false), 1000);
            return () => clearTimeout(timer);
        }
    }, [customPages, params.slug]);

    // Set default active tab
    useEffect(() => {
        if (page?.type === 'tabs' && page.tabs && page.tabs.length > 0 && !activeTabId) {
            const sortedTabs = [...page.tabs].sort((a, b) => a.order - b.order);
            setActiveTabId(sortedTabs[0].id);
        }
    }, [page]);

    if (isLoading && !page) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="w-8 h-8 bg-brand-primary/20 rounded-lg mb-4"></div>
                    <div className="h-4 w-32 bg-white/10 rounded"></div>
                </div>
            </div>
        );
    }

    if (!page) {
        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center text-center p-8">
                <FileText size={64} className="text-gray-800 mb-6" />
                <h1 className="text-4xl font-bold text-white mb-4">Page Not Found</h1>
                <p className="text-gray-400 mb-8">The page you are looking for doesn't exist or has been moved.</p>
                <Link href="/" className="px-6 py-3 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-colors">
                    Back to Home
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F9FAFB] text-gray-900 selection:bg-brand-primary/20 selection:text-brand-primary">
            {/* Navbar for context */}
            <nav className="border-b border-gray-200 backdrop-blur-md fixed w-full z-50 bg-white/80">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <Link href="/" className="flex items-center gap-2 group">
                            <ArrowLeft size={18} className="text-gray-500 group-hover:text-black transition-colors" />
                            <span className="font-bold text-sm text-gray-500 group-hover:text-black transition-colors">Back</span>
                        </Link>
                        <div className="font-bold text-lg tracking-tight text-black">
                            {landingConfig?.branding?.logoName || 'Radiology Studio'}
                        </div>
                        <div className="w-8"></div> {/* Spacer */}
                    </div>
                </div>
            </nav>

            <main className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto relative">
                <article className="relative z-10">
                    <header className="mb-12 text-center">
                        <h1 className="text-4xl md:text-5xl font-black mb-6 tracking-tight leading-tight text-gray-900">
                            {page.title}
                        </h1>
                        <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                            <Calendar size={14} />
                            Last updated: {new Date(page.updatedAt).toLocaleDateString()}
                        </div>
                    </header>

                    {/* Content Rendering based on Type */}
                    {(!page.type || page.type === 'article') ? (
                        <div
                            className="tiptap prose prose-lg max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-brand-primary prose-a:no-underline hover:prose-a:underline prose-img:rounded-2xl prose-img:mx-auto prose-img:shadow-lg"
                            style={{ whiteSpace: 'pre-wrap' }}
                            dangerouslySetInnerHTML={{ __html: page.content }}
                        />
                    ) : page.type === 'gallery' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {(page.cards || []).map((card) => (
                                <div key={card.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-xl hover:border-brand-primary/20 transition-all duration-300 group flex flex-col h-full">
                                    {/* Card Image */}
                                    <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                                        {card.imageUrl ? (
                                            <img
                                                src={card.imageUrl}
                                                alt={card.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                <Layout size={48} />
                                            </div>
                                        )}
                                    </div>

                                    {/* Card Content */}
                                    <div className="p-6 flex flex-col flex-1">
                                        <h3 className="text-xl font-bold text-gray-900 mb-1 leading-tight group-hover:text-brand-primary transition-colors">
                                            {card.title}
                                        </h3>
                                        {card.subtitle && (
                                            <div className="text-sm font-semibold text-brand-primary uppercase tracking-wider mb-4">
                                                {card.subtitle}
                                            </div>
                                        )}
                                        <p className="text-gray-600 text-sm leading-relaxed mb-6 flex-1">
                                            {card.description}
                                        </p>

                                        {/* Optional Link Button */}
                                        {card.url && (
                                            <a
                                                href={card.url}
                                                className="mt-auto w-full py-2.5 px-4 bg-gray-100 hover:bg-brand-primary hover:text-white text-gray-700 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                                            >
                                                Learn More <ArrowLeft size={16} className="rotate-180" />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : page.type === 'tabs' ? (
                        // TABBED LAYOUT
                        <div className="w-full">
                            {/* Tabs Navigation */}
                            <div className="flex items-center gap-0 border-b border-gray-200 mb-8 overflow-x-auto no-scrollbar">
                                {(page.tabs || []).sort((a, b) => a.order - b.order).map((tab) => {
                                    const isActive = activeTabId === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTabId(tab.id)}
                                            className={`
                                                px-6 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap
                                                ${isActive
                                                    ? 'border-brand-primary text-brand-primary'
                                                    : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'}
                                            `}
                                        >
                                            {tab.title}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Active Tab Content */}
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                {activeTabId && (page.tabs || []).find(t => t.id === activeTabId) ? (
                                    <div
                                        className="tiptap prose prose-lg max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-brand-primary prose-a:no-underline hover:prose-a:underline prose-img:rounded-2xl prose-img:mx-auto prose-img:shadow-lg"
                                        style={{ whiteSpace: 'pre-wrap' }}
                                        dangerouslySetInnerHTML={{ __html: (page.tabs || []).find(t => t.id === activeTabId)?.content || '' }}
                                    />
                                ) : (
                                    <div className="py-12 text-center text-gray-400">
                                        Select a section to view content
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : null}
                </article>
            </main>

            {/* Simple Footer */}
            <footer className="py-12 border-t border-gray-200 text-center text-gray-500 text-sm">
                <p>&copy; {new Date().getFullYear()} {landingConfig?.branding?.logoName || 'Radiology Studio'}. All rights reserved.</p>
            </footer>
        </div>
    );
}

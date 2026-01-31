'use client';

import React, { useRef, useEffect, useState } from 'react';
import { InfoSection } from '../store/useStore';
import { List, ChevronRight } from 'lucide-react';

interface ModuleInfoDisplayProps {
    sections: InfoSection[];
    legacyContent?: string;
}

export default function ModuleInfoDisplay({ sections = [], legacyContent }: ModuleInfoDisplayProps) {
    const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const observer = useRef<IntersectionObserver | null>(null);

    useEffect(() => {
        const options = {
            root: scrollContainerRef.current,
            rootMargin: '-10% 0px -80% 0px',
            threshold: 0
        };

        observer.current = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setActiveSectionId(entry.target.id);
                }
            });
        }, options);

        sections.forEach((section) => {
            const el = document.getElementById(`section-${section.id}`);
            if (el) observer.current?.observe(el);
        });

        return () => observer.current?.disconnect();
    }, [sections]);

    const scrollToSection = (id: string) => {
        const element = document.getElementById(`section-${id}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    if (sections.length === 0 && !legacyContent) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 p-8 text-center bg-slate-50">
                <div className="bg-slate-100 p-4 rounded-full mb-4">
                    <List size={32} className="text-slate-400" />
                </div>
                <p>No reference information available for this module.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full overflow-hidden bg-slate-50 relative">
            {/* Horizontal Jump Links - Top Navigation */}
            {sections.length > 0 && (
                <div className="border-b border-slate-700 bg-slate-800 shrink-0 overflow-x-auto">
                    <div className="flex items-center px-4 py-1 space-x-2 min-w-max">
                        {sections.map((section) => (
                            <button
                                key={section.id}
                                onClick={() => scrollToSection(section.id)}
                                className={`px-4 py-2 rounded-t-lg text-sm font-semibold transition-all whitespace-nowrap flex items-center ${activeSectionId === `section-${section.id}`
                                    ? 'bg-slate-50 text-brand-primary border-b-2 border-brand-primary shadow-sm'
                                    : 'text-slate-300 hover:bg-slate-700 hover:text-slate-100'
                                    }`}
                            >
                                <ChevronRight
                                    size={12}
                                    className={`mr-1.5 transition-transform ${activeSectionId === `section-${section.id}` ? 'rotate-90' : ''
                                        }`}
                                />
                                {section.title}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Main Content Area - Continuous Scroll */}
            <div
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto scroll-smooth custom-scrollbar-light bg-slate-50"
            >
                <div className="max-w-5xl mx-auto p-6 md:p-10">
                    {/* Legacy Content Display */}
                    {legacyContent && sections.length === 0 && (
                        <div
                            className="tiptap prose prose-lg max-w-none text-slate-700"
                            style={{ whiteSpace: 'pre-wrap' }}
                            dangerouslySetInnerHTML={{ __html: legacyContent }}
                        />
                    )}

                    {/* All Sections - Continuous Scroll */}
                    {sections.map((section, idx) => (
                        <div
                            key={section.id}
                            id={`section-${section.id}`}
                            className={`mb-16 last:mb-0 scroll-mt-6`}
                        >
                            <div
                                className={`flex items-center space-x-3 mb-6 pb-4 ${section.titleBgColor && section.titleBgColor !== 'transparent'
                                    ? 'px-4 py-3 rounded-lg border border-slate-200'
                                    : 'border-b border-slate-200'
                                    }`}
                                style={{
                                    backgroundColor: section.titleBgColor && section.titleBgColor !== 'transparent'
                                        ? section.titleBgColor
                                        : 'transparent'
                                }}
                            >
                                <div className="w-1.5 h-8 bg-brand-primary rounded-full shadow-[0_0_8px_rgba(37,99,235,0.2)]"></div>
                                <h2
                                    className="text-2xl font-bold"
                                    style={{ color: section.titleColor || '#0f172a' }}
                                >
                                    {section.title}
                                </h2>
                            </div>

                            <div
                                className="tiptap prose prose-lg max-w-none text-slate-700 leading-relaxed"
                                style={{ whiteSpace: 'pre-wrap' }}
                                dangerouslySetInnerHTML={{ __html: section.content }}
                            />
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
}

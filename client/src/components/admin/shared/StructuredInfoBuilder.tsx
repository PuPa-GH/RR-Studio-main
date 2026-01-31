'use client';

import React from 'react';
import { Plus, List, Trash2, ChevronUp, ChevronDown, Info } from 'lucide-react';
import { InfoSection } from '@/store/useStore';
import { generateId } from './utils';
import RichTextEditor from '@/components/RichTextEditor';

export default function StructuredInfoBuilder({
    sections = [],
    onChange
}: {
    sections: InfoSection[],
    onChange: (sections: InfoSection[]) => void
}) {
    const addSection = (title = 'New Section') => {
        const newSection: InfoSection = {
            id: generateId(),
            title,
            content: ''
        };
        onChange([...sections, newSection]);
    };

    const updateSection = (id: string, updates: Partial<InfoSection>) => {
        onChange(sections.map(s => s.id === id ? { ...s, ...updates } : s));
    };

    const deleteSection = (id: string) => {
        if (confirm('Are you sure you want to delete this section?')) {
            onChange(sections.filter(s => s.id !== id));
        }
    };

    const moveSection = (index: number, direction: 'up' | 'down') => {
        const newSections = [...sections];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex >= 0 && targetIndex < newSections.length) {
            [newSections[index], newSections[targetIndex]] = [newSections[targetIndex], newSections[index]];
            onChange(newSections);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-800 flex items-center">
                    <List size={20} className="mr-2 text-brand-primary" />
                    Structured Information Sections
                </h3>
                <button
                    onClick={() => addSection()}
                    className="px-4 py-1.5 bg-brand-primary/10 border border-brand-primary/30 text-xs font-bold text-brand-primary hover:bg-brand-primary hover:text-white rounded-lg transition-all flex items-center"
                >
                    <Plus size={14} className="mr-1.5" />
                    Add Custom Section
                </button>
            </div>

            {sections.length === 0 ? (
                <div className="py-12 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 text-center">
                    <p className="text-slate-500 mb-4 text-sm font-medium italic">No structured sections added yet.</p>
                    <p className="text-xs text-slate-400">Use the buttons above to add categories like Pitfalls, Staging, or Protocols.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {sections.map((section, idx) => (
                        <div key={section.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden group shadow-sm">
                            {/* Section Header */}
                            <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                                <div className="flex items-center flex-1 mr-4">
                                    <div className="flex flex-col mr-3 space-y-1">
                                        <button
                                            onClick={() => moveSection(idx, 'up')}
                                            disabled={idx === 0}
                                            className="text-slate-400 hover:text-brand-primary disabled:opacity-20"
                                        >
                                            <ChevronUp size={14} />
                                        </button>
                                        <button
                                            onClick={() => moveSection(idx, 'down')}
                                            disabled={idx === sections.length - 1}
                                            className="text-slate-400 hover:text-brand-primary disabled:opacity-20"
                                        >
                                            <ChevronDown size={14} />
                                        </button>
                                    </div>
                                    <input
                                        type="text"
                                        value={section.title}
                                        onChange={(e) => updateSection(section.id, { title: e.target.value })}
                                        className="bg-transparent text-sm font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-primary/50 rounded px-2 py-1 w-full"
                                        placeholder="Section Title (e.g. Clinical Pitfalls)"
                                    />
                                </div>

                                {/* Color Pickers */}
                                <div className="flex items-center space-x-2 mr-2">
                                    {/* Text Color Picker */}
                                    <div className="flex flex-col items-center">
                                        <label className="text-[9px] text-slate-500 mb-1">Text</label>
                                        <select
                                            value={section.titleColor || '#1e293b'}
                                            onChange={(e) => updateSection(section.id, { titleColor: e.target.value })}
                                            className="text-xs border border-slate-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand-primary/50"
                                            style={{ color: section.titleColor || '#1e293b' }}
                                        >
                                            <option value="#1e293b" style={{ color: '#1e293b' }}>Default</option>
                                            <option value="#1e40af" style={{ color: '#1e40af' }}>Blue</option>
                                            <option value="#4338ca" style={{ color: '#4338ca' }}>Indigo</option>
                                            <option value="#7c3aed" style={{ color: '#7c3aed' }}>Purple</option>
                                            <option value="#059669" style={{ color: '#059669' }}>Green</option>
                                            <option value="#dc2626" style={{ color: '#dc2626' }}>Red</option>
                                        </select>
                                    </div>

                                    {/* Background Color Picker */}
                                    <div className="flex flex-col items-center">
                                        <label className="text-[9px] text-slate-500 mb-1">Background</label>
                                        <select
                                            value={section.titleBgColor || 'transparent'}
                                            onChange={(e) => updateSection(section.id, { titleBgColor: e.target.value })}
                                            className="text-xs border border-slate-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand-primary/50 text-slate-900"
                                        >
                                            <option value="transparent" style={{ color: '#0f172a' }}>None</option>
                                            <option value="#dbeafe" style={{ color: '#0f172a', backgroundColor: '#dbeafe' }}>Light Blue</option>
                                            <option value="#e0e7ff" style={{ color: '#0f172a', backgroundColor: '#e0e7ff' }}>Light Indigo</option>
                                            <option value="#ede9fe" style={{ color: '#0f172a', backgroundColor: '#ede9fe' }}>Light Purple</option>
                                            <option value="#d1fae5" style={{ color: '#0f172a', backgroundColor: '#d1fae5' }}>Light Green</option>
                                            <option value="#fee2e2" style={{ color: '#0f172a', backgroundColor: '#fee2e2' }}>Light Red</option>
                                            <option value="#f1f5f9" style={{ color: '#0f172a', backgroundColor: '#f1f5f9' }}>Soft Gray</option>
                                        </select>
                                    </div>
                                </div>

                                <button
                                    onClick={() => deleteSection(section.id)}
                                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            {/* Section Editor */}
                            <div className="p-4 bg-slate-50">
                                <RichTextEditor
                                    value={section.content}
                                    onChange={(val) => updateSection(section.id, { content: val })}
                                    height="300px"
                                    placeholder={`Enter detailed content for ${section.title}...`}
                                    backgroundColor="#f8fafc"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <p className="text-[10px] text-text-secondary italic flex items-center">
                <Info size={12} className="mr-1" />
                These sections will appear as a single scrollable page with jump links in the main application.
            </p>
        </div>
    );
}

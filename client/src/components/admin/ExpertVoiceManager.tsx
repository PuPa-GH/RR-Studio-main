'use client';

import React from 'react';
import { useStore } from '@/store/useStore';
import { Trash2, ArrowUp, ArrowDown } from 'lucide-react';

export default function ExpertVoiceManager() {
    const {
        expertCategories, expertTags,
        addExpertCategory, updateExpertCategory, deleteExpertCategory,
        addExpertTag, updateExpertTag, deleteExpertTag
    } = useStore();

    return (
        <div className="flex-1 overflow-y-auto p-8">
            <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">Expert Voice Configuration</h2>
                </div>

                {/* 1. Category Management */}
                <section className="bg-dark-surface border border-dark-border rounded-xl p-6 shadow-sm mb-8">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <span className="w-1.5 h-6 bg-cyan-500 rounded-full"></span>
                        Tag Categories
                    </h3>
                    <p className="text-sm text-gray-400 mb-4">Define properties like "Anatomy", "Modality" that will serve as filter groups.</p>

                    <div className="space-y-3 mb-6">
                        {expertCategories.sort((a, b) => a.order - b.order).map(cat => (
                            <div key={cat.id} className="flex items-center gap-4 bg-dark-bg/50 p-3 rounded-lg border border-dark-border group">
                                {/* Reorder Controls */}
                                <div className="flex flex-col gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => updateExpertCategory(cat.id, { order: cat.order - 1 })}
                                        className="p-1 hover:bg-white/10 rounded" title="Move Up"
                                    >
                                        <ArrowUp size={12} className="text-gray-400" />
                                    </button>
                                    <button
                                        onClick={() => updateExpertCategory(cat.id, { order: cat.order + 1 })}
                                        className="p-1 hover:bg-white/10 rounded" title="Move Down"
                                    >
                                        <ArrowDown size={12} className="text-gray-400" />
                                    </button>
                                </div>

                                <div className="flex-1 space-y-1">
                                    {/* Inline Editor for Name */}
                                    <input
                                        value={cat.name}
                                        onChange={(e) => updateExpertCategory(cat.id, { name: e.target.value })}
                                        className="bg-transparent font-semibold text-white w-full focus:outline-none focus:border-b focus:border-cyan-500"
                                    />
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-text-secondary uppercase">Type:</span>
                                        <select
                                            value={cat.inputType}
                                            onChange={(e) => updateExpertCategory(cat.id, { inputType: e.target.value as 'checkbox' | 'dropdown' })}
                                            className="bg-dark-bg border border-dark-border text-[10px] text-gray-300 rounded px-1 py-0.5 outline-none focus:border-cyan-500"
                                        >
                                            <option value="checkbox">Multi-select</option>
                                            <option value="dropdown">Dropdown</option>
                                        </select>
                                    </div>
                                </div>
                                <button
                                    onClick={() => {
                                        if (confirm('Delete this category and all its tags?')) {
                                            deleteExpertCategory(cat.id);
                                        }
                                    }}
                                    className="text-red-400 hover:text-red-300 p-2 opacity-50 group-hover:opacity-100 transition-opacity"
                                    title="Delete Category"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                        {expertCategories.length === 0 && <p className="text-gray-500 text-sm italic">No categories defined.</p>}
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            const form = e.target as HTMLFormElement;
                            const formData = new FormData(form);
                            addExpertCategory({
                                name: formData.get('name') as string,
                                inputType: formData.get('inputType') as 'checkbox' | 'dropdown',
                                order: expertCategories.length + 1
                            });
                            form.reset();
                        }}
                        className="flex gap-4 items-end bg-dark-bg/30 p-4 rounded-lg border border-dark-border border-dashed"
                    >
                        <div className="space-y-1 flex-1">
                            <label className="text-xs font-semibold text-gray-400">Category Name</label>
                            <input name="name" required placeholder="e.g. Anatomy" className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white text-sm" />
                        </div>
                        <div className="space-y-1 w-40">
                            <label className="text-xs font-semibold text-gray-400">Input Type</label>
                            <select name="inputType" className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white text-sm">
                                <option value="checkbox">Multi-select Checkbox</option>
                                <option value="dropdown">Dropdown</option>
                            </select>
                        </div>
                        <button type="submit" className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded text-sm font-medium">Add Category</button>
                    </form>
                </section>

                {/* 2. Tag Management */}
                <section className="bg-dark-surface border border-dark-border rounded-xl p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <span className="w-1.5 h-6 bg-purple-500 rounded-full"></span>
                        Tags
                    </h3>
                    <p className="text-sm text-gray-400 mb-4">Add specific tags to categories.</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {expertCategories.map(cat => (
                            <div key={cat.id} className="bg-dark-bg/50 border border-dark-border rounded-lg p-4">
                                <h4 className="font-bold text-white mb-3 border-b border-dark-border pb-2">{cat.name}</h4>

                                <div className="space-y-2 mb-4 max-h-60 overflow-y-auto custom-scrollbar">
                                    {expertTags.filter(t => t.categoryId === cat.id).map(tag => (
                                        <div key={tag.id} className="flex justify-between items-center bg-dark-surface px-2 py-1.5 rounded border border-dark-border text-sm group">
                                            <input
                                                value={tag.label}
                                                onChange={(e) => updateExpertTag(tag.id, { label: e.target.value })}
                                                className="bg-transparent text-gray-300 w-full focus:outline-none focus:text-white"
                                            />
                                            <button
                                                onClick={() => deleteExpertTag(tag.id)}
                                                className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                    {expertTags.filter(t => t.categoryId === cat.id).length === 0 && (
                                        <p className="text-xs text-gray-500 italic">No tags.</p>
                                    )}
                                </div>

                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        const form = e.target as HTMLFormElement;
                                        const formData = new FormData(form);
                                        addExpertTag({
                                            categoryId: cat.id,
                                            label: formData.get('label') as string,
                                            isPriority: false,
                                        });
                                        form.reset();
                                    }}
                                    className="flex gap-2"
                                >
                                    <input name="label" required placeholder="New Tag..." className="flex-1 bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white text-xs" />
                                    <button type="submit" className="bg-white/10 hover:bg-white/20 text-white px-2 py-1.5 rounded text-xs">Add</button>
                                </form>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

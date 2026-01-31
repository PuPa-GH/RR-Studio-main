'use client';

import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Copy, Trash2, GripVertical, Plus, Sparkles, FileEdit } from 'lucide-react';
import { FeatureItem, Option } from '@/store/useStore';
import { generateId } from './utils';

export default function FeatureBuilder({
    feature,
    onChange,
    onDelete,
    onClone
}: {
    feature: FeatureItem,
    onChange: (f: FeatureItem) => void,
    onDelete: () => void,
    onClone?: (f: FeatureItem) => void
}) {
    const [isCollapsed, setIsCollapsed] = useState(true);

    const handleAddOption = () => {
        const newOption: Option = {
            id: generateId(),
            label: 'New Option',
            value: 'new_option',
            stageTag: '',
        };
        onChange({ ...feature, options: [...(feature.options || []), newOption] });
    };

    const updateOption = (id: string, updates: Partial<Option>) => {
        const newOptions = feature.options?.map(opt =>
            opt.id === id ? { ...opt, ...updates } : opt
        );
        onChange({ ...feature, options: newOptions });
    };

    const deleteOption = (id: string) => {
        onChange({ ...feature, options: feature.options?.filter(o => o.id !== id) });
    };

    return (
        <div className="bg-dark-bg/50 border border-dark-border rounded-lg p-4 transition-all duration-200">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1">
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="p-1 hover:bg-dark-border rounded text-text-secondary hover:text-white transition-colors"
                    >
                        {isCollapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
                    </button>
                    <div className="flex-1">
                        <input
                            type="text"
                            value={feature.label}
                            onChange={(e) => onChange({ ...feature, label: e.target.value })}
                            className="bg-transparent text-white font-medium focus:outline-none focus:border-b focus:border-brand-primary w-full"
                            placeholder="Feature Label"
                            onClick={(e) => e.stopPropagation()}
                        />
                        {isCollapsed && (
                            <p className="text-xs text-text-secondary mt-0.5">{feature.type} • {feature.options?.length || 0} options</p>
                        )}
                    </div>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onClone && onClone(feature);
                        }}
                        className="p-2 text-text-secondary hover:text-brand-primary hover:bg-brand-primary/10 rounded-lg transition-colors"
                        title="Clone Feature to Module"
                    >
                        <Copy size={18} />
                    </button>
                    <button
                        onClick={onDelete}
                        className="p-2 text-text-secondary hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        title="Delete Feature"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>

            {!isCollapsed && (
                <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                    {/* Main Feature Properties */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-1">Feature Label (Question)</label>
                            <input
                                type="text"
                                value={feature.label}
                                onChange={(e) => onChange({ ...feature, label: e.target.value })}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-primary transition-colors"
                                placeholder="e.g. Tumor Size"
                            />
                        </div>
                        <div>
                            <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-1">Input Type</label>
                            <select
                                value={feature.type}
                                onChange={(e) => onChange({ ...feature, type: e.target.value as any })}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-primary transition-colors appearance-none"
                            >
                                <option value="text">Text Input</option>
                                <option value="number">Numeric Input</option>
                                <option value="select">Dropdown Select</option>
                                <option value="radio">Radio Buttons</option>
                                <option value="checkbox">Checkbox (Multi)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-1">Layout Style</label>
                            <select
                                value={feature.layout || 'default'}
                                onChange={(e) => onChange({ ...feature, layout: e.target.value as any })}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-primary transition-colors appearance-none"
                            >
                                <option value="default">Standard (Label Left, Wrap)</option>
                                <option value="vertical">Vertical (Label Top, Wrap)</option>
                                <option value="horizontal_stacked">Side-by-Side Area (Label Left, Stacked)</option>
                                <option value="compact">Compact (Inline)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-1">Report Format</label>
                            <select
                                value={feature.reportFormat || 'inline'}
                                onChange={(e) => onChange({ ...feature, reportFormat: e.target.value as any })}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-primary transition-colors appearance-none"
                            >
                                <option value="inline">Inline (Same Line)</option>
                                <option value="semicolon">Semicolon Separated</option>
                                <option value="stacked">Stacked List</option>
                                <option value="bulleted">Bulleted List</option>
                                <option value="numbered">Numbered List</option>
                            </select>
                        </div>
                        <div className="md:col-span-3">
                            <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-1">Report Description (Optional)</label>
                            <input
                                type="text"
                                value={feature.reportText || ''}
                                onChange={(e) => onChange({ ...feature, reportText: e.target.value })}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-primary transition-colors"
                                placeholder="Text to appear in report (overrides label). Useful for Checkboxes."
                            />
                        </div>

                        {(feature.type === 'text' || feature.type === 'number') && (
                            <div className="md:col-span-3">
                                <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-1">Input Placeholder (Optional)</label>
                                <input
                                    type="text"
                                    value={feature.placeholder || ''}
                                    onChange={(e) => onChange({ ...feature, placeholder: e.target.value })}
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-primary transition-colors"
                                    placeholder="Instructional text inside the input box (e.g. 'Enter size in mm...')"
                                />
                            </div>
                        )}

                        {/* Flags row - Simplified Layout */}
                        <div className={`md:col-span-3 pt-2 grid grid-cols-2 ${feature.type === 'select' ? 'md:grid-cols-3' : ''} gap-4`}>

                            <label className="flex items-center space-x-2 cursor-pointer bg-dark-bg/30 p-2 rounded border border-dark-border/50">
                                <input
                                    type="checkbox"
                                    checked={feature.excludeFromReport || false}
                                    onChange={(e) => onChange({ ...feature, excludeFromReport: e.target.checked })}
                                    className="rounded border-dark-border bg-dark-bg text-purple-600 focus:ring-purple-600 h-4 w-4"
                                />
                                <span className="text-xs font-semibold text-text-secondary">Exclude from Report</span>
                            </label>

                            <div className="flex items-center space-x-2 bg-dark-bg/30 p-1.5 rounded border border-dark-border/50">
                                <select
                                    value={feature.impressionDisplay || 'hidden'}
                                    onChange={(e) => onChange({ ...feature, impressionDisplay: e.target.value as any })}
                                    className="bg-transparent text-xs font-semibold text-brand-primary focus:outline-none cursor-pointer"
                                >
                                    <option value="hidden">Hidden</option>
                                    <option value="standalone">Standalone</option>
                                    <option value="grouped">Grouped</option>
                                </select>
                                <span className="text-[10px] text-text-secondary uppercase font-bold tracking-tighter">Impression Mode</span>
                            </div>

                            {feature.type === 'select' && (
                                <label className="flex items-center space-x-2 cursor-pointer bg-dark-bg/30 p-2 rounded border border-dark-border/50">
                                    <input
                                        type="checkbox"
                                        checked={feature.allowMultiple || false}
                                        onChange={(e) => onChange({ ...feature, allowMultiple: e.target.checked })}
                                        className="rounded border-dark-border bg-dark-bg text-brand-primary focus:ring-brand-primary h-4 w-4"
                                    />
                                    <span className="text-xs font-semibold text-text-secondary">Allow Multi</span>
                                </label>
                            )}

                            {feature.type === 'checkbox' && (!feature.options || feature.options.length === 0) && (
                                <label className="flex items-center space-x-2 cursor-pointer bg-dark-bg/30 p-2 rounded border border-dark-border/50">
                                    <input
                                        type="checkbox"
                                        checked={feature.isNormal || false}
                                        onChange={(e) => onChange({ ...feature, isNormal: e.target.checked })}
                                        className="rounded border-dark-border bg-dark-bg text-green-500 focus:ring-green-500 h-4 w-4"
                                    />
                                    <span className="text-xs font-semibold text-green-500">Normal</span>
                                </label>
                            )}
                        </div>
                    </div>

                    {/* Feature-level Sub-features */}
                    <div className="space-y-3 mt-4 pl-4 border-l-2 border-brand-primary/30">
                        <div className="flex items-center justify-between">
                            <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold">Direct Sub-Questions</label>
                            <button
                                onClick={() => {
                                    const newSubFeature: FeatureItem = {
                                        id: generateId(),
                                        label: 'New Sub-Question',
                                        type: 'text',
                                        parentId: feature.id
                                    };
                                    const currentSubs = feature.subFeatures || [];
                                    onChange({ ...feature, subFeatures: [...currentSubs, newSubFeature] });
                                }}
                                className="text-xs text-brand-primary hover:text-blue-400 flex items-center px-2 py-1 rounded hover:bg-brand-primary/10 transition-colors"
                            >
                                <Plus size={12} className="mr-1" />
                                Add Sub-Question
                            </button>
                        </div>

                        {feature.subFeatures && feature.subFeatures.length > 0 && (
                            <div className="space-y-3 pl-3 border-l border-brand-primary/30">
                                {feature.subFeatures.map((subFeature, idx) => (
                                    <div
                                        key={subFeature.id}
                                        draggable
                                        onDragStart={(e) => {
                                            e.dataTransfer.setData('subfeature-idx', idx.toString());
                                            e.dataTransfer.setData('subfeature-list-id', feature.id);
                                            e.dataTransfer.effectAllowed = 'move';
                                            e.stopPropagation();
                                        }}
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            e.dataTransfer.dropEffect = 'move';
                                            e.stopPropagation();
                                        }}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            const draggedIdxStr = e.dataTransfer.getData('subfeature-idx');
                                            const draggedListId = e.dataTransfer.getData('subfeature-list-id');

                                            if (draggedListId !== feature.id) return;

                                            if (draggedIdxStr) {
                                                const draggedIdx = parseInt(draggedIdxStr);
                                                if (draggedIdx !== idx && !isNaN(draggedIdx)) {
                                                    const newSubs = [...(feature.subFeatures || [])];
                                                    const [removed] = newSubs.splice(draggedIdx, 1);
                                                    newSubs.splice(idx, 0, removed);
                                                    onChange({ ...feature, subFeatures: newSubs });
                                                }
                                            }
                                        }}
                                    >
                                        <div className="flex items-start">
                                            <div className="text-text-secondary cursor-grab active:cursor-grabbing hover:text-white p-2 mt-2 mr-1">
                                                <GripVertical size={14} />
                                            </div>
                                            <div className="flex-1">
                                                <FeatureBuilder
                                                    feature={subFeature}
                                                    onChange={(updatedSub) => {
                                                        const newSubs = feature.subFeatures!.map(sf => sf.id === updatedSub.id ? updatedSub : sf);
                                                        onChange({ ...feature, subFeatures: newSubs });
                                                    }}
                                                    onDelete={() => {
                                                        const newSubs = feature.subFeatures!.filter(sf => sf.id !== subFeature.id);
                                                        onChange({ ...feature, subFeatures: newSubs });
                                                    }}
                                                    onClone={onClone}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Options Builder */}
                    {(feature.type === 'select' || feature.type === 'radio' || feature.type === 'checkbox') && (
                        <div className="space-y-4 mt-4 pl-4 border-l-2 border-dark-border">
                            <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold">Answer Options</label>
                            {feature.options?.map((option, idx) => (
                                <div
                                    key={option.id}
                                    className="space-y-2"
                                    draggable
                                    onDragStart={(e) => {
                                        e.dataTransfer.setData('feature-opt-idx', idx.toString());
                                        e.dataTransfer.effectAllowed = 'move';
                                        e.stopPropagation();
                                    }}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        e.dataTransfer.dropEffect = 'move';
                                        e.stopPropagation();
                                    }}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        const draggedIdxStr = e.dataTransfer.getData('feature-opt-idx');
                                        if (!draggedIdxStr) return;
                                        const draggedIdx = parseInt(draggedIdxStr);
                                        if (draggedIdx !== idx && !isNaN(draggedIdx)) {
                                            const newOptions = [...(feature.options || [])];
                                            const [removed] = newOptions.splice(draggedIdx, 1);
                                            newOptions.splice(idx, 0, removed);
                                            onChange({ ...feature, options: newOptions });
                                        }
                                    }}
                                >
                                    <div className="flex items-center space-x-2 group">
                                        <div className="text-text-secondary cursor-grab active:cursor-grabbing hover:text-white p-1">
                                            <GripVertical size={14} />
                                        </div>
                                        <div className="flex-1 grid grid-cols-12 gap-2">
                                            <input
                                                type="text"
                                                value={option.label}
                                                onChange={(e) => updateOption(option.id, { label: e.target.value, value: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                                                className="col-span-5 bg-dark-bg border border-dark-border rounded px-2 py-1 text-sm text-white focus:border-brand-primary focus:outline-none"
                                                placeholder="Label"
                                            />
                                            <input
                                                type="text"
                                                value={option.reportText || ''}
                                                onChange={(e) => updateOption(option.id, { reportText: e.target.value })}
                                                className="col-span-5 bg-dark-bg border border-dark-border rounded px-2 py-1 text-sm text-white focus:border-brand-primary focus:outline-none"
                                                placeholder="Report Text (Optional)"
                                                title="Text to appear in report instead of label"
                                            />
                                            <input
                                                type="text"
                                                value={option.stageTag || ''}
                                                onChange={(e) => updateOption(option.id, { stageTag: e.target.value })}
                                                className="col-span-1 bg-dark-bg border border-dark-border rounded px-2 py-1 text-sm text-white focus:border-brand-primary focus:outline-none"
                                                placeholder="Tag"
                                                title="Staging Tag (e.g., T1, N0)"
                                            />
                                            <div className="col-span-1 flex items-center justify-center">
                                                <button
                                                    onClick={() => updateOption(option.id, { isNormal: !option.isNormal })}
                                                    className={`p-1 rounded transition-colors ${option.isNormal ? 'text-green-500 bg-green-500/10' : 'text-text-secondary hover:text-white'}`}
                                                    title="Normal Finding (Default)"
                                                >
                                                    <div className={`w-3 h-3 rounded-full border-2 ${option.isNormal ? 'bg-green-500 border-green-500' : 'border-text-secondary'}`} />
                                                </button>
                                            </div>
                                            <select
                                                value={option.impressionBin || 'none'}
                                                onChange={(e) => updateOption(option.id, { impressionBin: e.target.value as any })}
                                                className="col-span-11 bg-dark-bg/50 border border-dark-border rounded px-2 py-1 text-xs text-text-secondary focus:border-brand-primary focus:outline-none mt-1"
                                            >
                                                <option value="none">No Impression Bin</option>
                                                <option value="positive">Bin: Involved (Positive)</option>
                                                <option value="negative">Bin: Not Involved (Normal)</option>
                                            </select>
                                        </div>
                                        <button
                                            onClick={() => deleteOption(option.id)}
                                            className="p-1 text-text-secondary hover:text-red-400 transition-colors"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>

                                    <div className="ml-8">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <span className="text-xs text-text-secondary">Logic:</span>
                                            <button
                                                onClick={() => {
                                                    const newSubFeature: FeatureItem = {
                                                        id: generateId(),
                                                        label: 'New Sub-Question',
                                                        type: 'text',
                                                        parentId: feature.id,
                                                        parentOptionId: option.id
                                                    };
                                                    const currentSubs = option.subFeatures || [];
                                                    updateOption(option.id, { subFeatures: [...currentSubs, newSubFeature] });
                                                }}
                                                className="text-xs text-brand-primary hover:underline flex items-center"
                                            >
                                                <Plus size={10} className="mr-1" />
                                                Add Follow-up Question
                                            </button>
                                        </div>

                                        {option.subFeatures && option.subFeatures.length > 0 && (
                                            <div className="space-y-3 pl-3 border-l border-brand-primary/30">
                                                {option.subFeatures.map((subFeature, idx) => (
                                                    <div
                                                        key={subFeature.id}
                                                        draggable
                                                        onDragStart={(e) => {
                                                            e.dataTransfer.setData('opt-subfeature-idx', idx.toString());
                                                            e.dataTransfer.setData('opt-subfeature-list-id', option.id);
                                                            e.dataTransfer.effectAllowed = 'move';
                                                            e.stopPropagation();
                                                        }}
                                                        onDragOver={(e) => {
                                                            e.preventDefault();
                                                            e.dataTransfer.dropEffect = 'move';
                                                            e.stopPropagation();
                                                        }}
                                                        onDrop={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            const draggedIdxStr = e.dataTransfer.getData('opt-subfeature-idx');
                                                            const draggedListId = e.dataTransfer.getData('opt-subfeature-list-id');

                                                            if (draggedListId !== option.id) return;

                                                            if (draggedIdxStr) {
                                                                const draggedIdx = parseInt(draggedIdxStr);
                                                                if (draggedIdx !== idx && !isNaN(draggedIdx)) {
                                                                    const newSubs = [...(option.subFeatures || [])];
                                                                    const [removed] = newSubs.splice(draggedIdx, 1);
                                                                    newSubs.splice(idx, 0, removed);
                                                                    updateOption(option.id, { subFeatures: newSubs });
                                                                }
                                                            }
                                                        }}
                                                    >
                                                        <div className="flex items-start">
                                                            <div className="text-text-secondary cursor-grab active:cursor-grabbing hover:text-white p-2 mt-2 mr-1">
                                                                <GripVertical size={14} />
                                                            </div>
                                                            <div className="flex-1">
                                                                <FeatureBuilder
                                                                    feature={subFeature}
                                                                    onChange={(updatedSub) => {
                                                                        const newSubs = option.subFeatures!.map(sf => sf.id === updatedSub.id ? updatedSub : sf);
                                                                        updateOption(option.id, { subFeatures: newSubs });
                                                                    }}
                                                                    onDelete={() => {
                                                                        const newSubs = option.subFeatures!.filter(sf => sf.id !== subFeature.id);
                                                                        updateOption(option.id, { subFeatures: newSubs });
                                                                    }}
                                                                    onClone={onClone}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            <button
                                onClick={handleAddOption}
                                className="text-sm text-brand-primary hover:underline flex items-center mt-2"
                            >
                                <Plus size={14} className="mr-1" />
                                Add Option
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}


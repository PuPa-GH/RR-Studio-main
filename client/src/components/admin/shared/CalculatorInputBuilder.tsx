'use client';

import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Trash2, GripVertical, Plus } from 'lucide-react';
import { CalculatorInput } from '@/store/useStore';
import { generateId } from './utils';

export default function CalculatorInputBuilder({
    input,
    onChange,
    onDelete
}: {
    input: CalculatorInput,
    onChange: (i: CalculatorInput) => void,
    onDelete: () => void
}) {
    const [isCollapsed, setIsCollapsed] = useState(true);

    // Auto-generate ID from label if it looks like a default ID (starts with var_)
    const handleLabelChange = (newLabel: string) => {
        let updates: any = { label: newLabel };
        if (input.id.startsWith('var_') || input.id === '') {
            updates.id = newLabel.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/^_+|_+$/g, '') || `var_${generateId().slice(0, 4)}`;
        }
        onChange({ ...input, ...updates });
    };

    const handleAddOption = () => {
        const newOption = {
            label: 'New Option',
            value: 'new_option',
            subInputs: []
        };
        onChange({ ...input, options: [...(input.options || []), newOption] });
    };

    const updateOption = (idx: number, updates: any) => {
        const newOptions = [...(input.options || [])];
        // Auto-update value if label changes and value looks default
        if (updates.label && (newOptions[idx].value === 'new_option' || newOptions[idx].value === newOptions[idx].label.toLowerCase().replace(/\s+/g, '_'))) {
            updates.value = updates.label.toLowerCase().replace(/[^a-z0-9]/g, '_');
        }
        newOptions[idx] = { ...newOptions[idx], ...updates };
        onChange({ ...input, options: newOptions });
    };

    const deleteOption = (idx: number) => {
        const newOptions = input.options?.filter((_, i) => i !== idx);
        onChange({ ...input, options: newOptions });
    };

    return (
        <div className="bg-dark-bg/30 border border-dark-border rounded-lg p-3 transition-all duration-200 hover:border-brand-primary/30">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1 overflow-hidden">
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="p-1 hover:bg-dark-border rounded text-text-secondary hover:text-white transition-colors flex-shrink-0"
                    >
                        {isCollapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
                    </button>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                            <span className="text-[10px] bg-dark-surface border border-dark-border text-text-secondary px-1.5 rounded font-mono select-all" title="Variable ID (for formula)">{input.id}</span>
                            <input
                                type="text"
                                value={input.label}
                                onChange={(e) => handleLabelChange(e.target.value)}
                                className="bg-transparent text-white font-medium focus:outline-none focus:border-b focus:border-brand-primary flex-1 min-w-0"
                                placeholder="Question / Input Label"
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>
                        {isCollapsed && (
                            <p className="text-xs text-text-secondary mt-0.5 truncate italic">
                                Type: {input.type} {input.options ? `• ${input.options.length} Options` : ''}
                            </p>
                        )}
                    </div>
                </div>
                <button onClick={onDelete} className="ml-2 p-1.5 text-text-secondary hover:text-red-400 hover:bg-red-400/10 rounded-lg flex-shrink-0">
                    <Trash2 size={16} />
                </button>
            </div>

            {!isCollapsed && (
                <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-2 border-t border-dark-border/50 pt-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-1">Input Type</label>
                            <select
                                value={input.type}
                                onChange={(e) => onChange({ ...input, type: e.target.value as any })}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:border-brand-primary text-sm"
                            >
                                <option value="TEXT_NUMBER">Number Input</option>
                                <option value="RADIO">Radio Buttons</option>
                                <option value="DROPDOWN">Dropdown</option>
                                <option value="CHECKBOX">Checkbox</option>
                                <option value="SIZE_MODAL_TRIGGER">Size Modal Trigger (Hidden Logic)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-1">Description / Tooltip</label>
                            <input
                                type="text"
                                value={input.helperText || ''}
                                onChange={(e) => onChange({ ...input, helperText: e.target.value })}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:border-brand-primary text-sm"
                                placeholder="Describe this input..."
                            />
                        </div>

                        {input.type === 'TEXT_NUMBER' && (
                            <div className="md:col-span-2">
                                <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-1">Input Placeholder (Optional)</label>
                                <input
                                    type="text"
                                    value={input.placeholder || ''}
                                    onChange={(e) => onChange({ ...input, placeholder: e.target.value })}
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:border-brand-primary text-sm"
                                    placeholder="e.g. 'Enter value...'"
                                />
                            </div>
                        )}

                        {(input.type === 'RADIO' || input.type === 'DROPDOWN') && (
                            <div className="md:col-span-2">
                                <label className="flex items-center space-x-2 cursor-pointer p-2 border border-dark-border rounded hover:bg-dark-bg/50 transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={input.triggersSizeModal || false}
                                        onChange={(e) => onChange({ ...input, triggersSizeModal: e.target.checked })}
                                        className="rounded border-dark-border bg-dark-bg text-brand-primary focus:ring-brand-primary"
                                    />
                                    <div>
                                        <span className="text-sm text-white font-medium block">Enable Lesion Size Modal Trigger</span>
                                        <span className="text-xs text-text-secondary block">If enabled, options matching "Nadir" or "Baseline" will open the measurement grid.</span>
                                    </div>
                                </label>
                            </div>
                        )}
                    </div>

                    {(input.type === 'RADIO' || input.type === 'DROPDOWN' || input.type === 'CHECKBOX') && (
                        <div className="space-y-3 mt-4">
                            <label className="text-xs uppercase tracking-wider text-text-secondary font-semibold flex items-center justify-between">
                                <span>Options</span>
                                <span className="text-[10px] normal-case opacity-60">Sub-questions trigger on selection</span>
                            </label>

                            {input.options?.map((option, idx) => (
                                <div
                                    key={idx}
                                    className="bg-dark-surface/50 rounded border border-dark-border/50 p-2"
                                    draggable
                                    onDragStart={(e) => {
                                        e.dataTransfer.setData('calc-opt-idx', idx.toString());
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
                                        const draggedIdxStr = e.dataTransfer.getData('calc-opt-idx');
                                        if (!draggedIdxStr) return;
                                        const draggedIdx = parseInt(draggedIdxStr);
                                        if (draggedIdx !== idx && !isNaN(draggedIdx)) {
                                            const newOptions = [...(input.options || [])];
                                            const [removed] = newOptions.splice(draggedIdx, 1);
                                            newOptions.splice(idx, 0, removed);
                                            onChange({ ...input, options: newOptions });
                                        }
                                    }}
                                >
                                    <div className="flex items-center space-x-2 group">
                                        <div className="text-text-secondary cursor-grab active:cursor-grabbing hover:text-white p-1">
                                            <GripVertical size={14} />
                                        </div>
                                        <div className="h-6 w-6 rounded-full bg-dark-bg border border-dark-border flex items-center justify-center text-xs text-text-secondary shrink-0">
                                            {String.fromCharCode(65 + idx)}
                                        </div>
                                        <input
                                            type="text"
                                            value={option.label}
                                            onChange={(e) => updateOption(idx, { label: e.target.value })}
                                            className="flex-1 bg-transparent border-b border-transparent focus:border-brand-primary focus:bg-dark-bg px-2 py-1 text-sm text-white focus:outline-none transition-colors"
                                            placeholder="Option Label"
                                        />
                                        <div className="relative group/score">
                                            <input
                                                type="text"
                                                value={option.value}
                                                onChange={(e) => updateOption(idx, { value: e.target.value })}
                                                className="w-16 bg-transparent border-b border-transparent focus:border-brand-primary focus:bg-dark-bg px-2 py-1 text-sm text-brand-primary font-mono text-center focus:outline-none transition-colors"
                                                placeholder="Score"
                                            />
                                        </div>
                                        <button onClick={() => deleteOption(idx)} className="p-1 text-text-secondary hover:text-red-400 opacity-50 hover:opacity-100">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>

                                    <div className="mt-2 ml-8 pl-3 border-l-2 border-dashed border-dark-border/50 relative">
                                        {option.subInputs && option.subInputs.length > 0 && (
                                            <div className="space-y-3 mb-2">
                                                {option.subInputs.map((sub, sIdx) => (
                                                    <CalculatorInputBuilder
                                                        key={sub.id}
                                                        input={sub}
                                                        onChange={(updated) => {
                                                            const newSubs = [...option.subInputs!];
                                                            newSubs[sIdx] = updated;
                                                            updateOption(idx, { subInputs: newSubs });
                                                        }}
                                                        onDelete={() => {
                                                            const newSubs = option.subInputs!.filter((_, i) => i !== sIdx);
                                                            updateOption(idx, { subInputs: newSubs });
                                                        }}
                                                    />
                                                ))}
                                            </div>
                                        )}

                                        <button
                                            onClick={() => {
                                                const newSub: CalculatorInput = {
                                                    id: `sub_${generateId().slice(0, 4)}`,
                                                    label: 'New Question',
                                                    type: 'TEXT_NUMBER'
                                                };
                                                updateOption(idx, { subInputs: [...(option.subInputs || []), newSub] });
                                            }}
                                            className="text-xs text-brand-primary hover:text-blue-400 flex items-center py-1 opacity-80 hover:opacity-100"
                                        >
                                            <Plus size={12} className="mr-1" />
                                            Add Follow-up Question
                                        </button>
                                    </div>
                                </div>
                            ))}
                            <button onClick={handleAddOption} className="w-full py-2 bg-dark-bg hover:bg-dark-border border border-dashed border-dark-border rounded text-sm text-text-secondary hover:text-white transition-colors flex items-center justify-center">
                                <Plus size={14} className="mr-1" /> Add Option
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

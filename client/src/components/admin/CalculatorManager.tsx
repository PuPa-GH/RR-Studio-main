'use client';

import React from 'react';
import {
    Trash2, Save, FileText, Settings,
    Calculator as CalculatorIcon, Plus, GripVertical,
    Info, AlertCircle
} from 'lucide-react';
import CalculatorInputBuilder from './shared/CalculatorInputBuilder';
import StructuredInfoBuilder from './shared/StructuredInfoBuilder';
import { generateId } from './shared/utils';
import { CalculatorModule as Calculator, InfoSection } from '@/store/useStore';

interface CalculatorManagerProps {
    draftCalculator: Calculator | null;
    setDraftCalculator: (c: Calculator | null) => void;
    calculatorTab: 'inputs' | 'formula' | 'info';
    setCalculatorTab: (t: 'inputs' | 'formula' | 'info') => void;
    handleSaveCalculator: () => void;
    handleDeleteCalculator: (id: string) => void;
    handleExportCalculator: (id: string) => void;
    isSaving?: boolean;
}

export default function CalculatorManager({
    draftCalculator,
    setDraftCalculator,
    calculatorTab,
    setCalculatorTab,
    handleSaveCalculator,
    handleDeleteCalculator,
    handleExportCalculator,
    isSaving = false
}: CalculatorManagerProps) {

    if (!draftCalculator) {
        return (
            <div className="flex-1 flex items-center justify-center text-text-secondary flex-col">
                <CalculatorIcon size={48} className="mb-4 opacity-20" />
                <p>Select a calculator.</p>
            </div>
        );
    }

    const addCalculatorInput = () => {
        const newInput = {
            id: generateId(),
            label: 'New Input',
            type: 'TEXT_NUMBER' as const,
        };
        setDraftCalculator({
            ...draftCalculator,
            inputs: [...draftCalculator.inputs, newInput]
        });
    };

    const updateCalculatorInput = (id: string, updated: any) => {
        setDraftCalculator({
            ...draftCalculator,
            inputs: draftCalculator.inputs.map((i: any) => i.id === id ? updated : i)
        });
    };

    const deleteCalculatorInput = (id: string) => {
        if (confirm('Delete this input?')) {
            setDraftCalculator({
                ...draftCalculator,
                inputs: draftCalculator.inputs.filter((i: any) => i.id !== id)
            });
        }
    };

    const handleAddScoreRange = () => {
        const minEl = document.getElementById('sr-min') as HTMLInputElement;
        const maxEl = document.getElementById('sr-max') as HTMLInputElement;
        const labelEl = document.getElementById('sr-label') as HTMLInputElement;
        const colorEl = document.getElementById('sr-color') as HTMLSelectElement;

        if (minEl.value === '' || maxEl.value === '' || !labelEl.value) {
            alert("Please fill in Min, Max and Label");
            return;
        }

        const newRange = {
            min: parseFloat(minEl.value),
            max: parseFloat(maxEl.value),
            label: labelEl.value,
            color: colorEl.value
        };

        setDraftCalculator({
            ...draftCalculator,
            scoreRanges: [...(draftCalculator.scoreRanges || []), newRange]
        });

        // Clear inputs
        minEl.value = '';
        maxEl.value = '';
        labelEl.value = '';
    };

    return (
        <div className="flex flex-col h-full bg-dark-bg overflow-hidden">
            {/* Editor Header */}
            <div className="h-16 border-b border-dark-border bg-dark-surface flex items-center justify-between px-6 shrink-0 z-10">
                <input
                    type="text"
                    value={draftCalculator.title}
                    onChange={(e) => setDraftCalculator({ ...draftCalculator, title: e.target.value })}
                    className="bg-transparent text-xl font-bold text-white focus:outline-none focus:ring-2 focus:ring-brand-primary/50 rounded px-2 py-1 -ml-2"
                    placeholder="Calculator Title"
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-2 flex-1 ml-6">
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Main Category</label>
                        <input
                            type="text"
                            value={draftCalculator.mainCategory || ''}
                            onChange={(e) => setDraftCalculator({ ...draftCalculator, mainCategory: e.target.value })}
                            className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-1 text-xs text-white focus:border-brand-primary focus:outline-none transition-all"
                            placeholder="Oncology, MSK..."
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Subcategory</label>
                        <input
                            type="text"
                            value={draftCalculator.subCategory || ''}
                            onChange={(e) => setDraftCalculator({ ...draftCalculator, subCategory: e.target.value })}
                            className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-1 text-xs text-white focus:border-brand-primary focus:outline-none transition-all"
                            placeholder="Head & Neck, Lung..."
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Subgroup Order</label>
                        <input
                            type="number"
                            value={draftCalculator.subGroupOrder || 0}
                            onChange={(e) => setDraftCalculator({ ...draftCalculator, subGroupOrder: parseInt(e.target.value) || 0 })}
                            className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-1 text-xs text-white focus:border-brand-primary focus:outline-none transition-all"
                            placeholder="1, 2..."
                        />
                    </div>
                    {/* Add more fields here if needed row-wise */}
                </div>
                <div className="flex items-center space-x-3 ml-4">
                    <button
                        onClick={() => handleDeleteCalculator(draftCalculator.id)}
                        className="px-4 py-2 text-sm text-red-400 hover:bg-red-400/10 rounded-lg transition-colors flex items-center"
                    >
                        <Trash2 size={16} className="mr-2" />
                        Delete
                    </button>
                    <button
                        onClick={() => handleExportCalculator(draftCalculator.id)}
                        className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium shadow-lg shadow-purple-600/20 transition-all flex items-center"
                        title="Export this calculator as JSON"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                        Export
                    </button>
                    <button
                        onClick={handleSaveCalculator}
                        disabled={isSaving}
                        className={`px-6 py-2 rounded-lg font-medium shadow-lg transition-all flex items-center ${isSaving ? 'bg-brand-primary/50 cursor-not-allowed text-white/50' : 'bg-brand-primary hover:bg-blue-600 text-white shadow-brand-primary/20'}`}
                    >
                        <Save size={16} className={`mr-2 ${isSaving ? 'animate-pulse' : ''}`} />
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
                <div className="max-w-4xl mx-auto space-y-8 pb-20">

                    {/* Calculator Tab Switching */}
                    <div className="mb-6 pb-4 border-b border-dark-border">
                        <div className="flex space-x-2 bg-dark-surface p-1.5 rounded-lg border-2 border-indigo-500/30 shadow-lg">
                            {draftCalculator.id !== 'recist' && (
                                <>
                                    <button
                                        onClick={() => setCalculatorTab('inputs')}
                                        className={`flex-1 px-4 py-3 text-sm font-bold rounded-lg transition-all ${calculatorTab === 'inputs' ? 'bg-indigo-500 text-white shadow-md scale-105' : 'text-text-secondary hover:text-white hover:bg-dark-bg/50'}`}
                                    >
                                        <div className="flex items-center justify-center">
                                            <FileText size={16} className="mr-2" />
                                            Inputs ({draftCalculator.inputs.length})
                                        </div>
                                    </button>
                                    <button
                                        onClick={() => setCalculatorTab('formula')}
                                        className={`flex-1 px-4 py-3 text-sm font-bold rounded-lg transition-all ${calculatorTab === 'formula' ? 'bg-indigo-500 text-white shadow-md scale-105' : 'text-text-secondary hover:text-white hover:bg-dark-bg/50'}`}
                                    >
                                        <div className="flex items-center justify-center">
                                            <Settings size={16} className="mr-2" />
                                            Formula & Score
                                        </div>
                                    </button>
                                </>
                            )}
                            <button
                                onClick={() => setCalculatorTab('info')}
                                className={`flex-1 px-4 py-3 text-sm font-bold rounded-lg transition-all ${calculatorTab === 'info' || draftCalculator.id === 'recist' ? 'bg-indigo-500 text-white shadow-md scale-105' : 'text-text-secondary hover:text-white hover:bg-dark-bg/50'}`}
                            >
                                <div className="flex items-center justify-center">
                                    <FileText size={16} className="mr-2" />
                                    Reference Info
                                </div>
                            </button>
                        </div>
                    </div>

                    {draftCalculator.id === 'recist' && (
                        <div className="bg-brand-primary/10 border border-brand-primary/20 rounded-xl p-4 mb-4 flex items-start space-x-3">
                            <div className="bg-brand-primary/20 p-2 rounded-lg">
                                <Info size={20} className="text-brand-primary" />
                            </div>
                            <div>
                                <p className="text-white font-bold text-sm">Hardcoded Component</p>
                                <p className="text-text-secondary text-xs mt-1">
                                    The logic and inputs for <strong>RECIST 1.1</strong> are managed via system code for precision.
                                    You can still manage its <strong>Categories</strong> and <strong>Reference Information</strong> here.
                                </p>
                            </div>
                        </div>
                    )}

                    {calculatorTab === 'formula' ? (
                        <>
                            {/* Formula Editor */}
                            <div className="bg-dark-surface border border-dark-border rounded-xl p-6 shadow-sm">
                                <h3 className="text-lg font-semibold text-white mb-2">Calculation Formula</h3>
                                <p className="text-sm text-text-secondary mb-4">Use variable IDs (e.g. <code>size_mm</code>). Helpers: <code>sum_comparison</code>, <code>sum_current</code> available if Size Modal used.</p>
                                <input
                                    type="text"
                                    value={draftCalculator.formula}
                                    onChange={(e) => setDraftCalculator({ ...draftCalculator, formula: e.target.value })}
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-3 text-white font-mono text-lg focus:border-brand-primary focus:outline-none"
                                    placeholder="(current - baseline) / baseline * 100"
                                />
                            </div>

                            {/* Score Interpretation Editor */}
                            <div className="bg-dark-surface border border-dark-border rounded-xl p-6 shadow-sm">
                                <h3 className="text-lg font-semibold text-white mb-2">Score Interpretation</h3>
                                <p className="text-sm text-text-secondary mb-4">Define ranges to categorize the result (e.g. 4-6 Low).</p>

                                <div className="space-y-3 mb-4">
                                    {(draftCalculator.scoreRanges || []).map((range: any, idx: number) => (
                                        <div key={idx} className="flex items-center gap-2 bg-dark-bg p-2 rounded border border-dark-border">
                                            <div className="text-sm text-text-secondary w-24">
                                                {range.min} - {range.max}
                                            </div>
                                            <div className={`text-sm font-bold px-2 py-0.5 rounded uppercase ${range.color === 'red' ? 'text-red-400 bg-red-500/10' :
                                                range.color === 'yellow' ? 'text-yellow-400 bg-yellow-500/10' :
                                                    range.color === 'green' ? 'text-green-400 bg-green-500/10' :
                                                        'text-blue-400 bg-blue-500/10'
                                                }`}>
                                                {range.label}
                                            </div>
                                            <button onClick={() => {
                                                const newRanges = [...(draftCalculator.scoreRanges || [])];
                                                newRanges.splice(idx, 1);
                                                setDraftCalculator({ ...draftCalculator, scoreRanges: newRanges });
                                            }} className="ml-auto text-text-secondary hover:text-red-400">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                    {(draftCalculator.scoreRanges || []).length === 0 && (
                                        <p className="text-xs text-text-secondary italic">No ranges defined. Result will show as number only.</p>
                                    )}
                                </div>

                                {/* Add New Range Form */}
                                <div className="grid grid-cols-12 gap-2 items-end bg-dark-bg/30 p-3 rounded border border-dark-border border-dashed">
                                    <div className="col-span-2">
                                        <label className="text-xs text-text-secondary">Min</label>
                                        <input type="number" id="sr-min" className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1 text-sm text-white" placeholder="0" />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="text-xs text-text-secondary">Max</label>
                                        <input type="number" id="sr-max" className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1 text-sm text-white" placeholder="10" />
                                    </div>
                                    <div className="col-span-4">
                                        <label className="text-xs text-text-secondary">Label</label>
                                        <input type="text" id="sr-label" className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1 text-sm text-white" placeholder="Low Complexity" />
                                    </div>
                                    <div className="col-span-3">
                                        <label className="text-xs text-text-secondary">Color</label>
                                        <select id="sr-color" className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1 text-sm text-white">
                                            <option value="green">Green</option>
                                            <option value="yellow">Yellow</option>
                                            <option value="red">Red</option>
                                            <option value="blue">Blue</option>
                                        </select>
                                    </div>
                                    <div className="col-span-1">
                                        <button onClick={handleAddScoreRange} className="w-full bg-brand-primary/20 hover:bg-brand-primary text-brand-primary hover:text-white rounded py-1 flex items-center justify-center transition-colors">
                                            <Plus size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : calculatorTab === 'info' ? (
                        <div className="space-y-8 animate-in fade-in duration-500">
                            {draftCalculator.informationContent && (!draftCalculator.structuredInfo || draftCalculator.structuredInfo.length === 0) && (
                                <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 flex items-start space-x-3">
                                    <div className="bg-indigo-500/20 p-2 rounded-lg">
                                        <AlertCircle size={20} className="text-indigo-400" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-white font-bold text-sm">Legacy Information Detected</p>
                                        <p className="text-text-secondary text-xs mt-1">
                                            This calculator has legacy info. Use the button below to migrate.
                                        </p>
                                        <button
                                            onClick={() => {
                                                const newSection: InfoSection = {
                                                    id: generateId(),
                                                    title: 'General Information',
                                                    content: draftCalculator.informationContent || ''
                                                };
                                                setDraftCalculator({
                                                    ...draftCalculator,
                                                    structuredInfo: [newSection],
                                                    informationContent: ''
                                                });
                                            }}
                                            className="mt-3 px-3 py-1 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold rounded transition-colors"
                                        >
                                            Migrate to Structured Sections
                                        </button>
                                    </div>
                                </div>
                            )}

                            <StructuredInfoBuilder
                                sections={draftCalculator.structuredInfo || []}
                                onChange={(sections) => setDraftCalculator({ ...draftCalculator, structuredInfo: sections })}
                            />
                        </div>
                    ) : (
                        /* Inputs Builder */
                        <div className="bg-dark-surface border border-dark-border rounded-xl p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-white">Inputs Builder</h3>
                                    <p className="text-sm text-text-secondary">Define variables and inputs.</p>
                                </div>
                                <button
                                    onClick={addCalculatorInput}
                                    className="px-3 py-1.5 bg-brand-primary hover:bg-blue-600 text-white text-sm rounded-lg transition-colors flex items-center"
                                >
                                    <Plus size={16} className="mr-1" />
                                    Add Input
                                </button>
                            </div>

                            <div className="space-y-4">
                                {draftCalculator.inputs.length === 0 ? (
                                    <div className="text-center py-10 border-2 border-dashed border-dark-border rounded-lg bg-dark-bg/20">
                                        <p className="text-text-secondary">No inputs added yet.</p>
                                        <button onClick={addCalculatorInput} className="text-brand-primary hover:underline mt-2">Add first input</button>
                                    </div>
                                ) : (
                                    draftCalculator.inputs.map((input: any, idx: number) => (
                                        <div
                                            key={input.id}
                                            className="relative group transition-all"
                                            draggable
                                            onDragStart={(e) => {
                                                e.dataTransfer.setData('calc-input-idx', idx.toString());
                                                e.dataTransfer.effectAllowed = 'move';
                                                e.dataTransfer.setDragImage(e.currentTarget, 20, 20);
                                            }}
                                            onDragOver={(e) => {
                                                e.preventDefault();
                                                e.dataTransfer.dropEffect = 'move';
                                            }}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                const draggedIdxStr = e.dataTransfer.getData('calc-input-idx');
                                                if (!draggedIdxStr) return;
                                                const draggedIdx = parseInt(draggedIdxStr);
                                                if (draggedIdx !== idx && !isNaN(draggedIdx)) {
                                                    const newInputs = [...draftCalculator.inputs];
                                                    const [removed] = newInputs.splice(draggedIdx, 1);
                                                    newInputs.splice(idx, 0, removed);
                                                    setDraftCalculator({ ...draftCalculator, inputs: newInputs });
                                                }
                                            }}
                                        >
                                            {/* Drag Handle */}
                                            <div className="absolute -left-8 top-6 flex items-center justify-center text-text-secondary cursor-grab active:cursor-grabbing hover:text-white opacity-0 group-hover:opacity-100 transition-opacity p-2">
                                                <GripVertical size={20} />
                                            </div>

                                            <CalculatorInputBuilder
                                                input={input}
                                                onChange={(updated) => updateCalculatorInput(input.id, updated)}
                                                onDelete={() => deleteCalculatorInput(input.id)}
                                            />
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

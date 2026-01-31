'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Copy, Trash2, Home, ChevronRight, FileText, Layout, Folder, ChevronDown } from 'lucide-react';
import { StagingModule, FeatureItem, Option } from '@/store/useStore';

interface CloneFeatureModalProps {
    stagingModules: StagingModule[];
    featureToClone: FeatureItem;
    onClose: () => void;
    onClone: (targetModuleId: string, parentId?: string, parentType?: 'feature' | 'option') => void;
}

export default function CloneFeatureModal({
    stagingModules = [],
    featureToClone,
    onClose,
    onClone
}: CloneFeatureModalProps) {
    const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
    const [selectedTabId, setSelectedTabId] = useState<string | null>(null);
    const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
    const [selectedTargetType, setSelectedTargetType] = useState<'feature' | 'option' | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!mounted) return null;

    const parentModules = stagingModules.filter(m => !m.parentModuleId);
    const selectedParent = stagingModules.find(m => m.id === selectedParentId);
    const childTabs = stagingModules.filter(m => m.parentModuleId === selectedParentId);

    // The target module is either the selected tab or the parent if it has no tabs (or if it's treated as a single entity)
    const targetModule = stagingModules.find(m => m.id === (selectedTabId || selectedParentId));

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-[#0a0a0c] border border-white/10 rounded-2xl shadow-2xl w-full max-w-4xl h-[700px] flex flex-col m-4 animate-in fade-in zoom-in-95 duration-200 overflow-hidden" onClick={e => e.stopPropagation()}>

                {/* Header */}
                <div className="p-6 border-b border-white/5 flex justify-between items-center shrink-0 bg-white/2">
                    <div>
                        <h3 className="text-xl font-bold text-white flex items-center">
                            <Copy className="mr-3 text-brand-primary" size={24} />
                            Clone Feature: <span className="text-brand-primary ml-2">"{featureToClone.label || 'Untitled'}"</span>
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">Select destination module and exact insertion point.</p>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-full transition-colors">
                        <Trash2 size={22} className="rotate-45" />
                    </button>
                </div>

                {/* Drill-down Selection Area */}
                <div className="flex-1 flex min-h-0">

                    {/* Column 1: Parent Modules */}
                    <div className="w-1/4 border-r border-white/5 flex flex-col bg-black/20">
                        <div className="p-4 border-b border-white/5 bg-white/2">
                            <label className="text-[10px] uppercase font-black text-gray-500 tracking-widest flex items-center">
                                <Layout size={12} className="mr-1.5" /> 1. Parent Module
                            </label>
                        </div>
                        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin scrollbar-thumb-white/5">
                            {parentModules.map(mod => (
                                <button
                                    key={mod.id}
                                    onClick={() => {
                                        setSelectedParentId(mod.id);
                                        setSelectedTabId(null);
                                        setSelectedTargetId(null);
                                    }}
                                    className={`w-full text-left p-3 rounded-xl text-sm transition-all duration-200 ${selectedParentId === mod.id
                                            ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20'
                                            : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                                        }`}
                                >
                                    <div className="font-bold truncate">{mod.title}</div>
                                    <div className="text-[10px] opacity-60 truncate mt-0.5">{mod.mainCategory} • {mod.subCategory}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Column 2: Tabs / Specific Module */}
                    <div className="w-1/4 border-r border-white/5 flex flex-col bg-black/40">
                        <div className="p-4 border-b border-white/5 bg-white/2">
                            <label className="text-[10px] uppercase font-black text-gray-500 tracking-widest flex items-center">
                                <Folder size={12} className="mr-1.5" /> 2. Select Tab
                            </label>
                        </div>
                        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin scrollbar-thumb-white/5">
                            {!selectedParentId ? (
                                <div className="h-full flex flex-col items-center justify-center opacity-30 text-gray-500 p-4 text-center">
                                    <ChevronRight size={32} className="mb-2" />
                                    <p className="text-xs">Pick a module first</p>
                                </div>
                            ) : (
                                <>
                                    {/* Option to select the parent itself if it's standalone or just a base */}
                                    <button
                                        onClick={() => {
                                            setSelectedTabId(null);
                                            setSelectedTargetId(null);
                                        }}
                                        className={`w-full text-left p-3 rounded-xl text-sm transition-all duration-200 ${selectedTabId === null
                                                ? 'bg-brand-primary/20 text-brand-primary border border-brand-primary/30'
                                                : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                                            }`}
                                    >
                                        <div className="font-bold truncate">Main / Standalone</div>
                                        <div className="text-[10px] opacity-60 truncate mt-0.5">Root of selected module</div>
                                    </button>

                                    {childTabs.length > 0 && (
                                        <div className="pt-4 pb-2 px-3">
                                            <div className="h-px bg-white/5 w-full mb-3" />
                                            <label className="text-[9px] uppercase font-bold text-gray-600 tracking-tighter">Child Tabs</label>
                                        </div>
                                    )}

                                    {childTabs.map(tab => (
                                        <button
                                            key={tab.id}
                                            onClick={() => {
                                                setSelectedTabId(tab.id);
                                                setSelectedTargetId(null);
                                            }}
                                            className={`w-full text-left p-3 rounded-xl text-sm transition-all duration-200 ${selectedTabId === tab.id
                                                    ? 'bg-brand-primary/20 text-brand-primary border border-brand-primary/30'
                                                    : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                                                }`}
                                        >
                                            <div className="font-bold truncate">{tab.title}</div>
                                            <div className="text-[10px] opacity-60 truncate mt-0.5">Order: {tab.tabOrder || '-'}</div>
                                        </button>
                                    ))}
                                </>
                            )}
                        </div>
                    </div>

                    {/* Column 3: Hierarchy Tree (Target Selection) */}
                    <div className="flex-1 flex flex-col bg-black/60">
                        <div className="p-4 border-b border-white/5 bg-white/2">
                            <label className="text-[10px] uppercase font-black text-gray-500 tracking-widest flex items-center">
                                <FileText size={12} className="mr-1.5" /> 3. Select Location
                            </label>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-white/10">
                            {!targetModule ? (
                                <div className="h-full flex flex-col items-center justify-center opacity-30 text-gray-500 p-8 text-center">
                                    <ChevronRight size={48} className="mb-4" />
                                    <p className="text-sm">Select a module or tab to view its features</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div
                                        onClick={() => { setSelectedTargetId(null); setSelectedTargetType(null); }}
                                        className={`p-4 rounded-2xl border cursor-pointer transition-all duration-300 flex items-center group ${selectedTargetId === null
                                                ? 'border-brand-primary bg-brand-primary/10 text-white shadow-xl shadow-brand-primary/5'
                                                : 'border-white/5 bg-white/5 text-gray-400 hover:border-white/20 hover:bg-white/8'
                                            }`}
                                    >
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-4 transition-colors ${selectedTargetId === null ? 'bg-brand-primary text-white' : 'bg-white/5 text-gray-500 group-hover:bg-white/10'}`}>
                                            <Home size={20} />
                                        </div>
                                        <div>
                                            <span className="text-sm font-bold block">Clone as Root Feature</span>
                                            <span className="text-[10px] opacity-50 block">Will be added to the bottom of the top-level features</span>
                                        </div>
                                        {selectedTargetId === null && <div className="ml-auto w-2 h-2 rounded-full bg-brand-primary shadow-[0_0_10px_rgba(59,130,246,0.8)]" />}
                                    </div>

                                    <div className="relative">
                                        <div className="flex items-center space-x-2 mb-4 px-1">
                                            <ChevronDown size={14} className="text-gray-500" />
                                            <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Or Insert Inside Feature/Option</p>
                                        </div>

                                        <div className="bg-white/2 border border-white/5 rounded-2xl p-4 min-h-[200px]">
                                            {targetModule.features.length === 0 ? (
                                                <div className="p-8 text-center text-gray-600 italic text-xs">
                                                    No existing features in this module
                                                </div>
                                            ) : (
                                                <TargetSelector
                                                    features={targetModule.features}
                                                    selectedId={selectedTargetId}
                                                    onSelect={(id, type) => {
                                                        setSelectedTargetId(id);
                                                        setSelectedTargetType(type);
                                                    }}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-white/5 bg-white/2 flex justify-between items-center shrink-0">
                    <div className="flex items-center text-xs text-gray-500 italic">
                        {targetModule && (
                            <div className="flex items-center">
                                <span className="text-gray-400 font-medium px-2 py-1 bg-white/5 rounded-lg mr-2">{targetModule.title}</span>
                                {selectedTargetId ? (
                                    <span>inserting into {selectedTargetType} ID: <span className="font-mono text-brand-primary opacity-60">{selectedTargetId.slice(0, 8)}...</span></span>
                                ) : (
                                    <span>cloning as root level feature</span>
                                )}
                            </div>
                        )}
                    </div>
                    <div className="flex space-x-3">
                        <button onClick={onClose} className="px-6 py-3 text-sm font-medium text-gray-400 hover:text-white transition-colors">Cancel</button>
                        <button
                            onClick={() => {
                                if (targetModule) {
                                    onClone(targetModule.id, selectedTargetId || undefined, selectedTargetType || undefined);
                                }
                            }}
                            disabled={!targetModule}
                            className="px-8 py-3 bg-brand-primary hover:bg-brand-secondary text-white text-sm font-bold rounded-xl shadow-xl shadow-brand-primary/20 transition-all disabled:opacity-30 disabled:pointer-events-none flex items-center group"
                        >
                            <Copy size={18} className="mr-2 group-hover:scale-110 transition-all" />
                            Execute Clone
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}

// Recursive TargetSelector Component
function TargetSelector({
    features,
    options,
    level = 0,
    onSelect,
    selectedId
}: {
    features?: FeatureItem[],
    options?: Option[],
    level?: number,
    onSelect: (id: string, type: 'feature' | 'option') => void,
    selectedId: string | null
}) {
    if (features) {
        return (
            <div className={`space-y-1 ${level > 0 ? 'ml-4 border-l border-white/5 pl-3' : ''}`}>
                {features.map(f => (
                    <div key={f.id} className="relative">
                        <div
                            onClick={(e) => { e.stopPropagation(); onSelect(f.id, 'feature'); }}
                            className={`flex items-center p-2 rounded-lg cursor-pointer transition-all duration-200 group/item ${selectedId === f.id
                                    ? 'bg-brand-primary text-white shadow-md'
                                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                                }`}
                        >
                            <div className={`mr-2.5 w-6 h-6 rounded flex items-center justify-center transition-colors ${selectedId === f.id ? 'bg-white/20' : 'bg-white/5 text-gray-600 group-hover/item:text-brand-primary'}`}>
                                <FileText size={14} />
                            </div>
                            <span className="text-xs font-medium truncate select-none flex-1">{f.label || 'Untitled Feature'}</span>
                            {selectedId === f.id && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                        </div>

                        {/* Recursive Children for Features (Options or direct subFeatures) */}
                        {((f.options && f.options.length > 0) || (f.subFeatures && f.subFeatures.length > 0)) && (
                            <div className="mt-1">
                                {f.options && f.options.length > 0 && (
                                    <TargetSelector options={f.options} level={level + 1} onSelect={onSelect} selectedId={selectedId} />
                                )}
                                {f.subFeatures && f.subFeatures.length > 0 && (
                                    <TargetSelector features={f.subFeatures} level={level + 1} onSelect={onSelect} selectedId={selectedId} />
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        )
    }

    if (options) {
        return (
            <div className={`space-y-1 ${level > 0 ? 'ml-4 border-l border-white/5 pl-3' : ''}`}>
                {options.map(o => (
                    <div key={o.id}>
                        <div
                            onClick={(e) => { e.stopPropagation(); onSelect(o.id, 'option'); }}
                            className={`flex items-center p-2 rounded-lg cursor-pointer transition-all duration-200 group/item ${selectedId === o.id
                                    ? 'bg-indigo-600 text-white shadow-md'
                                    : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
                                }`}
                        >
                            <div className={`mr-2.5 w-6 h-6 rounded flex items-center justify-center text-[8px] font-black transition-colors ${selectedId === o.id ? 'bg-white/20' : 'bg-white/5 text-gray-600 group-hover/item:text-indigo-400 border border-white/5'}`}>
                                OPT
                            </div>
                            <span className="text-[11px] truncate select-none flex-1">{o.label}</span>
                            {selectedId === o.id && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                        </div>

                        {/* Recursive Children for Options (subFeatures) */}
                        {o.subFeatures && o.subFeatures.length > 0 && (
                            <div className="mt-1">
                                <TargetSelector features={o.subFeatures} level={level + 1} onSelect={onSelect} selectedId={selectedId} />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        )
    }

    return null;
}

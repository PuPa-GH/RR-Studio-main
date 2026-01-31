'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Copy, Trash2, Home, ChevronRight, FileText } from 'lucide-react';
import { StagingModule } from '@/store/useStore';

interface CloneModuleModalProps {
    stagingModules: StagingModule[];
    currentModule: StagingModule;
    onClose: () => void;
    onClone: (targetParentId: string | undefined) => void;
}

export default function CloneModuleModal({
    stagingModules,
    currentModule,
    onClose,
    onClone
}: CloneModuleModalProps) {
    const [targetParentId, setTargetParentId] = useState<string | undefined>(currentModule.parentModuleId);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!mounted) return null;

    // Filter potential parents: exclude self, and only show standalone modules
    const potentialParents = stagingModules.filter(m => !m.parentModuleId && m.id !== currentModule.id);

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-[#0a0a0c] border border-white/10 rounded-xl shadow-2xl w-full max-w-md p-6 flex flex-col m-4 animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-white flex items-center">
                            <Copy className="mr-2 text-brand-primary" size={20} />
                            Clone {currentModule.parentModuleId ? 'Tab' : 'Module'}
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">Specify where to place the duplicate.</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                    >
                        <Trash2 size={20} className="rotate-45" />
                    </button>
                </div>

                <div className="space-y-4 mb-8">
                    {/* Option 1: Keep Same Parent (only if current has parent) */}
                    {currentModule.parentModuleId && (
                        <button
                            onClick={() => setTargetParentId(currentModule.parentModuleId)}
                            className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${targetParentId === currentModule.parentModuleId
                                    ? 'border-brand-primary bg-brand-primary/10 text-white'
                                    : 'border-white/5 bg-white/5 text-gray-400 hover:text-gray-200 hover:bg-white/10'
                                }`}
                        >
                            <div className="font-semibold text-sm">Keep Same Parent</div>
                            <div className="text-xs opacity-60 mt-0.5">Clone as a sibling tab</div>
                        </button>
                    )}

                    {/* Option 2: Make Standalone / Top Level */}
                    <button
                        onClick={() => setTargetParentId(undefined)}
                        className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${targetParentId === undefined
                                ? 'border-brand-primary bg-brand-primary/10 text-white'
                                : 'border-white/5 bg-white/5 text-gray-400 hover:text-gray-200 hover:bg-white/10'
                            }`}
                    >
                        <div className="font-semibold text-sm">Make Standalone</div>
                        <div className="text-xs opacity-60 mt-0.5">Convert copy to a top-level module</div>
                    </button>

                    {/* Option 3: Select Different Parent */}
                    <div className="space-y-3 pt-2">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-1">Or Select Different Parent:</label>
                        <div className="max-h-48 overflow-y-auto border border-white/10 rounded-xl bg-black/40 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                            {potentialParents.map(p => (
                                <button
                                    key={p.id}
                                    onClick={() => setTargetParentId(p.id)}
                                    className={`w-full text-left px-4 py-3 text-sm transition-colors border-b border-white/5 last:border-0 ${targetParentId === p.id
                                            ? 'bg-brand-primary/20 text-brand-primary font-medium'
                                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                                        }`}
                                >
                                    <span className="truncate block">{p.title}</span>
                                </button>
                            ))}
                            {potentialParents.length === 0 && (
                                <div className="p-6 text-xs text-gray-500 italic text-center">
                                    No other parent modules available
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex space-x-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-3 text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors border border-transparent"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onClone(targetParentId)}
                        className="flex-[1.5] py-3 bg-brand-primary hover:bg-brand-secondary text-white rounded-xl font-bold shadow-lg shadow-brand-primary/20 transition-all flex items-center justify-center group"
                    >
                        <Copy size={18} className="mr-2 group-hover:scale-110 transition-transform" />
                        Execute Clone
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

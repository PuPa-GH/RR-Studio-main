import React, { useState, useEffect } from 'react';
import { X, Save, Activity } from 'lucide-react';

export interface SizeModalProps {
    isOpen: boolean;
    onClose: () => void;
    comparisonMode: 'BASELINE' | 'NADIR';
    onSave: (sumComparison: number, sumCurrent: number) => void;
}

export function SizeModal({ isOpen, onClose, comparisonMode, onSave }: SizeModalProps) {
    const [lesions, setLesions] = useState(Array(5).fill({ location: '', comparison: '', current: '' }));

    // Reset when opening - This useEffect is removed in the provided change.
    // useEffect(() => {
    //     if (isOpen) {
    //         setLesions(Array(5).fill(0).map(() => ({ comparison: '', current: '' })));
    //     }
    // }, [isOpen]);

    const updateLesion = (index: number, field: 'location' | 'comparison' | 'current', value: string) => {
        const newLesions = [...lesions];
        newLesions[index] = { ...newLesions[index], [field]: value };
        setLesions(newLesions);
    };

    const sums = lesions.reduce((acc, curr) => ({
        comparison: acc.comparison + (parseFloat(curr.comparison) || 0),
        current: acc.current + (parseFloat(curr.current) || 0)
    }), { comparison: 0, current: 0 });

    const handleSave = () => {
        onSave(sums.comparison, sums.current);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-dark-surface border border-dark-border rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-4 border-b border-dark-border flex items-center justify-between bg-dark-bg/50">
                    <h3 className="text-lg font-bold text-white flex items-center">
                        <Activity className="mr-2 text-brand-primary" size={20} />
                        Target Lesions ({comparisonMode === 'NADIR' ? 'Nadir' : 'Baseline'})
                    </h3>
                    <button onClick={onClose} className="text-text-secondary hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    <div className="bg-dark-bg/50 rounded-lg border border-dark-border p-4">
                        <div className="grid grid-cols-12 gap-4 mb-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">
                            <div className="col-span-1 text-center">#</div>
                            <div className="col-span-11 sm:col-span-11 grid grid-cols-3 gap-4">
                                <div>Location</div>
                                <div className="text-right">{comparisonMode === 'NADIR' ? 'Nadir' : 'Baseline'} (mm)</div>
                                <div className="text-right">Current (mm)</div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {lesions.map((lesion, idx) => (
                                <div key={idx} className="grid grid-cols-12 gap-4 items-center">
                                    <div className="col-span-1 text-center text-text-secondary font-mono text-sm">
                                        {idx + 1}
                                    </div>
                                    <div className="col-span-11 sm:col-span-11 grid grid-cols-3 gap-4">
                                        <input
                                            type="text"
                                            value={lesion.location}
                                            onChange={(e) => updateLesion(idx, 'location', e.target.value)}
                                            className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-sm text-white focus:border-brand-primary focus:outline-none placeholder:text-text-secondary/30"
                                            placeholder="Site..."
                                        />
                                        <input
                                            type="number"
                                            value={lesion.comparison}
                                            onChange={(e) => updateLesion(idx, 'comparison', e.target.value)}
                                            className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-sm text-white text-right font-mono focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/50"
                                            placeholder="0"
                                        />
                                        <input
                                            type="number"
                                            value={lesion.current}
                                            onChange={(e) => updateLesion(idx, 'current', e.target.value)}
                                            className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-sm text-white text-right font-mono focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/50"
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 pt-4 border-t border-dark-border grid grid-cols-12 gap-4">
                            <div className="col-span-1"></div>
                            <div className="col-span-11 grid grid-cols-3 gap-4">
                                <div className="text-right text-sm font-semibold text-text-secondary py-2">Total Sum:</div>
                                <div className="text-right text-lg font-bold text-brand-primary font-mono bg-brand-primary/10 rounded px-2 py-1">
                                    {sums.comparison.toFixed(1)}
                                </div>
                                <div className="text-right text-lg font-bold text-white font-mono bg-white/10 rounded px-2 py-1">
                                    {sums.current.toFixed(1)}
                                </div>
                            </div>
                        </div>

                        {/* % Change Display */}
                        <div className="mt-4 flex justify-end">
                            <div className="text-xs text-text-secondary">
                                {sums.comparison > 0 ? (
                                    <span className={sums.current > sums.comparison ? 'text-red-400' : 'text-green-400'}>
                                        {((sums.current - sums.comparison) / sums.comparison * 100).toFixed(1)}% Change
                                    </span>
                                ) : (
                                    <span className="opacity-50">-- %</span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-dark-border bg-dark-surface flex justify-end space-x-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm text-text-secondary hover:text-white transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-6 py-2 bg-brand-primary hover:bg-blue-600 text-white rounded-lg font-medium shadow-lg shadow-brand-primary/20 transition-all"
                    >
                        Save Measures
                    </button>
                </div>
            </div>
        </div>
    );
}

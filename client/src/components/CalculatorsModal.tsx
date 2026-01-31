import React, { useState } from 'react';
import { X, Calculator, Activity, Info, Maximize2, Minimize2 } from 'lucide-react';
import { useStore, CalculatorModule } from '../store/useStore';
import { CalculatorRunner } from './calculators/CalculatorRunner';
import { RecistCalculator } from './calculators/RecistCalculator';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';

interface CalculatorsModalProps {
    onClose: () => void;
}

export default function CalculatorsModal({ onClose }: CalculatorsModalProps) {
    const { calculatorModules, recistInfo } = useStore();
    const [step, setStep] = useState<'select' | 'run'>('select');
    const [selectedCalculator, setSelectedCalculator] = useState<CalculatorModule | null>(null);
    const [isRecist, setIsRecist] = useState(false);
    const [showInfo, setShowInfo] = useState<'hidden' | 'split' | 'full'>('hidden');

    const toggleInfo = () => {
        if (showInfo === 'hidden') setShowInfo('split');
        else setShowInfo('hidden');
    };

    const expandInfo = () => {
        setShowInfo(prev => prev === 'full' ? 'split' : 'full');
    };

    // Close info when going back to select
    const handleBack = () => {
        setStep('select');
        setSelectedCalculator(null);
        setIsRecist(false);
        setShowInfo('hidden');
    };

    return (
        <div className="fixed inset-0 z-50 bg-dark-bg animate-in fade-in duration-200 flex flex-col">
            {/* FULL SCREEN MODAL */}
            <div className="flex-1 flex flex-col relative overflow-hidden bg-dark-surface w-full h-full">
                {/* Header */}
                <div className="p-4 border-b border-dark-border flex items-center justify-between shrink-0 bg-dark-surface z-10">
                    <div className="flex items-center space-x-4">
                        <h2 className="text-xl font-bold text-white flex items-center">
                            <Calculator className="mr-2 text-brand-primary" />
                            {selectedCalculator ? selectedCalculator.title : isRecist ? 'RECIST 1.1' : 'Clinical Calculators'}
                        </h2>
                        {(isRecist ? recistInfo : selectedCalculator?.informationContent) && step === 'run' && (
                            <button
                                onClick={toggleInfo}
                                className={`p-1.5 rounded-full transition-colors flex items-center ${showInfo !== 'hidden' ? 'bg-brand-primary/20 text-brand-primary' : 'hover:bg-dark-border text-text-secondary'}`}
                                title="Reference Information"
                            >
                                <Info size={18} />
                            </button>
                        )}
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-dark-border rounded text-text-secondary hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Content Area with Split View */}
                <div className="flex-1 overflow-hidden relative flex">
                    {/* Main View */}
                    <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${showInfo === 'full' ? 'hidden' : 'flex'}`}>
                        {step === 'select' ? (
                            <div className="flex-1 overflow-y-auto p-6 bg-dark-bg">
                                <h3 className="text-lg text-text-primary mb-4">Select Calculator</h3>

                                <div className="space-y-6">
                                    {/* Standard Calculators */}
                                    <div>
                                        <h4 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">Standard Tools</h4>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                            <button
                                                onClick={() => {
                                                    setIsRecist(true);
                                                    setStep('run');
                                                }}
                                                className="p-4 rounded-lg border border-dark-border bg-dark-surface hover:border-brand-primary hover:bg-brand-primary/10 transition-all text-left group relative overflow-hidden shadow-sm"
                                            >
                                                <div className="absolute top-0 right-0 p-1 opacity-50">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]"></div>
                                                </div>
                                                <span className="font-bold text-white block truncate">
                                                    RECIST 1.1 Calculator
                                                </span>
                                                <span className="text-xs text-text-secondary mt-1 block">
                                                    Response Evaluation Criteria in Solid Tumors
                                                </span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Dynamic Calculators Section */}
                                    {(() => {
                                        const grouped = new Map<string, CalculatorModule[]>();
                                        calculatorModules.forEach(calc => {
                                            const sub = calc.subCategory || 'Calculators';
                                            if (!grouped.has(sub)) grouped.set(sub, []);
                                            grouped.get(sub)!.push(calc);
                                        });

                                        const sortedSubs = Array.from(grouped.keys()).sort((a, b) => {
                                            const groupA = grouped.get(a)!;
                                            const groupB = grouped.get(b)!;
                                            const minA = Math.min(...groupA.map(i => i.subGroupOrder || 999));
                                            const minB = Math.min(...groupB.map(i => i.subGroupOrder || 999));
                                            if (minA !== minB) return minA - minB;
                                            return a.localeCompare(b);
                                        });

                                        return sortedSubs.map(subCategory => (
                                            <div key={subCategory} className="space-y-3">
                                                <h4 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3 mt-6">
                                                    {subCategory}
                                                </h4>
                                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                                    {grouped.get(subCategory)!
                                                        .sort((a, b) => (a.moduleOrder || 0) - (b.moduleOrder || 0))
                                                        .map(calc => (
                                                            <button
                                                                key={calc.id}
                                                                onClick={() => {
                                                                    setSelectedCalculator(calc);
                                                                    setStep('run');
                                                                }}
                                                                className="p-4 rounded-lg border border-dark-border bg-dark-surface hover:border-brand-primary hover:bg-brand-primary/10 transition-all text-left group relative overflow-hidden shadow-sm flex items-center"
                                                            >
                                                                <div className="absolute top-0 right-0 p-1 opacity-50">
                                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></div>
                                                                </div>
                                                                <div className="w-8 h-8 bg-indigo-500/10 rounded group-hover:bg-indigo-500/20 transition-colors flex items-center justify-center mr-3 shrink-0">
                                                                    <Calculator size={16} className="text-indigo-400" />
                                                                </div>
                                                                <span className="font-medium text-text-secondary group-hover:text-white block truncate">
                                                                    {calc.title}
                                                                </span>
                                                            </button>
                                                        ))}
                                                </div>
                                            </div>
                                        ));
                                    })()}

                                    {calculatorModules.length === 0 && (
                                        <div className="p-4 bg-dark-surface/50 border border-dark-border rounded-lg text-center mt-6">
                                            <p className="text-text-secondary text-sm">No custom calculators found.</p>
                                            <p className="text-xs text-text-secondary mt-1">Create one in the Admin Workspace.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 overflow-hidden flex flex-col relative bg-dark-bg">
                                {isRecist ? (
                                    <div className="h-full flex flex-col">
                                        <RecistCalculator onBack={handleBack} />
                                    </div>
                                ) : selectedCalculator ? (
                                    <div className="h-full flex flex-col">
                                        <CalculatorRunner
                                            module={selectedCalculator}
                                            onBack={handleBack}
                                        />
                                    </div>
                                ) : null}
                            </div>
                        )}
                    </div>

                    {/* Info Panel Split View */}
                    {showInfo !== 'hidden' && (isRecist ? recistInfo : selectedCalculator?.informationContent) && (
                        <div className={`border-l border-dark-border bg-dark-bg flex flex-col transition-all duration-300 ${showInfo === 'full' ? 'w-full absolute inset-0 z-20' : 'w-1/2 min-w-[350px] max-w-[800px]'}`}>
                            <div className="p-3 border-b border-dark-border flex justify-between items-center bg-dark-surface/50">
                                <h3 className="font-bold text-white flex items-center">
                                    <Info size={16} className="mr-2 text-brand-primary" />
                                    Reference Guide
                                </h3>
                                <div className="flex space-x-1">
                                    <button onClick={expandInfo} className="p-1.5 hover:bg-dark-bg rounded text-text-secondary hover:text-white" title={showInfo === 'full' ? "Collapse" : "Expand"}>
                                        {showInfo === 'full' ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                                    </button>
                                    <button onClick={() => setShowInfo('hidden')} className="p-1.5 hover:bg-red-500/10 hover:text-red-400 rounded text-text-secondary">
                                        <X size={16} />
                                    </button>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-6 max-w-none">
                                <div className="text-sm text-gray-300 leading-relaxed font-sans">
                                    <div
                                        className="tiptap prose prose-sm max-w-none text-gray-300"
                                        style={{ whiteSpace: 'pre-wrap' }}
                                        dangerouslySetInnerHTML={{ __html: (isRecist ? recistInfo : selectedCalculator?.informationContent) || '' }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

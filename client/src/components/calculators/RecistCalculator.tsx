import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Plus, Trash2, RefreshCw, Calculator, ArrowRight, AlertCircle, Check, Info, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import { useStore } from '@/store/useStore';

interface TargetLesion {
    id: string;
    isLymphNode: boolean;
    baseline: number;
    current: number;
    nadir?: number; // Optional based on toggle
}

export function RecistCalculator({ onBack }: { onBack?: () => void }) {
    // Access global store
    const { recistInfo, setReport, report } = useStore();

    // --- STATE ---
    const [lesions, setLesions] = useState<TargetLesion[]>(
        Array(5).fill(null).map((_, i) => ({
            id: String(i),
            isLymphNode: false,
            baseline: 0,
            current: 0,
            nadir: 0
        }))
    );
    const [nadirAvailable, setNadirAvailable] = useState(false);
    const [showInfo, setShowInfo] = useState(false);

    // Non-Targets
    const [nonTargetStatus, setNonTargetStatus] = useState<'NONE' | 'STABLE' | 'PROGRESSION'>('NONE');

    // Global Overrides
    const [hasNewLesions, setHasNewLesions] = useState(false);

    // Results
    const [result, setResult] = useState<{
        sldBaseline: number;
        sldCurrent: number;
        sldNadir: number;
        pctChangeBaseline: number;
        pctChangeNadir: number | null;
        category: 'CR' | 'PR' | 'SD' | 'PD';
        reason: string;
    } | null>(null);

    // --- LOGIC ---
    // Fixed 5 lesions, no add/remove needed


    const updateLesion = (index: number, field: keyof TargetLesion, value: any) => {
        const newLesions = [...lesions];
        newLesions[index] = { ...newLesions[index], [field]: value };
        setLesions(newLesions);
    };

    const calculate = () => {
        // 1. Sums
        let sldBaseline = 0;
        let sldCurrent = 0;
        let sldNadir = 0;

        lesions.forEach(l => {
            sldBaseline += Number(l.baseline) || 0;
            sldCurrent += Number(l.current) || 0;
            if (nadirAvailable) {
                sldNadir += Number(l.nadir) || 0;
            }
        });

        // 2. Percentages
        // Baseline -> Current
        let pctChangeBaseline = 0;
        if (sldBaseline > 0) {
            pctChangeBaseline = ((sldCurrent - sldBaseline) / sldBaseline) * 100;
        } else if (sldCurrent > 0) {
            pctChangeBaseline = 100; // 0 -> something = 100% increase effectively
        }

        // Nadir -> Current
        let pctChangeNadir: number | null = null;
        if (nadirAvailable) {
            if (sldNadir > 0) {
                pctChangeNadir = ((sldCurrent - sldNadir) / sldNadir) * 100;
            } else if (sldCurrent > 0) {
                pctChangeNadir = 100;
            } else {
                pctChangeNadir = 0;
            }
        }

        // 3. Category Rules (Hierarchy)
        let category: 'CR' | 'PR' | 'SD' | 'PD' = 'SD';
        let reason = "Stable Disease";

        // Rule 1: New Lesion -> PD
        if (hasNewLesions) {
            category = 'PD';
            reason = "Unequivocal new lesion present";
        }
        // Rule 2: Non-Target Progression -> PD
        else if (nonTargetStatus === 'PROGRESSION') {
            category = 'PD';
            reason = "Unequivocal non-target progression";
        }
        // Rule 3: CR (All targets 0 AND No non-targets involved)
        // Note: 'No non-targets' usually excludes 'Stable/Improving', but strictly CR requires disappearance.
        // If non-targets are 'Stable', it's not CR.
        else if (sldCurrent === 0 && nonTargetStatus === 'NONE') {
            category = 'CR';
            reason = "Disappearance of all lesions";
        }
        // Rule 4: PR (>= 30% decrease from baseline)
        else if (pctChangeBaseline <= -30) {
            category = 'PR';
            reason = "≥30% decrease from baseline SLD";
        }
        // Rule 5: PD (>= 20% increase from Nadir AND >5mm absolute increase)
        // If Nadir is NOT available, we use Baseline as the reference (effectively Nadir=Baseline).
        else {
            const referenceSum = nadirAvailable ? sldNadir : sldBaseline;
            const pctChangeRef = nadirAvailable ? (pctChangeNadir || 0) : pctChangeBaseline;
            const absIncrease = sldCurrent - referenceSum;

            if (pctChangeRef >= 20 && absIncrease >= 5) {
                category = 'PD';
                reason = `≥20% increase from ${nadirAvailable ? 'nadir' : 'baseline'} SLD (+${absIncrease.toFixed(1)} mm)`;
            } else {
                // Else SD
                category = 'SD';
                reason = "Does not meet criteria for PR or PD";
            }
        }

        setResult({
            sldBaseline,
            sldCurrent,
            sldNadir: nadirAvailable ? sldNadir : 0,
            pctChangeBaseline,
            pctChangeNadir,
            category,
            reason
        });
    };

    const reset = () => {
        setLesions(Array(5).fill(null).map((_, i) => ({
            id: String(i),
            isLymphNode: false,
            baseline: 0,
            current: 0,
            nadir: 0
        })));
        setNonTargetStatus('NONE');
        setHasNewLesions(false);
        setResult(null);
    };

    const handleInsertResult = () => {
        if (!result) return;

        const categoryLabel = result.category === 'CR' ? 'Complete Response' :
            result.category === 'PR' ? 'Partial Response' :
                result.category === 'PD' ? 'Progressive Disease' : 'Stable Disease';

        const lines = [
            `**RECIST 1.1 Assessment:**`,
            `Target Lesions (Sum of Diameters):`,
            `- Baseline: ${result.sldBaseline.toFixed(1)} mm`,
            nadirAvailable ? `- Nadir: ${result.sldNadir.toFixed(1)} mm` : null,
            `- Current: ${result.sldCurrent.toFixed(1)} mm`,
            `- Change vs Baseline: ${result.pctChangeBaseline > 0 ? '+' : ''}${result.pctChangeBaseline.toFixed(1)}%`,
            (nadirAvailable && result.pctChangeNadir !== null) ? `- Change vs Nadir: ${result.pctChangeNadir > 0 ? '+' : ''}${result.pctChangeNadir.toFixed(1)}%` : null,
            `Response Category: **${result.category} (${categoryLabel})**`,
            `Basis: ${result.reason}`,
            hasNewLesions ? `Note: New lesions present.` : null,
            nonTargetStatus === 'PROGRESSION' ? `Note: Non-target progression.` : null
        ].filter(Boolean).join('\n');

        const newReport = report ? `${report}\n\n${lines}` : lines;
        setReport(newReport);

        // Visual feedback could be added here
        alert("RECIST Result added to report.");
    };

    return (
        <div className="flex flex-col h-full bg-dark-bg text-white overflow-hidden">
            {/* Toolbar */}
            <div className="p-4 border-b border-dark-border flex items-center justify-between bg-dark-surface z-10 shrink-0">
                <div className="flex items-center space-x-2">
                    {onBack && (
                        <button onClick={onBack} className="p-1 hover:bg-dark-border rounded text-text-secondary hover:text-white transition-colors">
                            <ArrowRight className="rotate-180" size={20} />
                        </button>
                    )}
                    <h2 className="text-lg font-bold flex items-center">
                        <Calculator className="mr-2 text-brand-primary" size={20} />
                        RECIST 1.1 Calculator
                    </h2>
                </div>
                <div className="flex items-center space-x-2">
                    {recistInfo && (
                        <button
                            onClick={() => setShowInfo(!showInfo)}
                            className={`p-2 rounded-lg transition-colors flex items-center space-x-2 text-sm ${showInfo ? 'bg-brand-primary/20 text-brand-primary' : 'hover:bg-dark-border text-text-secondary hover:text-white'}`}
                        >
                            <Info size={16} />
                            <span>Guide</span>
                        </button>
                    )}
                    <button onClick={reset} className="p-2 hover:bg-dark-border rounded-full text-text-secondary hover:text-white transition-colors" title="Reset">
                        <RefreshCw size={18} />
                    </button>
                </div>
            </div>

            {/* Main Content Area (Split View) */}
            <div className="flex-1 flex overflow-hidden relative">

                {/* LEFT PANE: Calculator */}
                <div className={`flex flex-col h-full transition-all duration-300 ease-in-out ${showInfo ? 'w-1/2 border-r border-dark-border' : 'w-full'}`}>

                    {/* Scrollable Form Content */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        <div className={`p-6 space-y-8 ${!showInfo ? 'max-w-4xl mx-auto w-full' : ''}`}>

                            {/* 1. Target Lesions */}
                            <section>
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Target Lesions (Max 5)</h3>
                                    <label className="flex items-center space-x-2 text-xs cursor-pointer select-none">
                                        <span className={!nadirAvailable ? "text-text-secondary" : "text-brand-primary font-bold"}>Nadir Available?</span>
                                        <div
                                            className={`w-10 h-5 rounded-full p-1 transition-colors duration-200 ease-in-out ${nadirAvailable ? 'bg-brand-primary' : 'bg-gray-700'}`}
                                            onClick={() => setNadirAvailable(!nadirAvailable)}
                                        >
                                            <div className={`bg-white w-3 h-3 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${nadirAvailable ? 'translate-x-5' : 'translate-x-0'}`} />
                                        </div>
                                    </label>
                                </div>

                                <div className="space-y-3">
                                    {/* Headers */}
                                    {/* Headers */}
                                    <div className="grid grid-cols-12 gap-6 text-xs font-medium text-text-secondary mb-1 px-2">
                                        <div className="col-span-1 text-center">#</div>
                                        <div className={`col-span-11 grid ${nadirAvailable ? 'grid-cols-3' : 'grid-cols-2'} gap-6`}>
                                            <div className="text-center">Baseline (mm)</div>
                                            {nadirAvailable && <div className="text-center">Nadir (mm)</div>}
                                            <div className="text-center">Current (mm)</div>
                                        </div>
                                    </div>

                                    {lesions.map((lesion, idx) => (
                                        <div key={lesion.id} className="grid grid-cols-12 gap-6 items-center bg-dark-surface/30 border border-dark-border/50 p-2 rounded-lg">
                                            <div className="col-span-1 text-center text-text-secondary font-mono opacity-50 text-xs">{idx + 1}</div>

                                            <div className={`col-span-11 grid ${nadirAvailable ? 'grid-cols-3' : 'grid-cols-2'} gap-6`}>
                                                <input
                                                    type="number"
                                                    value={lesion.baseline === 0 ? '' : lesion.baseline}
                                                    onChange={(e) => updateLesion(idx, 'baseline', parseFloat(e.target.value) || 0)}
                                                    className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white text-right font-mono focus:border-brand-primary focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none placeholder:text-dark-border transition-colors hover:border-gray-600"
                                                    placeholder="-"
                                                />
                                                {nadirAvailable && (
                                                    <input
                                                        type="number"
                                                        value={lesion.nadir === 0 ? '' : lesion.nadir}
                                                        onChange={(e) => updateLesion(idx, 'nadir', parseFloat(e.target.value) || 0)}
                                                        className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white text-right font-mono focus:border-brand-primary focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none placeholder:text-dark-border transition-colors hover:border-gray-600"
                                                        placeholder="-"
                                                    />
                                                )}
                                                <input
                                                    type="number"
                                                    value={lesion.current === 0 ? '' : lesion.current}
                                                    onChange={(e) => updateLesion(idx, 'current', parseFloat(e.target.value) || 0)}
                                                    className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white text-right font-mono focus:border-brand-primary focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none placeholder:text-dark-border transition-colors hover:border-gray-600"
                                                    placeholder="-"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            <hr className="border-dark-border" />

                            {/* 2. Non-Target & New Lesions */}
                            <section className="grid grid-cols-2 gap-12 mt-8">
                                <div>
                                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Non-Target Lesions</h3>
                                    <div className="space-y-2">
                                        {[
                                            { val: 'NONE', label: 'None / CR' },
                                            { val: 'STABLE', label: 'Present (Stable/Improving)' },
                                            { val: 'PROGRESSION', label: 'Progression' }
                                        ].map((opt) => (
                                            <label key={opt.val} className={`flex items-center px-3 py-2 rounded border cursor-pointer transition-all ${nonTargetStatus === opt.val ? 'bg-brand-primary/10 border-brand-primary' : 'bg-transparent border-transparent hover:bg-dark-surface'}`}>
                                                <input
                                                    type="radio"
                                                    name="nontarget"
                                                    value={opt.val}
                                                    checked={nonTargetStatus === opt.val}
                                                    onChange={(e) => setNonTargetStatus(e.target.value as any)}
                                                    className="hidden"
                                                />
                                                <div className={`w-3 h-3 rounded-full border mr-3 flex items-center justify-center ${nonTargetStatus === opt.val ? 'border-brand-primary' : 'border-gray-600'}`}>
                                                    {nonTargetStatus === opt.val && <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />}
                                                </div>
                                                <span className={`text-xs ${nonTargetStatus === opt.val ? 'text-white font-medium' : 'text-gray-400'}`}>{opt.label}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">New Lesions</h3>
                                    <label className={`flex items-center px-3 py-2 rounded border cursor-pointer transition-all ${hasNewLesions ? 'bg-red-500/10 border-red-500' : 'bg-transparent border-transparent hover:bg-dark-surface'}`}>
                                        <input
                                            type="checkbox"
                                            checked={hasNewLesions}
                                            onChange={(e) => setHasNewLesions(e.target.checked)}
                                            className="hidden"
                                        />
                                        <div className={`w-3 h-3 rounded border mr-3 flex items-center justify-center ${hasNewLesions ? 'bg-red-500 border-red-500' : 'border-gray-600'}`}>
                                            {hasNewLesions && <Check size={10} className="text-white" />}
                                        </div>
                                        <span className={`text-xs font-medium ${hasNewLesions ? 'text-red-400' : 'text-gray-400'}`}>
                                            Unequivocal New Lesion(s)
                                        </span>
                                    </label>
                                    {hasNewLesions && (
                                        <div className="mt-2 text-[10px] text-red-500/70 pl-8">
                                            *Automatically classifies as PD
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* Result Card */}
                            {result && (
                                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className={`rounded-xl border shadow-2xl overflow-hidden ${result.category === 'PD' ? 'bg-red-500/5 border-red-500/30 shadow-red-500/10' :
                                        result.category === 'PR' || result.category === 'CR' ? 'bg-green-500/5 border-green-500/30 shadow-green-500/10' :
                                            'bg-blue-500/5 border-blue-500/30 shadow-blue-500/10'
                                        }`}>

                                        {/* Card Header */}
                                        <div className={`p-4 border-b flex items-center justify-between ${result.category === 'PD' ? 'bg-red-500/10 border-red-500/20' :
                                            result.category === 'PR' || result.category === 'CR' ? 'bg-green-500/10 border-green-500/20' :
                                                'bg-blue-500/10 border-blue-500/20'
                                            }`}>
                                            <span className="text-sm font-bold uppercase opacity-80 backdrop-blur-sm">RECIST 1.1 Result</span>
                                            <div className={`px-3 py-1 rounded text-sm font-bold border ${result.category === 'PD' ? 'bg-red-500/20 border-red-500 text-red-200' :
                                                result.category === 'PR' || result.category === 'CR' ? 'bg-green-500/20 border-green-500 text-green-200' :
                                                    'bg-blue-500/20 border-blue-500 text-blue-200'
                                                }`}>
                                                {result.category === 'CR' ? 'Complete Response' :
                                                    result.category === 'PR' ? 'Partial Response' :
                                                        result.category === 'PD' ? 'Progressive Disease' : 'Stable Disease'}
                                            </div>
                                        </div>

                                        {/* Metrics */}
                                        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
                                            <div>
                                                <span className="text-xs text-text-secondary uppercase">Baseline Sum</span>
                                                <p className="text-2xl font-mono text-white mt-1">{result.sldBaseline.toFixed(1)} <span className="text-sm text-gray-500">mm</span></p>
                                            </div>
                                            {nadirAvailable && (
                                                <div>
                                                    <span className="text-xs text-text-secondary uppercase">Nadir Sum</span>
                                                    <p className="text-2xl font-mono text-white mt-1">{result.sldNadir.toFixed(1)} <span className="text-sm text-gray-500">mm</span></p>
                                                </div>
                                            )}
                                            <div>
                                                <span className="text-xs text-text-secondary uppercase">Current Sum</span>
                                                <p className="text-2xl font-mono text-white mt-1">{result.sldCurrent.toFixed(1)} <span className="text-sm text-gray-500">mm</span></p>
                                            </div>
                                            <div className="border-l border-white/10 pl-6">
                                                <span className="text-xs text-text-secondary uppercase">vs Baseline</span>
                                                <p className={`text-2xl font-mono font-bold mt-1 ${result.pctChangeBaseline > 0 ? 'text-red-400' : 'text-green-400'}`}>
                                                    {result.pctChangeBaseline > 0 ? '+' : ''}{result.pctChangeBaseline.toFixed(1)}%
                                                </p>
                                                {nadirAvailable && result.pctChangeNadir !== null && (
                                                    <div className="mt-1">
                                                        <span className="text-[10px] text-text-secondary uppercase">vs Nadir</span>
                                                        <p className={`text-sm font-mono ${result.pctChangeNadir > 0 ? 'text-red-400' : 'text-green-400'}`}>
                                                            {result.pctChangeNadir > 0 ? '+' : ''}{result.pctChangeNadir.toFixed(1)}%
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Reason Footer */}
                                        <div className="px-6 py-3 bg-black/20 text-sm text-gray-300 border-t border-white/5 flex items-start">
                                            <span className="font-semibold text-white mr-2">Basis:</span>
                                            {result.reason}
                                        </div>
                                    </div>

                                    <div className="mt-4 flex justify-center text-xs text-gray-500">
                                        RECIST category is calculation-based. Final response should consider new lesions and non-target disease.
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sticky Actions (Inside Calculator Pane) */}
                    <div className={`p-6 border-t border-dark-border bg-dark-bg/95 backdrop-blur z-20 flex gap-4 ${!showInfo ? 'justify-center' : ''}`}>
                        <div className={`${!showInfo ? 'w-full max-w-4xl flex gap-4 items-center justify-end' : 'w-full flex gap-4 items-center justify-end'}`}>
                            {result && (
                                <button
                                    onClick={handleInsertResult}
                                    className="px-4 py-2 border border-dark-border hover:bg-dark-surface text-text-secondary hover:text-white rounded-lg text-sm transition-colors flex items-center"
                                >
                                    <Copy size={16} className="mr-2" /> Insert Result
                                </button>
                            )}
                            <button
                                onClick={calculate}
                                className="px-6 py-2 bg-brand-primary hover:bg-blue-600 text-white rounded-lg font-medium text-sm shadow hover:shadow-brand-primary/20 transition-all active:scale-95"
                            >
                                Calculate RECIST
                            </button>
                        </div>
                    </div>
                </div>

                {/* RIGHT PANE: Guide */}
                {recistInfo && showInfo && (
                    <div className="w-1/2 h-full bg-dark-surface/50 border-l border-dark-border overflow-y-auto custom-scrollbar p-8 animate-in slide-in-from-right-10 duration-300">
                        <div className="markdown-content text-sm text-gray-300 leading-relaxed">
                            <ReactMarkdown
                                components={{
                                    h1: ({ node, ...props }) => <h1 className="text-2xl font-bold text-white mb-6 border-b border-dark-border pb-2" {...props} />,
                                    h2: ({ node, ...props }) => <h2 className="text-lg font-bold text-brand-primary mt-6 mb-3" {...props} />,
                                    h3: ({ node, ...props }) => <h3 className="text-base font-bold text-white mt-4 mb-2" {...props} />,
                                    ul: ({ node, ...props }) => <ul className="list-disc ml-5 space-y-2 mb-4" {...props} />,
                                    ol: ({ node, ...props }) => <ol className="list-decimal ml-5 space-y-2 mb-4" {...props} />,
                                    li: ({ node, ...props }) => <li className="text-gray-300 pl-1" {...props} />,
                                    a: ({ node, ...props }) => <a className="text-brand-primary hover:underline transition-colors" target="_blank" {...props} />,
                                    p: ({ node, ...props }) => <p className="mb-4 leading-7 text-gray-300" {...props} />,
                                    img: ({ node, ...props }) => (
                                        <div className="my-6 border border-dark-border rounded-lg bg-black/20 p-2 shadow-lg">
                                            <img className="max-w-full h-auto rounded" {...props} />
                                        </div>
                                    ),
                                    blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-brand-primary pl-4 italic text-gray-400 my-4 bg-brand-primary/5 py-2 pr-2 rounded-r" {...props} />,
                                    code: ({ node, ...props }) => <code className="bg-black/30 text-red-300 px-1 py-0.5 rounded text-xs font-mono" {...props} />,
                                }}
                            >
                                {recistInfo}
                            </ReactMarkdown>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

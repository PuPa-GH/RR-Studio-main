import React, { useState, useEffect } from 'react';
import { X, ChevronRight, Activity, FileText, Check, ChevronLeft, Copy, RotateCcw, Calculator, Info, Maximize2, Minimize2, Sparkles, Edit3, ChevronDown, Plus, Trash2, GripVertical, AlertCircle } from 'lucide-react';
import { useStore, StagingModule, FeatureItem, Option, CalculatorModule, DEFAULT_CALCULATORS, Macro } from '../store/useStore';
import { RecistCalculator } from './calculators/RecistCalculator';
import { CalculatorRunner } from './calculators/CalculatorRunner';
import ModuleInfoDisplay from './ModuleInfoDisplay';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface StagingModalProps {
    onClose: () => void;
}

const ORGANS = [
    { id: 'larynx', label: 'Larynx (Legacy)' },
    { id: 'kidney', label: 'Kidney (Renal) (Legacy)' },
];

// Helper to find feature recursively
const findFeature = (features: FeatureItem[], id: string): FeatureItem | undefined => {
    for (const f of features) {
        if (f.id === id) return f;
        // Search in option-based sub-features
        if (f.options) {
            for (const o of f.options) {
                if (o.subFeatures) {
                    const found = findFeature(o.subFeatures, id);
                    if (found) return found;
                }
            }
        }
        // Search in feature-level sub-features
        if (f.subFeatures) {
            const found = findFeature(f.subFeatures, id);
            if (found) return found;
        }
    }
    return undefined;
};

// Helper just for label (legacy support or quick lookup)
const findFeatureLabel = (features: FeatureItem[], id: string): string | undefined => {
    const f = findFeature(features, id);
    return f?.label;
};

// Helper: Strip Markdown for raw text insertion
const stripMarkdown = (text: string): string => {
    if (!text) return '';
    return text
        .replace(/(\*\*|__)(.*?)\1/g, '$2') // Bold
        .replace(/(\*|_)(.*?)\1/g, '$2')    // Italic
        .replace(/~~(.*?)~~/g, '$1')        // Strikethrough
        .replace(/`([^`]+)`/g, '$1')        // Inline Code
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Links
        .replace(/<\/?\s*[a-zA-Z][^>]*>/g, "")     // HTML tags (e.g. <u>) - Refined to avoid stripping <1.5cm
        .replace(/^#+\s+/gm, '')            // Headers
        .replace(/^>\s+/gm, '');            // Blockquotes
};

interface ImpressionTabContentProps {
    impressionData: {
        justifications: Record<string, string[]>,
        keyFindings: string[],
        involvedFindings: string[],
        notInvolvedFindings: string[],
        tStage: string,
        nStage: string,
        mStage: string,
        otherStages: string[]
    }
}

const ImpressionTabContent: React.FC<ImpressionTabContentProps> = ({ impressionData }) => {
    const hasStaging = impressionData.tStage || impressionData.nStage || impressionData.mStage || impressionData.otherStages.length > 0;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* 1. Staging Summary Card */}
            <div className="bg-dark-bg border border-brand-primary/20 rounded-xl overflow-hidden shadow-2xl shadow-brand-primary/5">
                <div className="bg-brand-primary/10 px-6 py-3 border-b border-brand-primary/20 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <Activity className="text-brand-primary" size={20} />
                        <h3 className="font-bold text-white uppercase tracking-wider text-sm">Derived Staging Summary</h3>
                    </div>
                    {!hasStaging && (
                        <div className="flex items-center space-x-2 text-yellow-500/80 text-xs font-medium">
                            <AlertCircle size={14} />
                            <span>No staging tags selected yet</span>
                        </div>
                    )}
                </div>

                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { label: 'T-Stage', value: impressionData.tStage, tag: impressionData.tStage },
                            { label: 'N-Stage', value: impressionData.nStage, tag: impressionData.nStage },
                            { label: 'M-Stage', value: impressionData.mStage, tag: impressionData.mStage }
                        ].map((stage, idx) => (
                            <div key={idx} className="bg-dark-bg/50 border border-dark-border rounded-lg p-4 flex flex-col items-center justify-center text-center space-y-2">
                                <span className="text-[10px] text-text-secondary uppercase font-bold tracking-widest">{stage.label}</span>
                                <span className={`text-3xl font-black ${stage.value ? 'text-white' : 'text-gray-700'}`}>
                                    {stage.value || '--'}
                                </span>
                                {stage.value && impressionData.justifications[stage.tag] && (
                                    <div className="mt-2 px-2 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-md text-[10px] text-brand-primary font-medium italic">
                                        {impressionData.justifications[stage.tag].join(', ')}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {impressionData.otherStages.length > 0 && (
                        <div className="mt-6 pt-6 border-t border-dark-border/50">
                            <span className="text-[10px] text-text-secondary uppercase font-bold tracking-widest mb-3 block">Additional Categorization</span>
                            <div className="flex flex-wrap gap-2">
                                {impressionData.otherStages.map(tag => (
                                    <div key={tag} className="flex flex-col items-start bg-dark-bg/50 border border-dark-border rounded-lg px-3 py-2">
                                        <span className="text-xl font-bold text-brand-primary">{tag}</span>
                                        <span className="text-[9px] text-text-secondary italic">{impressionData.justifications[tag].join(', ')}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* 2. Key Findings Section */}
            <div className="bg-dark-bg border border-dark-border rounded-xl p-6">
                <div className="flex items-center space-x-2 mb-4">
                    <Check className="text-brand-primary" size={20} />
                    <h3 className="font-bold text-white uppercase tracking-wider text-sm">Impression Critical Findings</h3>
                </div>

                <div className="space-y-6">
                    {/* 2a. Involved Structures */}
                    {impressionData.involvedFindings.length > 0 && (
                        <div>
                            <span className="text-[10px] text-red-400 uppercase font-bold tracking-widest mb-1 block">Involved Structures</span>
                            <p className="text-sm text-gray-300 leading-relaxed">
                                {impressionData.involvedFindings.join(', ')}.
                            </p>
                        </div>
                    )}

                    {/* 2b. Structures Not Involved */}
                    {impressionData.notInvolvedFindings.length > 0 && (
                        <div>
                            <span className="text-[10px] text-green-400 uppercase font-bold tracking-widest mb-1 block">Structures Not Involved</span>
                            <p className="text-sm text-gray-300 leading-relaxed">
                                {impressionData.notInvolvedFindings.join(', ')}.
                            </p>
                        </div>
                    )}

                    {/* 2c. Other Key Findings */}
                    {impressionData.keyFindings.length > 0 && (
                        <div>
                            <span className="text-[10px] text-brand-primary uppercase font-bold tracking-widest mb-2 block">Other Findings</span>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {impressionData.keyFindings.map((finding, idx) => (
                                    <div key={idx} className="flex items-start space-x-3 bg-dark-bg/30 p-3 rounded-lg border border-dark-border/50 group hover:border-brand-primary/30 transition-colors">
                                        <div className="mt-1 w-1.5 h-1.5 rounded-full bg-brand-primary shrink-0 group-hover:scale-125 transition-transform" />
                                        <span className="text-sm text-gray-300">{finding}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {impressionData.involvedFindings.length === 0 && impressionData.notInvolvedFindings.length === 0 && impressionData.keyFindings.length === 0 && (
                        <div className="text-center py-6 border-2 border-dashed border-dark-border rounded-lg">
                            <p className="text-xs text-text-secondary italic">No key findings flagged for impression yet.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* 3. Workflow Hint */}
            <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4 flex items-start space-x-4">
                <div className="p-2 bg-blue-500/20 rounded-full shrink-0">
                    <Info size={16} className="text-blue-400" />
                </div>
                <div className="text-xs text-blue-200/70 leading-relaxed">
                    <p className="font-bold text-blue-200 mb-1">Deterministic Staging Note</p>
                    These results are derived directly from your finding selections. Click <strong>"Finalize & Insert"</strong> to populate the final report with both the detailed findings and this synthesized impression.
                </div>
            </div>
        </div>
    );
};

// Recursive component to render features
function FeatureRenderer({
    feature,
    answers,
    onAnswer,
    macros,
    impressionData,
    depth = 0
}: {
    feature: FeatureItem,
    answers: Record<string, any>,
    onAnswer: (featureId: string, val: any, tags: string[], parentOptionId?: string) => void,
    macros: Macro[],
    impressionData?: any,
    depth?: number
}) {
    const currentVal = answers[feature.id]?.value;
    const [isExpanded, setIsExpanded] = useState(false);

    const handleOptionClick = (option: Option, isMulti: boolean = false) => {
        let newValue: any;
        let tags: string[] = [];

        if (isMulti) {
            const currentList = (currentVal as string[]) || [];
            if (currentList.includes(option.value)) {
                newValue = currentList.filter((v: any) => v !== option.value);
            } else {
                newValue = [...currentList, option.value];
            }

            // Re-calculate tags for ALL selected options in the new list
            if (feature.options) {
                feature.options.forEach(opt => {
                    if (newValue.includes(opt.value) && opt.stageTag) {
                        tags.push(opt.stageTag);
                    }
                });
            }
        } else {
            newValue = option.value;
            if (option.stageTag) tags.push(option.stageTag);
        }

        onAnswer(feature.id, newValue, tags, undefined);
    };

    // Determine Layout Classes
    const layout = feature.layout || 'default';

    // Container Classes
    const containerClass = {
        default: `flex flex-col md:flex-row md:items-start gap-3 ${depth > 0 ? 'md:gap-2' : 'gap-3'}`,
        vertical: "flex flex-col gap-2",
        horizontal_stacked: `flex flex-col md:flex-row md:items-start gap-3 ${depth > 0 ? 'md:gap-2' : 'gap-3'}`,
        compact: "inline-flex items-center gap-2 mr-4 mb-2"
    }[layout];

    // Label Classes
    const labelClass = {
        default: depth > 0 ? "md:w-36 md:flex-shrink-0" : "md:w-64 md:flex-shrink-0",
        vertical: "w-full",
        horizontal_stacked: depth > 0 ? "md:w-36 md:flex-shrink-0" : "md:w-64 md:flex-shrink-0",
        compact: "whitespace-nowrap"
    }[layout];

    // Options Container Classes
    const optionsContainerClass = {
        default: "flex-1 min-w-0",
        vertical: "w-full",
        horizontal_stacked: "flex-1 min-w-0",
        compact: "flex items-center"
    }[layout];

    // Options List Layout (Inside the container)
    const optionsListClass = {
        default: "flex flex-row flex-wrap gap-2",
        vertical: "flex flex-row flex-wrap gap-2",
        horizontal_stacked: "flex flex-col gap-2", // Stacked vertically
        compact: "flex flex-row gap-2"
    }[layout];

    // --- CUSTOM RENDER FOR IMPRESSION TAB ---
    if (feature.id === 'virtual_impression_summary') {
        return <ImpressionTabContent impressionData={impressionData} />;
    }

    return (
        <div className={`mb-3 pt-3 border-t border-dark-border/30 first:border-0 first:pt-0 ${layout === 'compact' ? 'inline-block border-0 pt-0 mb-0' : ''}`}>
            {/* Dynamic Layout Wrapper */}
            <div className={containerClass}>

                {/* Feature Label */}
                <div className={labelClass}>
                    <label className="text-sm font-medium text-blue-100/90 leading-tight block">
                        {feature.label}
                    </label>
                </div>

                {/* Feature Input/Options */}
                <div className={optionsContainerClass}>
                    {feature.type === 'select' && (
                        <div className="w-full">
                            <div
                                onClick={() => setIsExpanded(!isExpanded)}
                                className={`w-full flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all ${isExpanded ? 'bg-brand-primary/10 border-brand-primary/50' : 'bg-dark-panel/40 border-dark-border hover:border-gray-500'}`}
                            >
                                <div className="flex items-center gap-2 overflow-hidden">
                                    {/* Show label inside dropdown if it's NOT side-by-side on desktop OR if we're on mobile/vertical layout */}
                                    {(layout === 'vertical' || layout === 'compact' || (layout === 'default' && !containerClass.includes('md:flex-row'))) && (
                                        <span className="text-sm font-medium text-blue-100/90 truncate">{feature.label}</span>
                                    )}
                                    {!isExpanded && (
                                        feature.allowMultiple ? (
                                            (currentVal as string[])?.length > 0 && (
                                                <span className="text-xs text-brand-primary font-bold bg-brand-primary/10 px-2 py-0.5 rounded truncate">
                                                    {(currentVal as string[]).length} selected
                                                </span>
                                            )
                                        ) : (
                                            feature.options?.find(o => o.value === currentVal) && (
                                                <span className="text-xs text-brand-primary font-bold bg-brand-primary/10 px-2 py-0.5 rounded truncate">
                                                    {feature.options?.find(o => o.value === currentVal)?.label}
                                                </span>
                                            )
                                        )
                                    )}
                                    {!isExpanded && !currentVal && (
                                        <span className="text-xs text-text-secondary italic">Select option...</span>
                                    )}
                                </div>
                                <ChevronDown size={16} className={`text-text-secondary shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                            </div>

                            {isExpanded && (
                                <div className="mt-2 pl-1 animate-in slide-in-from-top-2 duration-200">
                                    <div className="space-y-3">
                                        {/* Use the same optionsListClass as radio/checkbox for consistency */}
                                        <div className={optionsListClass}>
                                            {feature.options?.map(opt => {
                                                const isSelected = feature.allowMultiple
                                                    ? (currentVal as string[])?.includes(opt.value)
                                                    : currentVal === opt.value;
                                                return (
                                                    <label key={opt.id} className={`flex items-center px-3 py-1.5 rounded-md border cursor-pointer transition-all hover:bg-white/5 ${isSelected ? 'bg-brand-primary/35 border-brand-primary' : 'bg-dark-panel/40 border-dark-border hover:border-gray-600'}`}>
                                                        <input
                                                            type={feature.allowMultiple ? "checkbox" : "radio"}
                                                            name={feature.id}
                                                            checked={isSelected || false}
                                                            onChange={() => handleOptionClick(opt, feature.allowMultiple || false)}
                                                            className="hidden"
                                                        />
                                                        <div className={`w-3.5 h-3.5 ${feature.allowMultiple ? 'rounded' : 'rounded-full'} border mr-2 flex items-center justify-center shrink-0 ${isSelected ? (feature.allowMultiple ? 'bg-brand-primary border-brand-primary' : 'border-brand-primary') : 'border-gray-500'}`}>
                                                            {isSelected && (feature.allowMultiple ? <Check size={10} className="text-white" /> : <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />)}
                                                        </div>
                                                        <span className={`text-sm ${isSelected ? 'text-white font-medium' : 'text-text-secondary'}`}>{opt.label}</span>
                                                        {opt.stageTag && isSelected && (
                                                            <span className="ml-2 text-[10px] bg-brand-primary/30 text-brand-primary px-1.5 py-0.5 rounded border border-brand-primary/30 uppercase tracking-widest font-bold">{opt.stageTag}</span>
                                                        )}
                                                    </label>
                                                );
                                            })}
                                        </div>

                                        {/* Sub-features for selected option */}
                                        {feature.options?.some(opt => {
                                            const isSelected = feature.allowMultiple
                                                ? (currentVal as string[])?.includes(opt.value)
                                                : currentVal === opt.value;
                                            return isSelected && opt.subFeatures && opt.subFeatures.length > 0;
                                        }) && (
                                                <div className="border-l-2 border-brand-primary/30 pl-4 bg-brand-primary/5 rounded-r-lg py-3 animate-in fade-in duration-300">
                                                    {(() => {
                                                        const activeOptions = feature.options?.filter(opt => {
                                                            const isSelected = feature.allowMultiple
                                                                ? (currentVal as string[])?.includes(opt.value)
                                                                : currentVal === opt.value;
                                                            return isSelected && opt.subFeatures && opt.subFeatures.length > 0;
                                                        }) || [];

                                                        if (activeOptions.length > 0) {
                                                            return (
                                                                <div className="space-y-6">
                                                                    {activeOptions.map(activeOption => (
                                                                        <div key={activeOption.id} className="mb-6 last:mb-0">
                                                                            <div className="text-xs text-brand-primary/70 font-semibold uppercase tracking-wider mb-3 pb-1 border-b border-brand-primary/10">
                                                                                Details for {activeOption.label}
                                                                            </div>
                                                                            <div className="space-y-3">
                                                                                {activeOption.subFeatures?.map(sub => (
                                                                                    <FeatureRenderer
                                                                                        key={sub.id}
                                                                                        feature={sub}
                                                                                        answers={answers}
                                                                                        onAnswer={(fId, val, tags, existingParentId) => onAnswer(fId, val, tags, existingParentId || activeOption.id)}
                                                                                        macros={macros}
                                                                                        depth={depth + 1}
                                                                                    />
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            );
                                                        }
                                                        return null;
                                                    })()}
                                                </div>
                                            )}

                                        {/* Feature-level Sub-features (moved inside dropdown) */}
                                        {feature.subFeatures && feature.subFeatures.length > 0 && (
                                            <div className="mt-4 border-l-2 border-brand-primary/30 pl-4 bg-brand-primary/5 rounded-r-lg py-3">
                                                <div className="text-xs text-brand-primary/70 font-semibold uppercase tracking-wider mb-3 pb-1 border-b border-brand-primary/10">
                                                    Additional Details (Sub-questions)
                                                </div>
                                                <div className="space-y-3">
                                                    {feature.subFeatures.map(sub => (
                                                        <FeatureRenderer
                                                            key={sub.id}
                                                            feature={sub}
                                                            answers={answers}
                                                            onAnswer={onAnswer}
                                                            macros={macros}
                                                            depth={depth + 1}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {feature.type === 'text' && (
                        <input
                            type="text"
                            value={currentVal || ''}
                            onChange={(e) => onAnswer(feature.id, e.target.value, [], undefined)}
                            onKeyDown={(e) => {
                                if (e.key === ' ' || e.key === 'Enter') {
                                    const val = currentVal || '';
                                    const cursorPosition = e.currentTarget.selectionStart || val.length;
                                    const textBeforeCursor = val.slice(0, cursorPosition);
                                    const words = textBeforeCursor.split(/\s+/);
                                    const lastWord = words[words.length - 1];

                                    const macro = macros.find(m => m.abbreviation === lastWord);
                                    if (macro) {
                                        e.preventDefault();
                                        const textAfterCursor = val.slice(cursorPosition);
                                        const newText = textBeforeCursor.slice(0, -lastWord.length) + macro.fullText + (e.key === 'Enter' ? '\n' : ' ') + textAfterCursor;
                                        onAnswer(feature.id, newText, [], undefined);
                                    }
                                }
                            }}
                            className="w-full bg-dark-panel/40 border border-dark-border rounded-md px-3 py-2 text-text-primary focus:ring-1 focus:ring-brand-primary focus:outline-none text-sm h-9 placeholder:text-text-secondary/50"
                            placeholder={feature.placeholder || "Enter findings..."}
                        />
                    )}

                    {feature.type === 'number' && (
                        <input
                            type="number"
                            value={currentVal || ''}
                            onChange={(e) => onAnswer(feature.id, e.target.value, [], undefined)}
                            className="w-32 bg-dark-panel/40 border border-dark-border rounded-md px-3 py-2 text-text-primary focus:ring-1 focus:ring-brand-primary focus:outline-none text-sm h-9"
                            placeholder={feature.placeholder || "0.0"}
                        />
                    )}

                    {(feature.type === 'radio' || feature.type === 'checkbox') && (
                        <div className="space-y-3">
                            {/* Options List with Dynamic Layout */}
                            <div className={optionsListClass}>
                                {feature.options?.map(opt => {
                                    const isMulti = feature.type === 'checkbox';
                                    const isSelected = isMulti ? (currentVal as string[])?.includes(opt.value) : currentVal === opt.value;
                                    return (
                                        <label key={opt.id} className={`flex items-center px-3 py-1.5 rounded-md border cursor-pointer transition-all hover:bg-white/5 ${isSelected ? 'bg-brand-primary/35 border-brand-primary' : 'bg-dark-panel/40 border-dark-border hover:border-gray-600'}`}>
                                            <input
                                                type={isMulti ? "checkbox" : "radio"}
                                                name={feature.id}
                                                checked={isSelected || false}
                                                onChange={() => handleOptionClick(opt, isMulti)}
                                                className="hidden"
                                            />
                                            <div className={`w-3.5 h-3.5 rounded${isMulti ? '' : '-full'} border mr-2 flex items-center justify-center shrink-0 ${isSelected ? (isMulti ? 'bg-brand-primary border-brand-primary' : 'border-brand-primary') : 'border-gray-500'}`}>
                                                {isSelected && (isMulti ? <Check size={10} className="text-white" /> : <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />)}
                                            </div>
                                            <span className={`text-sm ${isSelected ? 'text-white font-medium' : 'text-text-secondary'}`}>{opt.label}</span>
                                            {opt.stageTag && isSelected && (
                                                <span className="ml-2 text-[10px] bg-brand-primary/30 text-brand-primary px-1.5 py-0.5 rounded border border-brand-primary/30 uppercase tracking-widest font-bold">{opt.stageTag}</span>
                                            )}
                                        </label>
                                    );
                                })}
                            </div>

                            {/* Sub-features Panel - Always stacked vertically below options for clarity, unless compact */}
                            {feature.options?.some(opt => {
                                const isMulti = feature.type === 'checkbox';
                                const isSelected = isMulti ? (currentVal as string[])?.includes(opt.value) : currentVal === opt.value;
                                return isSelected && opt.subFeatures && opt.subFeatures.length > 0;
                            }) && (
                                    <div className="border-l-2 border-brand-primary/30 pl-4 bg-brand-primary/5 rounded-r-lg py-3 animate-in fade-in duration-300">
                                        {(() => {
                                            // Determine if we need a grid layout (multiple selected options with sub-features)
                                            const activeOptionsWithSubFeatures = feature.options?.filter(opt => {
                                                const isMulti = feature.type === 'checkbox';
                                                const isSelected = isMulti ? (currentVal as string[])?.includes(opt.value) : currentVal === opt.value;
                                                return isSelected && opt.subFeatures && opt.subFeatures.length > 0;
                                            }) || [];

                                            const useGridLayout = activeOptionsWithSubFeatures.length > 1;

                                            return (
                                                <div className={useGridLayout ? "grid grid-cols-1 xl:grid-cols-2 gap-x-8 gap-y-6" : "space-y-6"}>
                                                    {feature.options?.map(opt => {
                                                        const isMulti = feature.type === 'checkbox';
                                                        const isSelected = isMulti ? (currentVal as string[])?.includes(opt.value) : currentVal === opt.value;

                                                        if (isSelected && opt.subFeatures && opt.subFeatures.length > 0) {
                                                            return (
                                                                <div key={`sub-${opt.id}`} className={useGridLayout ? "min-w-0" : "mb-6 last:mb-0"}>
                                                                    <div className="text-xs text-brand-primary/70 font-semibold uppercase tracking-wider mb-3 pb-1 border-b border-brand-primary/10">
                                                                        Details for {opt.label}
                                                                    </div>
                                                                    <div className="space-y-3">
                                                                        {opt.subFeatures.map(sub => (
                                                                            <FeatureRenderer
                                                                                key={sub.id}
                                                                                feature={sub}
                                                                                answers={answers}
                                                                                onAnswer={(fId, val, tags, existingParentId) => onAnswer(fId, val, tags, existingParentId || opt.id)}
                                                                                macros={macros}
                                                                                depth={depth + 1}
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            );
                                                        }
                                                        return null;
                                                    })}
                                                </div>
                                            );
                                        })()}
                                    </div>
                                )}
                        </div>
                    )}
                </div>
            </div>

            {/* Feature-level Sub-features (always shown if present, unless handled inside dropdown) */}
            {feature.type !== 'select' && feature.subFeatures && feature.subFeatures.length > 0 && (
                <div className="mt-4 border-l-2 border-brand-primary/30 pl-4 bg-brand-primary/5 rounded-r-lg py-3 animate-in fade-in duration-300">
                    <div className="text-xs text-brand-primary/70 font-semibold uppercase tracking-wider mb-3 pb-1 border-b border-brand-primary/10">
                        Additional Details
                    </div>
                    <div className="space-y-3">
                        {feature.subFeatures.map(sub => (
                            <FeatureRenderer
                                key={sub.id}
                                feature={sub}
                                answers={answers}
                                onAnswer={onAnswer}
                                macros={macros}
                                depth={depth + 1}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// Helper to format answers hierarchically, maintaining parent-child relationships
const formatHierarchicalAnswers = (
    rootFeatures: FeatureItem[],
    answers: Record<string, { value: any, tags: string[], parentOptionId?: string }>
): string[] => {
    const summaryLines: string[] = [];

    // Recursive helper to format a feature's value and its children with configurable format
    const formatValueRecursive = (feature: FeatureItem, currentAnswers: Record<string, any>, forcedParentId?: string, depth: number = 0, parentFormat?: string): string | null => {
        const ans = currentAnswers[feature.id];
        const hasValue = ans && ans.value !== undefined && ans.value !== '' && !(Array.isArray(ans.value) && ans.value.length === 0);

        // Check if this is a "container" feature (e.g. usage of Radio/Select/Checkbox just for grouping, no options, but has subFeatures)
        // If it is a container, we process it even if it has no value.
        const isContainer = (feature.type === 'radio' || feature.type === 'select' || feature.type === 'checkbox') && (!feature.options || feature.options.length === 0) && feature.subFeatures && feature.subFeatures.length > 0;

        if (!isContainer && !hasValue) {
            return null;
        }

        // Relaxed Parent Check:
        // Only enforce match if BOTH ends have an opinion. 
        // If answer has no parentOptionId (orphan) but we found it structurally, allow it.
        // This fixes cases where specific sub-questions are losing their parent link.
        if (forcedParentId && ans?.parentOptionId && ans.parentOptionId !== forcedParentId) {
            return null;
        }

        // Check for exclusion (Skip from report text generation)
        if (feature.excludeFromReport) {
            return null;
        }

        // Use sub-feature's own format if set, otherwise inherit from parent, otherwise default to 'inline'
        const format = feature.reportFormat || parentFormat || 'inline';

        // 1. Process Direct Sub-features (Feature-level)
        const directSubStrings: string[] = [];
        if (feature.subFeatures) {
            feature.subFeatures.forEach((sub, idx) => {
                const subValStr = formatValueRecursive(sub, currentAnswers, undefined, depth + 1, format);
                if (subValStr) {
                    const subLabel = sub.reportText || sub.label;
                    switch (format) {
                        case 'stacked':
                            directSubStrings.push(`\n${'  '.repeat(depth + 1)}- ${subLabel} - ${subValStr}`);
                            break;
                        case 'bulleted':
                            directSubStrings.push(`\n${'  '.repeat(depth + 1)}• ${subLabel} - ${subValStr}`);
                            break;
                        case 'numbered':
                            directSubStrings.push(`\n${'  '.repeat(depth + 1)}${idx + 1}. ${subLabel} - ${subValStr}`);
                            break;
                        case 'semicolon':
                            directSubStrings.push(`${subLabel} - ${subValStr}`);
                            break;
                        case 'inline':
                        default:
                            directSubStrings.push(`${subLabel} - ${subValStr}`);
                            break;
                    }
                }
            });
        }

        // Helper to join parts based on format
        const joinParts = (base: string, additions: string[]) => {
            if (additions.length === 0) return base;
            if (format === 'semicolon') return `${base}; ${additions.join('; ')}`;
            if (format === 'stacked' || format === 'bulleted' || format === 'numbered') return `${base}${additions.join('')}`;
            return `${base}, ${additions.join(', ')}`;
        };

        // Standard Checkbox / Multi-Select logic (Only if NOT a container)
        if (!isContainer && (feature.type === 'checkbox' || (feature.type === 'select' && feature.allowMultiple))) {
            const selectedValues = ans.value as string[];
            const parts: string[] = [];
            let hasComplexParts = false;

            selectedValues.forEach(val => {
                const opt = feature.options?.find(o => o.value === val);
                const optLabel = opt ? (opt.reportText || opt.label) : val;

                const subStrings: string[] = [];
                if (opt && opt.subFeatures) {
                    opt.subFeatures.forEach((sub, idx) => {
                        const subValStr = formatValueRecursive(sub, currentAnswers, opt.id, depth + 1, format);
                        if (subValStr) {
                            const subLabel = sub.reportText || sub.label;

                            switch (format) {
                                case 'stacked':
                                    subStrings.push(`\n${'  '.repeat(depth + 1)}- ${subLabel} - ${subValStr}`);
                                    break;
                                case 'bulleted':
                                    subStrings.push(`\n${'  '.repeat(depth + 1)}• ${subLabel} - ${subValStr}`);
                                    break;
                                case 'numbered':
                                    subStrings.push(`\n${'  '.repeat(depth + 1)}${idx + 1}. ${subLabel} - ${subValStr}`);
                                    break;
                                case 'semicolon':
                                    subStrings.push(`${subLabel} - ${subValStr}`);
                                    break;
                                case 'inline':
                                default:
                                    subStrings.push(`${subLabel} - ${subValStr}`);
                                    break;
                            }
                        }
                    });
                }

                if (subStrings.length > 0) {
                    hasComplexParts = true;
                    if (format === 'semicolon') {
                        parts.push(`${optLabel}; ${subStrings.join('; ')}`);
                    } else if (format === 'stacked' || format === 'bulleted' || format === 'numbered') {
                        parts.push(`${optLabel}${subStrings.join('')}`);
                    } else {
                        parts.push(`${optLabel}, ${subStrings.join(', ')}`);
                    }
                } else {
                    parts.push(optLabel);
                }
            });

            // Respect the format setting for multiple checkbox selections
            let combinedOptions = '';
            if (hasComplexParts && parts.length > 1) {
                if (format === 'stacked') {
                    combinedOptions = '\n  - ' + parts.join('\n  - ');
                } else if (format === 'bulleted') {
                    combinedOptions = '\n  • ' + parts.join('\n  • ');
                } else if (format === 'numbered') {
                    combinedOptions = parts.map((p, i) => `\n  ${i + 1}. ${p}`).join('');
                } else if (format === 'semicolon') {
                    combinedOptions = parts.join('; ');
                } else {
                    // inline - keep on same line
                    combinedOptions = parts.join(', ');
                }
            } else {
                combinedOptions = parts.join(', ');
            }

            return joinParts(combinedOptions, directSubStrings);
        }

        // Standard Select/Radio logic (Only if NOT a container) - Single select only
        if (!isContainer && ((feature.type === 'select' && !feature.allowMultiple) || feature.type === 'radio')) {
            const val = ans.value;
            const opt = feature.options?.find(o => o.value === val);
            const optLabel = opt ? (opt.reportText || opt.label) : String(val);

            const subStrings: string[] = [];
            if (opt && opt.subFeatures) {
                opt.subFeatures.forEach((sub, idx) => {
                    const subValStr = formatValueRecursive(sub, currentAnswers, opt.id, depth + 1, format);
                    if (subValStr) {
                        const subLabel = sub.reportText || sub.label;

                        switch (format) {
                            case 'stacked':
                                subStrings.push(`\n${'  '.repeat(depth + 1)}- ${subLabel} - ${subValStr}`);
                                break;
                            case 'bulleted':
                                subStrings.push(`\n${'  '.repeat(depth + 1)}• ${subLabel} - ${subValStr}`);
                                break;
                            case 'numbered':
                                subStrings.push(`\n${'  '.repeat(depth + 1)}${idx + 1}. ${subLabel} - ${subValStr}`);
                                break;
                            case 'semicolon':
                                subStrings.push(`${subLabel} - ${subValStr}`);
                                break;
                            case 'inline':
                            default:
                                subStrings.push(`${subLabel} - ${subValStr}`);
                                break;
                        }
                    }
                });
            }

            // Combine Option + Option Subfeatures
            let combinedOption = optLabel;
            if (subStrings.length > 0) {
                if (format === 'semicolon') {
                    combinedOption = `${optLabel}; ${subStrings.join('; ')}`;
                } else if (format === 'stacked' || format === 'bulleted' || format === 'numbered') {
                    combinedOption = `${optLabel}${subStrings.join('')}`;
                } else {
                    combinedOption = `${optLabel}, ${subStrings.join(', ')}`;
                }
            }
            return joinParts(combinedOption, directSubStrings);
        }

        // For text/number types, OR container types
        const baseValue = hasValue ? String(ans.value) : '';

        // If we have a base value, append children.
        if (baseValue) {
            return joinParts(baseValue, directSubStrings);
        }

        // If no base value (container), just return the children string
        if (directSubStrings.length > 0) {
            if (format === 'semicolon') return directSubStrings.join('; ');
            if (format === 'stacked' || format === 'bulleted' || format === 'numbered') return directSubStrings.join('');
            return directSubStrings.join(', ');
        }

        return baseValue || null;
    };

    rootFeatures.forEach(feature => {
        const result = formatValueRecursive(feature, answers);
        if (result) {
            const label = feature.reportText || feature.label;
            summaryLines.push(`**${label}**: ${result}`);
        }
    });

    return summaryLines;
};

const DynamicForm = ({
    module,
    onClose,
    onBack,
    isNormalMode,
    setIsNormalMode,
    showDraft,
    setShowDraft,
    draftPanelWidth,
    isResizingDraft,
    setIsResizingDraft,
    setShowInfo
}: {
    module: StagingModule,
    onClose: () => void,
    onBack: () => void,
    isNormalMode: boolean,
    setIsNormalMode: (val: boolean) => void,
    showDraft: boolean,
    setShowDraft: (val: boolean) => void,
    draftPanelWidth: number,
    isResizingDraft: boolean,
    setIsResizingDraft: (val: boolean) => void,
    setShowInfo: (val: 'hidden' | 'split' | 'full') => void
}) => {
    const { transcription, setTranscription, setReport, apiKeys, setSelectedStagingModuleId, stagingModules, selectedTemplate, macros } = useStore();

    // Detect if this module has children (tabs)
    const childModules = stagingModules
        .filter(m => m.parentModuleId === module.id)
        .sort((a, b) => (a.tabOrder || 0) - (b.tabOrder || 0));

    // All tabs: combine parent and children, then sort by tabOrder
    const allTabs = [
        ...[module, ...childModules].sort((a, b) => (a.tabOrder || 0) - (b.tabOrder || 0))
    ];

    const [activeTabIndex, setActiveTabIndex] = useState<number>(0);
    const activeModule = allTabs[activeTabIndex];

    // Per-tab answers: { [moduleId]: { [featureId]: { value, tags } } }
    const [tabAnswers, setTabAnswers] = useState<Record<string, Record<string, { value: any, tags: string[], parentOptionId?: string }>>>({});

    // Combined stage across all tabs
    const [combinedStage, setCombinedStage] = useState<string>('');
    const [draftText, setDraftText] = useState<string>('');

    // Draft Panel State hoisted to parent


    // Multi-Lesion State
    const [findingList, setFindingList] = useState<string[]>([]);

    // Deterministic Impression Data
    const [impressionData, setImpressionData] = useState<{
        justifications: Record<string, string[]>,
        keyFindings: string[],
        involvedFindings: string[],
        notInvolvedFindings: string[],
        tStage: string,
        nStage: string,
        mStage: string,
        otherStages: string[],
        perTabStages?: Record<string, string[]>,
        sectionedFindings?: Record<string, string[]>
    }>({ justifications: {}, keyFindings: [], involvedFindings: [], notInvolvedFindings: [], tStage: '', nStage: '', mStage: '', otherStages: [], perTabStages: {}, sectionedFindings: {} });

    // const [isNormalMode, setIsNormalMode] = useState(false); // Hoisted to StagingModal

    // Sync draft text whenever answers or findings change
    useEffect(() => {
        setDraftText(getFormattedFindings());
    }, [tabAnswers, impressionData, findingList]);

    // React to parent's Normal Mode toggle
    useEffect(() => {
        if (isNormalMode) {
            toggleNormalTemplate(true);
        }
        // Optional: If you want to clear/reset when disabled, handle else case.
        // But original logic didn't clear on disable, just stopped auto-filling.
    }, [isNormalMode]);


    const handleTabComplete = () => {
        if (activeTabIndex === allTabs.length - 1) {
            // If it's the last tab, show the draft for review
            setShowDraft(true);
            setShowInfo('hidden'); // Ensure mutual exclusivity
        } else {
            // If valid and not last, move to next tab
            proceedToNextTab();
        }
    };

    const proceedToNextTab = () => {
        if (activeTabIndex < allTabs.length - 1) {
            setActiveTabIndex(prev => prev + 1);
            // Scroll to top of new tab
            const scrollContainer = document.querySelector('.custom-scrollbar');
            if (scrollContainer) scrollContainer.scrollTop = 0;
        } else {
            // If last tab, maybe show a small success indicator or just nothing?
            // Optional: Auto-Insert or similar. For now, just a visual cue could be good.
        }
    };

    const handleAnswer = (featureId: string, value: any, tags: string[], parentOptionId?: string, moduleIdOverride?: string) => {
        const targetModuleId = moduleIdOverride || activeModule.id;

        setTabAnswers(prev => {
            const newTabAnswers = {
                ...prev,
                [targetModuleId]: {
                    ...(prev[targetModuleId] || {}),
                    [featureId]: { value, tags, parentOptionId }
                }
            };
            setTimeout(() => calculateCombinedStage(newTabAnswers), 0);
            return newTabAnswers;
        });
    };

    const toggleNormalTemplate = (enabled: boolean) => {
        // setIsNormalMode(enabled); // Managed by parent
        if (enabled) {
            const newTabAnswers = { ...tabAnswers };

            const getNormalsRecursive = (features: FeatureItem[], parentId?: string): Record<string, any> => {
                let normals: Record<string, any> = {};
                features.forEach(f => {
                    if (f.type === 'checkbox' && f.options) {
                        const normalVals = f.options.filter(o => o.isNormal).map(o => o.value);
                        if (normalVals.length > 0) {
                            normals[f.id] = {
                                value: normalVals,
                                tags: f.options.filter(o => o.isNormal && o.stageTag).map(o => o.stageTag!),
                                parentOptionId: parentId
                            };
                        }
                    } else if (f.type === 'checkbox' && f.isNormal) {
                        // Simple checkbox feature marked as normal
                        normals[f.id] = { value: true, tags: [], parentOptionId: parentId };
                    } else if ((f.type === 'radio' || f.type === 'select') && f.options) {
                        const normalOpt = f.options.find(o => o.isNormal);
                        if (normalOpt) {
                            normals[f.id] = {
                                value: normalOpt.value,
                                tags: normalOpt.stageTag ? [normalOpt.stageTag] : [],
                                parentOptionId: parentId
                            };
                            if (normalOpt.subFeatures) {
                                Object.assign(normals, getNormalsRecursive(normalOpt.subFeatures, normalOpt.id));
                            }
                        }
                    }
                    if (f.subFeatures) {
                        Object.assign(normals, getNormalsRecursive(f.subFeatures));
                    }
                });
                return normals;
            };

            allTabs.forEach(tab => {
                const tabNormals = getNormalsRecursive(tab.features);
                newTabAnswers[tab.id] = {
                    ...(newTabAnswers[tab.id] || {}),
                    ...tabNormals
                };
            });

            setTabAnswers(newTabAnswers);
            calculateCombinedStage(newTabAnswers);
        }
    };

    const calculateCombinedStage = (allAnswers: Record<string, Record<string, { value: any, tags: string[], parentOptionId?: string }>>) => {
        let tTags: { tag: string, label: string }[] = [];
        let nTags: { tag: string, label: string }[] = [];
        let mTags: { tag: string, label: string }[] = [];
        let otherTags: { tag: string, label: string }[] = [];
        let involvedFindings: string[] = [];
        let notInvolvedFindings: string[] = [];
        let keyFindings: string[] = []; // Used for Standalone findings
        let justifications: Record<string, string[]> = {};

        // Aggregation function to process findings recursively
        const processFindingsRecursively = (features: FeatureItem[], currentAnswers: Record<string, { value: any, tags: string[], parentOptionId?: string }>) => {
            features.forEach(feature => {
                const ans = currentAnswers[feature.id];

                if (ans) {

                    const hasValue = ans.value !== undefined && ans.value !== '' && !(Array.isArray(ans.value) && ans.value.length === 0);

                    // 1. Process TNM Tags & Justifications (Always process if tag exists, independent of display mode)
                    if (ans.tags && ans.tags.length > 0) {
                        ans.tags.forEach(tag => {
                            const trimmedTag = tag.trim();
                            const upperTag = trimmedTag.toUpperCase();

                            let evidenceLabel = '';
                            if (feature.options) {
                                if (Array.isArray(ans.value)) {
                                    const foundOpt = feature.options.find(o => ans.value.includes(o.value) && o.stageTag === tag);
                                    if (foundOpt) evidenceLabel = foundOpt.label;
                                } else {
                                    const foundOpt = feature.options.find(o => o.value === ans.value && o.stageTag === tag);
                                    if (foundOpt) evidenceLabel = foundOpt.label;
                                }
                            }

                            const evidenceDetail = evidenceLabel ? `${feature.label}: ${evidenceLabel}` : feature.label;

                            if (!justifications[trimmedTag]) justifications[trimmedTag] = [];
                            if (!justifications[trimmedTag].includes(evidenceDetail)) justifications[trimmedTag].push(evidenceDetail);

                            if (upperTag.startsWith('T') && trimmedTag.length < 5) tTags.push({ tag: trimmedTag, label: evidenceDetail });
                            else if (upperTag.startsWith('N') && trimmedTag.length < 5) nTags.push({ tag: trimmedTag, label: evidenceDetail });
                            else if (upperTag.startsWith('M') && trimmedTag.length < 5) mTags.push({ tag: trimmedTag, label: evidenceDetail });
                            else otherTags.push({ tag: trimmedTag, label: evidenceDetail });
                        });
                    }

                    // 2. Process Impression Display Logic (If feature has a value)
                    if (hasValue) {
                        const displayMode = feature.impressionDisplay || 'hidden';

                        if (displayMode === 'standalone') {
                            const templateText = feature.reportText || feature.label;
                            let finalFindingText = '';

                            if (feature.type === 'text' || feature.type === 'number') {
                                finalFindingText = templateText.replace('{value}', String(ans.value));
                                if (finalFindingText === templateText) finalFindingText = `${templateText}: ${ans.value}`;
                            } else if (feature.options) {
                                const selectedLabels = feature.options
                                    .filter(o => Array.isArray(ans.value) ? ans.value.includes(o.value) : ans.value === o.value)
                                    .map(o => o.reportText || o.label);

                                if (selectedLabels.length > 0) {
                                    const labelsStr = selectedLabels.join(', ');
                                    finalFindingText = templateText.replace('{value}', labelsStr);
                                    if (finalFindingText === templateText) finalFindingText = `${templateText}: ${labelsStr}`;
                                }
                            } else {
                                finalFindingText = templateText;
                            }

                            if (finalFindingText) keyFindings.push(finalFindingText);

                        } else if (displayMode === 'grouped' && feature.options) {
                            feature.options.forEach(opt => {
                                const isSelected = Array.isArray(ans.value) ? ans.value.includes(opt.value) : ans.value === opt.value;
                                if (isSelected) {
                                    const bin = opt.impressionBin || 'none';
                                    const featureText = feature.label;
                                    if (bin === 'positive') {
                                        involvedFindings.push(featureText);
                                    } else if (bin === 'negative') {
                                        notInvolvedFindings.push(featureText);
                                    }
                                }
                            });
                        }
                    }
                }

                // 3. Recurse into direct sub-features (independent of parent's answer or display mode)
                if (feature.subFeatures && feature.subFeatures.length > 0) {
                    processFindingsRecursively(feature.subFeatures, currentAnswers);
                }

                // 4. Recurse into selected option sub-features
                if (ans && feature.options) {
                    const hasValue = ans.value !== undefined && ans.value !== '' && !(Array.isArray(ans.value) && ans.value.length === 0);
                    if (hasValue) {
                        feature.options.forEach(opt => {
                            const isSelected = Array.isArray(ans.value) ? ans.value.includes(opt.value) : ans.value === opt.value;
                            if (isSelected && opt.subFeatures && opt.subFeatures.length > 0) {
                                processFindingsRecursively(opt.subFeatures, currentAnswers);
                            }
                        });
                    }
                }
            });
        };

        // Aggregate tags and findings from all tabs
        Object.entries(allAnswers).forEach(([moduleId, moduleAnswers]) => {
            const currentTab = allTabs.find(t => t.id === moduleId);
            if (!currentTab) return;
            processFindingsRecursively(currentTab.features, moduleAnswers);
        });

        // Deterministic "Highest" Logic
        const sortAndPick = (tags: { tag: string, label: string }[]) => {
            if (tags.length === 0) return '';
            const unique = Array.from(new Set(tags.map(t => t.tag))).sort().reverse();
            return unique[0];
        };

        const finalT = sortAndPick(tTags);
        const finalN = sortAndPick(nTags);
        const finalM = sortAndPick(mTags);
        const finalOthers = Array.from(new Set(otherTags.map(t => t.tag))).sort();

        // 4. Filter justifications: Only keep evidence for the highest achieved stage in each category
        const filteredJustifications: Record<string, string[]> = {};
        const highestTags = new Set([finalT, finalN, finalM, ...finalOthers].filter(Boolean));

        Object.entries(justifications).forEach(([tag, evidence]) => {
            if (highestTags.has(tag)) {
                filteredJustifications[tag] = evidence;
            }
        });

        // Per-Tab Categorization Logic
        const tabCategorizations: Record<string, string[]> = {};
        allTabs.forEach(tab => {
            const rawAnswers = allAnswers[tab.id];
            if (!rawAnswers || tab.id === 'virtual_impression') return;

            const localTags: string[] = [];
            Object.values(rawAnswers).forEach((ans: any) => {
                if (ans.tags) localTags.push(...ans.tags);
            });

            // Filter non-TNM (assuming PIRADS/Grade are what we want)
            const categorizations = localTags.filter(t => !t.startsWith('T') && !t.startsWith('N') && !t.startsWith('M'));
            if (categorizations.length === 0) return;

            const uniqueCats = Array.from(new Set(categorizations));
            const groupedHost: Record<string, string[]> = {};
            uniqueCats.forEach(t => {
                const match = t.match(/^([a-zA-Z\-\s]+)/);
                const prefix = match ? match[1].trim() : 'Other';
                if (!groupedHost[prefix]) groupedHost[prefix] = [];
                groupedHost[prefix].push(t);
            });

            const finals: string[] = [];
            Object.values(groupedHost).forEach(group => {
                finals.push(group.sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' }))[0]);
            });

            if (finals.length > 0) {
                const tabName = tab.tabName || (allTabs.length > 2 ? tab.title : 'Findings');
                tabCategorizations[tabName] = finals.sort();
            }
        });

        setImpressionData({
            justifications: filteredJustifications,
            keyFindings: Array.from(new Set(keyFindings)),
            involvedFindings: Array.from(new Set(involvedFindings)),
            notInvolvedFindings: Array.from(new Set(notInvolvedFindings)),

            tStage: finalT,
            nStage: finalN,
            mStage: finalM,
            otherStages: finalOthers,
            perTabStages: tabCategorizations
        });

        const stageParts = [finalT, finalN, finalM, ...finalOthers].filter(Boolean);
        setCombinedStage(stageParts.join(' ') || 'Not Staged');
    };

    const getFormattedFindings = () => {
        let combinedText = '';

        // Block A: Findings
        combinedText = `**${module.title} Findings**\n\n`;
        allTabs.forEach(tab => {
            if (tab.id === 'virtual_impression') return;
            const answers = tabAnswers[tab.id] || {};
            const summaryLines = formatHierarchicalAnswers(tab.features, answers);
            if (summaryLines.length > 0) {
                const head = tab.tabName || (allTabs.length > 2 ? tab.title : 'Findings');
                combinedText += `**${head}:**\n${summaryLines.join('\n')}\n\n`;
            }
        });

        // Block B: Synthesized Impression
        combinedText += `**IMPRESSION:**\n`;
        const stageParts = [];
        if (impressionData.tStage) stageParts.push(`T stage = ${impressionData.tStage}`);
        if (impressionData.nStage) stageParts.push(`N stage = ${impressionData.nStage}`);
        if (impressionData.mStage) stageParts.push(`M stage = ${impressionData.mStage}`);

        if (stageParts.length > 0) {
            combinedText += `- ${stageParts.join('; ')}\n`;
            // Justifications
            const justificationList = Object.entries(impressionData.justifications)
                .map(([tag, reasons]) => `${tag}: ${reasons.join(', ')}`)
                .join('; ');
            if (justificationList) combinedText += `- Justification: ${justificationList}\n`;
        }

        if (impressionData.perTabStages && Object.keys(impressionData.perTabStages).length > 0) {
            Object.entries(impressionData.perTabStages).forEach(([name, stages]) => {
                combinedText += `- ${name}: ${stages.join(', ')}\n`;
            });
        } else if (impressionData.otherStages.length > 0) {
            combinedText += `- Categorization: ${impressionData.otherStages.join(', ')}\n`;
        }

        // 1. Standalone Findings (one per line)
        if (impressionData.keyFindings.length > 0) {
            combinedText += `\n` + impressionData.keyFindings.map(f => `- ${f}`).join('\n') + `\n`;
        }

        // 2. Positive Grouping
        if (impressionData.involvedFindings.length > 0) {
            const posHeader = module.positiveGroupHeader || 'Involved structures:';
            combinedText += `\n**${posHeader}**\n`;
            combinedText += Array.from(new Set(impressionData.involvedFindings)).join(', ') + `.\n`;
        }

        // 3. Negative Grouping
        if (impressionData.notInvolvedFindings.length > 0) {
            const negHeader = module.negativeGroupHeader || 'Structures not involved:';
            combinedText += `\n**${negHeader}**\n`;
            combinedText += Array.from(new Set(impressionData.notInvolvedFindings)).join(', ') + `.\n`;
        }

        return stripMarkdown(combinedText);
    };


    const handleAddNewLesion = () => {
        const cleanedText = draftText || getFormattedFindings();
        setFindingList(prev => [...prev, cleanedText]);
        // Reset current lesion data
        setTabAnswers({});
        setCombinedStage('');
        setImpressionData({ justifications: {}, keyFindings: [], involvedFindings: [], notInvolvedFindings: [], tStage: '', nStage: '', mStage: '', otherStages: [] });
        setActiveTabIndex(0);
        setShowDraft(false);
    };

    const handleFinalizeAndGenerate = () => {
        const currentFindings = draftText || getFormattedFindings();
        const allFindings = [...findingList, currentFindings].join('\n\n');

        // Deterministic insertion into final report
        setReport(allFindings);
        setTranscription(allFindings); // Sync current accumulated text
        setSelectedStagingModuleId(module.id);

        onClose();
    };


    // Get current tab's answers
    const currentAnswers = tabAnswers[activeModule.id] || {};

    return (
        <div className="flex flex-col h-full bg-dark-surface overflow-hidden relative">

            {/* Main Area Split View */}
            <div className="flex-1 flex overflow-hidden relative">
                {/* Left Side: Module Content */}
                <div className="flex-1 flex flex-col min-w-0 transition-all">
                    {/* Header / Tabs Row - Sticky */}
                    <div className="bg-dark-bg border-b border-dark-border px-6 md:px-8 flex items-center justify-between shrink-0 z-10 shadow-sm min-h-[56px]">
                        <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-2">
                            {allTabs.length > 1 ? (
                                allTabs.map((tab, idx) => {
                                    const hasAnswers = tabAnswers[tab.id] && Object.keys(tabAnswers[tab.id]).length > 0;
                                    return (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTabIndex(idx)}
                                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all relative whitespace-nowrap ${activeTabIndex === idx
                                                ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20'
                                                : 'text-text-secondary hover:text-white hover:bg-dark-border/50'
                                                }`}
                                        >
                                            {tab.tabName || tab.title}
                                            {hasAnswers && activeTabIndex !== idx && (
                                                <span className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full border border-dark-surface" title="Completed"></span>
                                            )}
                                        </button>
                                    );
                                })
                            ) : (
                                <div className="flex items-center py-2 h-10">
                                    <FileText size={18} className="text-brand-primary mr-3 shrink-0" />
                                    <span className="text-sm font-bold text-white uppercase tracking-wider">{module.title}</span>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center space-x-4 shrink-0 px-4 ml-4 py-1">


                            <div className="h-6 w-px bg-dark-border mx-2"></div>

                            {/* TNM Stages */}
                            {[
                                { k: 'tStage', l: 'T' },
                                { k: 'nStage', l: 'N' },
                                { k: 'mStage', l: 'M' }
                            ].map(item => {
                                const val = (impressionData as any)[item.k];
                                if (!val) return null;
                                return (
                                    <div key={item.k} className="flex flex-col items-center justify-center bg-dark-bg/50 border border-dark-border px-3 py-0.5 rounded min-w-[32px]">
                                        <span className="text-[9px] text-text-secondary font-bold">{item.l}</span>
                                        <span className="text-sm font-bold text-white leading-none">{val}</span>
                                    </div>
                                );
                            })}

                            {/* Other Categorizations (PIRADS, Grade, etc.) */}
                            {(() => {
                                const grouped: Record<string, string[]> = {};
                                impressionData.otherStages.forEach(tag => {
                                    // Group by prefix (e.g., "Grade ", "PIRADS ")
                                    const match = tag.match(/^([a-zA-Z\-\s]+)/);
                                    const prefix = match ? match[1].trim() : 'Category';
                                    if (!grouped[prefix]) grouped[prefix] = [];
                                    grouped[prefix].push(tag);
                                });

                                return Object.entries(grouped).map(([prefix, tags]) => {
                                    // Pick highest priority (descending sort handles T4>T3, V>IV, 5>4)
                                    const highest = tags.sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' }))[0];

                                    // If just a single word (e.g. "Trauma"), don't split logic, just show it
                                    // If "Grade IV", label=Grade, val=IV
                                    let label = prefix;
                                    let val = highest;

                                    if (highest.startsWith(prefix) && highest.length > prefix.length) {
                                        val = highest.substring(prefix.length).trim();
                                    } else {
                                        label = 'CAT'; // Fallback
                                        val = highest;
                                    }

                                    return (
                                        <div key={prefix} className="flex flex-col items-center justify-center bg-brand-primary/10 border border-brand-primary/30 px-3 py-0.5 rounded min-w-[40px]">
                                            <span className="text-[9px] text-brand-primary/80 font-bold uppercase">{label}</span>
                                            <span className="text-sm font-bold text-brand-primary leading-none">{val}</span>
                                        </div>
                                    );
                                });
                            })()}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 md:p-8 pb-24 custom-scrollbar">
                        <div className="space-y-4">
                            {activeModule.features.map((feature: FeatureItem) => (
                                <FeatureRenderer
                                    key={feature.id}
                                    feature={feature}
                                    answers={currentAnswers}
                                    onAnswer={handleAnswer}
                                    macros={macros}
                                    impressionData={impressionData}
                                />
                            ))}
                        </div>


                        {/* Per-Tab Validation / Navigation Button */}
                        <div className="mt-8 flex justify-end">
                            <button
                                onClick={handleTabComplete}
                                className="px-6 py-2.5 bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary border border-brand-primary/30 rounded-lg transition-all flex items-center group"
                            >
                                <span className="font-medium mr-2">
                                    {activeTabIndex < allTabs.length - 1 ? "Next Section" : "Done"}
                                </span>
                                {activeTabIndex < allTabs.length - 1 ? (
                                    <ChevronRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
                                ) : (
                                    <Check size={18} />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Side: Draft Panel */}
                {showDraft && (
                    <div
                        className="flex flex-col border-l border-dark-border z-20 shadow-2xl bg-slate-700 relative animate-in slide-in-from-right duration-300"
                        style={{ width: draftPanelWidth, minWidth: '300px' }}
                    >
                        {/* Resizer Handle */}
                        <div
                            className="absolute left-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-brand-primary/50 transition-colors z-30"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                setIsResizingDraft(true);
                            }}
                        />

                        <div className="p-4 border-b border-dark-border flex items-center justify-between bg-dark-bg/50 sticky top-0 z-10">
                            <div className="flex items-center space-x-2">
                                <Edit3 size={18} className="text-brand-primary" />
                                <h3 className="font-bold text-white">Review Draft</h3>
                            </div>
                            <div className="flex items-center">
                                <button
                                    onClick={handleFinalizeAndGenerate}
                                    className="px-4 py-2 text-sm bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold transition-all flex items-center shadow-lg shadow-purple-500/20"
                                >
                                    <FileText size={16} className="mr-2" />
                                    Finalize draft & Generate report
                                </button>
                            </div>
                        </div>
                        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                            {findingList.length > 0 && (
                                <div className="p-6 pb-4 space-y-4 opacity-70 border-b border-dark-border/30 bg-dark-bg/10 overflow-y-auto max-h-[30%] custom-scrollbar shrink-0">
                                    <h4 className="text-xs font-bold text-text-secondary uppercase tracking-widest border-b border-dark-border pb-1">Previous Lesions</h4>
                                    {findingList.map((finding, idx) => (
                                        <div key={idx} className="p-3 bg-dark-bg/30 border border-dark-border rounded-lg text-sm text-gray-400 whitespace-pre-wrap font-mono">
                                            {finding}
                                        </div>
                                    ))}
                                </div>
                            )}
                            <textarea
                                value={draftText}
                                onChange={(e) => setDraftText(e.target.value)}
                                className="w-full flex-1 bg-transparent p-6 text-sm font-mono text-white focus:outline-none resize-none custom-scrollbar"
                                placeholder="Findings will appear here..."
                            />
                        </div>
                        <div className="p-4 border-t border-dark-border bg-dark-bg/50 flex items-center justify-between gap-4">
                            <button
                                onClick={() => setShowDraft(false)}
                                className="flex-1 py-3 bg-dark-border hover:bg-white/10 text-white rounded-xl text-sm font-bold transition-all border border-white/5 flex items-center justify-center group"
                            >
                                <Edit3 size={16} className="mr-2 group-hover:scale-110 transition-transform" />
                                Edit Current
                            </button>
                            {module.allowMultiLesion && (
                                <button
                                    onClick={handleAddNewLesion}
                                    className="flex-1 py-3 bg-brand-primary hover:bg-brand-secondary text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-brand-primary/20 flex items-center justify-center group"
                                >
                                    <Plus size={16} className="mr-2 group-hover:scale-110 transition-transform" />
                                    Add new lesion
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>






            {/* Footer */}
            <div className="border-t border-dark-border bg-dark-bg p-4 flex items-center justify-between shrink-0 z-20">
                <button
                    onClick={onBack}
                    className="px-4 py-2 text-sm text-text-secondary hover:text-white hover:bg-dark-border rounded-lg transition-colors flex items-center"
                >
                    <ChevronLeft size={16} className="mr-1" />
                    Back
                </button>
                <div className="flex items-center space-x-3">
                    <button
                        onClick={() => {
                            if (!showDraft) setShowInfo('hidden'); // Close info if opening draft
                            setShowDraft(!showDraft);
                        }}
                        className={`px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center ${showDraft
                            ? 'bg-brand-primary/20 text-brand-primary border border-brand-primary/30'
                            : 'text-text-secondary hover:text-white hover:bg-dark-border'
                            }`}
                    >
                        <Edit3 size={16} className="mr-2" />
                        {showDraft ? 'Hide Draft' : 'View Draft'}
                    </button>

                    <div className="w-px h-4 bg-dark-border mx-2"></div>

                    <button
                        onClick={() => {
                            setTabAnswers({});
                            setImpressionData({ justifications: {}, keyFindings: [], involvedFindings: [], notInvolvedFindings: [], tStage: '', nStage: '', mStage: '', otherStages: [] });
                            setCombinedStage('');
                            setIsNormalMode(false);
                        }}
                        className="px-4 py-2 text-sm text-text-secondary hover:text-white hover:bg-dark-border rounded-lg transition-colors flex items-center"
                    >
                        <RotateCcw size={16} className="mr-2" />
                        Reset All
                    </button>
                </div>
            </div>
        </div>
    );
}
export default function StagingModal({ onClose }: StagingModalProps) {
    const { stagingModules, calculatorModules, transcription, setTranscription, setReport, report, macros, addCalculatorModule, deduplicateCalculators, setSelectedStagingModuleId, fetchStagingModules, fetchCalculatorModules } = useStore();
    const [step, setStep] = useState<'select' | 'stage' | 'recist' | 'calculator'>('select');
    const [selectedModule, setSelectedModule] = useState<StagingModule | null>(null);
    const [isNormalMode, setIsNormalMode] = useState(false);

    // Migration / Usage Check
    useEffect(() => {
        // 1. Clean up potential duplicates
        deduplicateCalculators();

        // Ensure fresh data on open
        if (fetchCalculatorModules) fetchCalculatorModules();
        if (fetchStagingModules) fetchStagingModules();
    }, []); // Run ONCE on mount
    const [selectedCalculator, setSelectedCalculator] = useState<CalculatorModule | null>(null);
    const [selections, setSelections] = useState<Record<string, any>>({});
    const [showInfo, setShowInfo] = useState<'hidden' | 'split' | 'full'>('hidden');
    const [generatedReport, setGeneratedReport] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedMainCategory, setSelectedMainCategory] = useState<string>('Oncology'); // Default

    // Hoisted Draft Panel State
    const [showDraft, setShowDraft] = useState(false);
    const [draftPanelWidth, setDraftPanelWidth] = useState(typeof window !== 'undefined' ? window.innerWidth * 0.4 : 500);
    const [isResizingDraft, setIsResizingDraft] = useState(false);

    // Initialize width on mount
    useEffect(() => {
        if (typeof window !== 'undefined') {
            setDraftPanelWidth(window.innerWidth * 0.4);
        }
    }, []);

    // Draft Panel Resize Logic (Hoisted)
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isResizingDraft) return;
            const newWidth = window.innerWidth - e.clientX;
            // Clamp width: min 300px, max 80vw
            if (newWidth >= 300 && newWidth <= window.innerWidth * 0.8) {
                setDraftPanelWidth(newWidth);
            }
        };

        const handleMouseUp = () => {
            setIsResizingDraft(false);
            document.body.style.cursor = 'default';
        };

        if (isResizingDraft) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'col-resize';
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'default';
        };
    }, [isResizingDraft]);

    // 1. Get all unique Main Categories
    const mainCategories = Array.from(new Set([
        ...stagingModules.filter(m => !m.parentModuleId && m.mainCategory).map(m => m.mainCategory!),
        ...calculatorModules.filter(c => c.mainCategory).map(c => c.mainCategory!),
        'Oncology', 'MSK', 'Cardiac', 'GIT', 'General'
    ]));

    // 2. Filter modules based on Main Category and Search Query
    const filteredModules = stagingModules
        .filter(m => !m.parentModuleId)
        .filter(m => {
            const matchesCategory = (m.mainCategory || 'General') === selectedMainCategory || (selectedMainCategory === 'Oncology' && !m.mainCategory);
            const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });

    // 3. Filter calculators based on Main Category and Search Query
    const filteredCalculators = calculatorModules.filter(c => {
        const matchesCategory = (c.mainCategory || 'General') === selectedMainCategory || (selectedMainCategory === 'General' && !c.mainCategory);
        const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    // 4. Group filtered items by Subcategory
    const groupedItemsBySub = new Map<string, { modules: StagingModule[], calculators: any[] }>();

    filteredModules.forEach(module => {
        const sub = module.subCategory || 'General';
        if (!groupedItemsBySub.has(sub)) groupedItemsBySub.set(sub, { modules: [], calculators: [] });
        groupedItemsBySub.get(sub)!.modules.push(module);
    });

    filteredCalculators.forEach(calc => {
        const sub = calc.subCategory || 'Calculators';
        if (!groupedItemsBySub.has(sub)) groupedItemsBySub.set(sub, { modules: [], calculators: [] });
        groupedItemsBySub.get(sub)!.calculators.push(calc);
    });

    const subCategories = Array.from(groupedItemsBySub.keys()).sort((a, b) => {
        const groupA = groupedItemsBySub.get(a)!;
        const groupB = groupedItemsBySub.get(b)!;
        // Find minimum subGroupOrder in each subcategory
        const minA = Math.min(...[...groupA.modules, ...groupA.calculators].map(i => i.subGroupOrder || 999));
        const minB = Math.min(...[...groupB.modules, ...groupB.calculators].map(i => i.subGroupOrder || 999));
        if (minA !== minB) return minA - minB;
        return a.localeCompare(b);
    });

    const handleModuleSelect = (module: StagingModule) => {
        setSelectedModule(module);
        setSelections({});
        setStep('stage');
        setShowInfo('hidden');
        setShowDraft(true);
        setIsNormalMode(false);
    };

    const expandInfo = () => {
        setShowInfo(prev => prev === 'full' ? 'split' : 'full');
    };

    // Info Panel Resize Logic
    const [infoPanelWidth, setInfoPanelWidth] = useState(typeof window !== 'undefined' ? window.innerWidth * 0.5 : 800); // Default to 50% width
    const [isResizingInfo, setIsResizingInfo] = useState(false);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isResizingInfo) return;
            // Calculate width from the right side of the screen
            const newWidth = window.innerWidth - e.clientX;
            // Clamp width: min 350px, max 80vw
            if (newWidth >= 350 && newWidth <= window.innerWidth * 0.8) {
                setInfoPanelWidth(newWidth);
            }
        };

        const handleMouseUp = () => {
            setIsResizingInfo(false);
            document.body.style.cursor = 'default';
        };

        if (isResizingInfo) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'col-resize';
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'default';
        };
    }, [isResizingInfo]);

    // Ensure styles for markdown content
    useEffect(() => {
        if (showInfo !== 'hidden') {
            // checking if info is shown
        }
    }, [showInfo]);

    const currentModule = step === 'stage' ? selectedModule : selectedCalculator;
    const hasInfo = (currentModule?.informationContent || (currentModule?.structuredInfo && currentModule.structuredInfo.length > 0));

    return (
        <div className="fixed inset-0 z-50 bg-dark-bg animate-in fade-in duration-200 flex flex-col">
            {/* FULL SCREEN MODAL */}
            <div className="flex-1 flex flex-col relative overflow-hidden bg-dark-surface w-full h-full">
                {/* Header */}
                <div className="p-4 border-b border-dark-border flex items-center justify-between shrink-0 bg-dark-bg z-10 shadow-sm transition-all duration-300">
                    <div className="flex items-center space-x-6">
                        <div className="flex items-center">
                            <Activity className="mr-3 text-brand-primary" size={24} />
                            <div>
                                <h2 className="text-xl font-bold text-white leading-tight">
                                    {selectedModule ? selectedModule.title :
                                        selectedCalculator ? selectedCalculator.title :
                                            step === 'recist' ? 'RECIST 1.1 Calculator' :
                                                'Structured Reporting'}
                                </h2>
                                {!selectedModule && !selectedCalculator && step !== 'recist' && (
                                    <p className="text-[10px] text-text-secondary uppercase tracking-widest font-bold">Standardized Protocols & Tools</p>
                                )}
                            </div>
                        </div>

                        {/* Main Category Tabs in Header */}
                        {step === 'select' && (
                            <div className="hidden lg:flex items-center ml-8 bg-dark-bg/50 p-1 rounded-xl border border-dark-border/50">
                                {mainCategories.map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => setSelectedMainCategory(cat)}
                                        className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${selectedMainCategory === cat
                                            ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20 scale-105'
                                            : 'text-text-secondary hover:text-white hover:bg-dark-border/50'}`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center space-x-3">
                        {/* Normal Template Toggle (Inject here for global access) */}
                        {step === 'stage' && selectedModule && (
                            (() => {
                                // Efficiently check if any tab has normal template enabled
                                const hasNormal = selectedModule.enableNormalTemplate || stagingModules.some(m => m.parentModuleId === selectedModule.id && m.enableNormalTemplate);

                                if (hasNormal) {
                                    return (
                                        <div
                                            onClick={() => setIsNormalMode(!isNormalMode)}
                                            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border transition-all cursor-pointer group select-none ${isNormalMode ? 'bg-green-500/20 border-green-500/50 shadow-lg shadow-green-500/10' : 'bg-dark-bg border-dark-border hover:border-green-500/30'}`}
                                        >
                                            <div className={`relative w-8 h-4 rounded-full transition-colors ${isNormalMode ? 'bg-green-500' : 'bg-gray-600'}`}>
                                                <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all shadow-sm ${isNormalMode ? 'left-[18px]' : 'left-0.5'}`} />
                                            </div>
                                            <span className={`text-[10px] font-bold uppercase tracking-wider transition-colors ${isNormalMode ? 'text-green-400' : 'text-text-secondary group-hover:text-green-500/70'}`}>
                                                Normal
                                            </span>
                                        </div>
                                    );
                                }
                                return null;
                            })()
                        )}
                        {hasInfo && (
                            <button
                                onClick={() => {
                                    if (showInfo === 'hidden') setShowDraft(false); // Close draft if opening info
                                    setShowInfo(prev => prev === 'hidden' ? 'split' : 'hidden');
                                }}
                                className={`p-2 rounded-lg transition-all border ${showInfo !== 'hidden' ? 'bg-brand-primary border-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'text-text-secondary border-dark-border hover:text-white hover:bg-dark-border'}`}
                                title="Reference Guide"
                            >
                                <Info size={20} />
                            </button>
                        )}
                        <button onClick={onClose} className="p-2 hover:bg-red-500/10 hover:text-red-400 rounded-lg border border-transparent transition-all">
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-hidden relative flex">
                    {/* Main Module View */}
                    <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${showInfo === 'full' ? 'hidden' : 'flex'}`}>
                        {step === 'select' ? (
                            <div className="flex-1 overflow-hidden flex flex-col bg-dark-bg">
                                {/* Search Bar Sub-Header */}
                                <div className="p-4 border-b border-dark-border bg-dark-surface/30">
                                    <div className="w-full flex items-center gap-4">
                                        {/* Mobile Category Select */}
                                        <select
                                            value={selectedMainCategory}
                                            onChange={(e) => setSelectedMainCategory(e.target.value)}
                                            className="lg:hidden bg-dark-surface border border-dark-border rounded-xl px-4 py-2 text-sm text-white focus:ring-1 focus:ring-brand-primary focus:outline-none"
                                        >
                                            {mainCategories.map(cat => (
                                                <option key={cat} value={cat}>{cat}</option>
                                            ))}
                                        </select>

                                        <div className="relative group flex-1">
                                            <input
                                                type="text"
                                                placeholder={`Search inside ${selectedMainCategory}...`}
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                className="w-full bg-dark-surface border border-dark-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:ring-1 focus:ring-brand-primary focus:border-brand-primary focus:outline-none transition-all placeholder:text-text-secondary/40 shadow-inner shadow-black/20"
                                            />
                                            <Activity size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary/50 group-focus-within:text-brand-primary transition-colors" />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                                    <div className="w-full space-y-12">
                                        {subCategories.length > 0 ? (
                                            <div className="space-y-12">
                                                {subCategories.map(subCategory => (
                                                    <div key={subCategory} className="animate-in fade-in slide-in-from-top-4 duration-500">
                                                        <div className="flex items-center mb-6">
                                                            <div className="h-4 w-1 bg-brand-primary rounded-full mr-3 shadow-[0_0_8px_rgba(37,99,235,0.4)]"></div>
                                                            <h5 className="text-xs font-bold text-white uppercase tracking-[0.2em]">
                                                                {subCategory}
                                                            </h5>
                                                        </div>

                                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                                                            {/* Render Modules */}
                                                            {groupedItemsBySub.get(subCategory)!.modules
                                                                .sort((a, b) => (a.moduleOrder || 0) - (b.moduleOrder || 0))
                                                                .map(module => (
                                                                    <button
                                                                        key={module.id}
                                                                        onClick={() => handleModuleSelect(module)}
                                                                        className="group p-3 rounded-xl border border-dark-border bg-dark-surface hover:border-brand-primary/40 hover:bg-brand-primary/5 transition-all text-left relative overflow-hidden shadow-md flex items-center space-x-3"
                                                                    >
                                                                        <div className="w-8 h-8 bg-brand-primary/10 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                                                            <FileText size={16} className="text-brand-primary" />
                                                                        </div>
                                                                        <div className="flex flex-col min-w-0">
                                                                            <span className="font-bold text-xs text-white group-hover:text-brand-primary transition-colors truncate">
                                                                                {module.title}
                                                                            </span>
                                                                        </div>
                                                                        <div className="absolute top-1/2 -translate-y-1/2 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                            <ChevronRight size={14} className="text-brand-primary" />
                                                                        </div>
                                                                    </button>
                                                                ))}

                                                            {/* Render Calculators */}
                                                            {groupedItemsBySub.get(subCategory)!.calculators
                                                                .sort((a, b) => (a.moduleOrder || 0) - (b.moduleOrder || 0))
                                                                .map(calc => (
                                                                    <button
                                                                        key={calc.id}
                                                                        onClick={() => {
                                                                            if (calc.id === 'recist') {
                                                                                setStep('recist');
                                                                            } else {
                                                                                setSelectedCalculator(calc);
                                                                                setStep('calculator');
                                                                            }
                                                                        }}
                                                                        className="group p-3 rounded-xl border border-dark-border bg-dark-surface hover:border-indigo-500/40 hover:bg-indigo-500/5 transition-all text-left relative overflow-hidden shadow-md flex items-center space-x-3"
                                                                    >
                                                                        <div className={`w-8 h-8 ${calc.id === 'recist' ? 'bg-red-500/10' : 'bg-indigo-500/10'} rounded-lg flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                                                                            <Calculator size={16} className={calc.id === 'recist' ? 'text-red-400' : 'text-indigo-400'} />
                                                                        </div>
                                                                        <div className="flex flex-col min-w-0">
                                                                            <span className="font-bold text-xs text-white group-hover:text-indigo-400 transition-colors truncate">
                                                                                {calc.title}
                                                                            </span>
                                                                        </div>
                                                                        <div className="absolute top-1/2 -translate-y-1/2 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                            <ChevronRight size={14} className="text-brand-primary" />
                                                                        </div>
                                                                    </button>
                                                                ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="py-24 flex flex-col items-center justify-center border-2 border-dashed border-dark-border rounded-3xl bg-dark-surface/20">
                                                <div className="w-16 h-16 bg-dark-border/50 rounded-full flex items-center justify-center mb-6">
                                                    <FileText size={32} className="text-text-secondary/40" />
                                                </div>
                                                <h3 className="text-lg font-medium text-white mb-2">No results found</h3>
                                                <p className="text-text-secondary text-sm mb-6">No protocols match your search criteria in {selectedMainCategory}.</p>
                                                <button
                                                    onClick={() => { setSearchQuery(''); }}
                                                    className="px-6 py-2 bg-dark-border hover:bg-dark-surface rounded-full text-xs font-bold transition-all border border-white/5"
                                                >
                                                    Clear search
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : step === 'recist' ? (
                            <div className="flex-1 overflow-hidden flex flex-col relative bg-dark-bg items-center justify-center p-6">
                                <div className="w-full h-full flex flex-col bg-dark-surface rounded-xl border border-dark-border shadow-2xl overflow-hidden">
                                    <RecistCalculator
                                        onBack={() => {
                                            setStep('select');
                                        }}
                                    />
                                </div>
                            </div>
                        ) : step === 'calculator' && selectedCalculator ? (
                            <div className="flex-1 overflow-hidden flex flex-col relative bg-dark-bg items-center justify-center p-6">
                                <div className="w-full h-full flex flex-col bg-dark-surface rounded-xl border border-dark-border shadow-2xl overflow-hidden">
                                    <div className="flex-1 overflow-y-auto p-4 md:p-8 flex items-start justify-center">
                                        <div className="w-full max-w-3xl">
                                            <CalculatorRunner
                                                module={selectedCalculator}
                                                onBack={() => {
                                                    setStep('select');
                                                    setSelectedCalculator(null);
                                                }}
                                                onInsert={(text) => {
                                                    setTranscription(transcription ? transcription + '\n\n' + text : text);
                                                    onClose();
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 overflow-hidden flex flex-col relative bg-dark-bg">
                                {selectedModule && (
                                    <DynamicForm
                                        module={selectedModule}
                                        onClose={onClose}
                                        onBack={() => {
                                            setStep('select');
                                            setSelectedModule(null);
                                            setShowInfo('hidden');
                                        }}
                                        isNormalMode={isNormalMode}
                                        setIsNormalMode={setIsNormalMode}
                                        showDraft={showDraft}
                                        setShowDraft={setShowDraft}
                                        draftPanelWidth={draftPanelWidth}
                                        isResizingDraft={isResizingDraft}
                                        setIsResizingDraft={setIsResizingDraft}
                                        setShowInfo={setShowInfo}
                                    />
                                )}
                            </div>
                        )}
                    </div>

                    {/* Info Panel Split View */}
                    {showInfo !== 'hidden' && hasInfo && (
                        <div
                            className={`border-l border-slate-200 flex flex-col transition-all duration-75 relative shadow-xl z-20 ${showInfo === 'full' ? 'w-full absolute inset-0 bg-slate-50' : 'bg-slate-50'}`}
                            style={showInfo === 'split' ? { width: infoPanelWidth, minWidth: '350px' } : {}}
                        >
                            {/* Resize Handle (only in split mode) */}
                            {showInfo === 'split' && (
                                <div
                                    className="absolute left-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-brand-primary/50 transition-colors z-30"
                                    onMouseDown={(e) => {
                                        e.preventDefault(); // Prevent text selection
                                        setIsResizingInfo(true);
                                    }}
                                />
                            )}

                            {/* Header */}
                            <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800 shrink-0">
                                <h3 className="font-bold text-slate-100 flex items-center text-base">
                                    <div className="p-1.5 bg-brand-primary/20 rounded mr-2">
                                        <Info size={16} className="text-brand-primary" />
                                    </div>
                                    Reference Guide
                                </h3>
                                <div className="flex space-x-1">
                                    <button
                                        onClick={expandInfo}
                                        className="p-1.5 hover:bg-slate-700 rounded-md text-slate-300 hover:text-slate-100 transition-colors border border-transparent hover:border-slate-600"
                                        title={showInfo === 'full' ? "Collapse" : "Expand"}
                                    >
                                        {showInfo === 'full' ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                                    </button>
                                    <button
                                        onClick={() => setShowInfo('hidden')}
                                        className="p-1.5 hover:bg-red-900/30 hover:text-red-400 rounded-md text-slate-400 transition-colors border border-transparent hover:border-red-800/50"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 overflow-hidden flex flex-col bg-slate-50">
                                <ModuleInfoDisplay
                                    sections={currentModule?.structuredInfo || []}
                                    legacyContent={currentModule?.informationContent}
                                />
                            </div>
                        </div>
                    )}
                </div>

            </div>

            {/* Generated Report Overlay */}
            {generatedReport && (
                <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="bg-dark-surface w-full max-w-2xl rounded-xl border border-dark-border shadow-2xl flex flex-col max-h-[80vh]">
                        <div className="p-4 border-b border-dark-border flex justify-between items-center">
                            <h3 className="font-bold text-white">Generative Report</h3>
                            <button onClick={() => setGeneratedReport('')} className="p-1 hover:bg-dark-bg rounded"><X size={20} /></button>
                        </div>
                        <div className="p-6 overflow-y-auto flex-1">
                            <div className="prose prose-invert max-w-none">
                                <p className="whitespace-pre-wrap text-gray-300">{generatedReport}</p>
                            </div>
                        </div>
                        <div className="p-4 border-t border-dark-border flex justify-end space-x-3">
                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(generatedReport);
                                }}
                                className="px-4 py-2 bg-dark-bg border border-dark-border rounded hover:bg-dark-border transition-colors text-white"
                            >
                                Copy to Clipboard
                            </button>
                            <button
                                onClick={() => {
                                    useStore.getState().setReport(generatedReport); // Set to main editor
                                    onClose(); // Close modal to go back to editor
                                }}
                                className="px-4 py-2 bg-brand-primary hover:bg-blue-600 text-white rounded transition-colors"
                            >
                                Use in Editor
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

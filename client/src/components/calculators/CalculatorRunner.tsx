import React, { useState, useEffect } from 'react';
import { CalculatorModule, CalculatorInput } from '@/store/useStore';
import { SizeModal } from './SizeModal';
import { Info, Calculator as CalculatorIcon, RefreshCw, ArrowLeft, FileText } from 'lucide-react';

interface CalculatorRunnerProps {
    module: CalculatorModule;
    onBack?: () => void;
    onInsert?: (text: string) => void;
}

export function CalculatorRunner({ module, onBack, onInsert }: CalculatorRunnerProps) {
    const [values, setValues] = useState<Record<string, any>>({});
    const [result, setResult] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Size Modal State
    const [isSizeModalOpen, setIsSizeModalOpen] = useState(false);
    const [sizeModalMode, setSizeModalMode] = useState<'BASELINE' | 'NADIR'>('BASELINE');

    // Helper to get unique key for an option (ID or Label)
    const getOptionKey = (opt: any) => opt.id || opt.label;

    // Helper to flatten inputs for searching
    const getAllInputs = (inputs: CalculatorInput[]): CalculatorInput[] => {
        let all: CalculatorInput[] = [];
        inputs.forEach(input => {
            all.push(input);
            if (input.options) {
                input.options.forEach(opt => {
                    if (opt.subInputs) {
                        all = [...all, ...getAllInputs(opt.subInputs)];
                    }
                });
            }
        });
        return all;
    };

    const handleInputChange = (id: string, value: any) => {
        setValues(prev => {
            const next = { ...prev, [id]: value };

            // Check if this input triggers the size modal
            // Need to look up option label if value is a Key
            const inputConfig = getAllInputs(module.inputs).find(i => i.id === id);

            if (inputConfig?.triggersSizeModal) {
                // Resolve value to label for checking 'nadir'/'baseline'
                let checkValue = String(value).toLowerCase();
                if (inputConfig.options) {
                    const selectedOpt = inputConfig.options.find(o => getOptionKey(o) === value);
                    if (selectedOpt) {
                        checkValue = selectedOpt.label.toLowerCase();
                    }
                }

                // Determine mode based on label
                if (checkValue.includes('nadir')) {
                    setSizeModalMode('NADIR');
                    setIsSizeModalOpen(true);
                } else if (checkValue.includes('baseline')) {
                    setSizeModalMode('BASELINE');
                    setIsSizeModalOpen(true);
                }
            }
            return next;
        });
    };

    const handleApplySizeMeasures = (sumComparison: number, sumCurrent: number) => {
        setValues(prev => ({
            ...prev,
            sum_comparison: sumComparison,
            sum_current: sumCurrent
        }));
    };

    const calculate = () => {
        setError(null);
        try {
            // Resolve Values from Keys
            const allInputs = getAllInputs(module.inputs);
            const calcValues: Record<string, number> = {};

            Object.keys(values).forEach(key => {
                const val = values[key];
                // Check if this key corresponds to an input with options
                const input = allInputs.find(i => i.id === key);

                if (input && input.options) {
                    // It's an option selection (val is key)
                    const opt = input.options.find(o => getOptionKey(o) === val);
                    calcValues[key] = opt ? (parseFloat(opt.value) || 0) : 0;
                } else {
                    // It's a direct numeric input
                    calcValues[key] = parseFloat(val) || 0;
                }
            });

            // Safe evaluation using Function
            const keys = Object.keys(calcValues);
            const vals = Object.values(calcValues);

            // Using Function constructor with 'return ' + formula
            const func = new Function(...keys, `return ${module.formula}`);
            const res = func(...vals);

            if (isNaN(res) || !isFinite(res)) {
                // If inputs are missing, formula might return NaN
                if (keys.length === 0) throw new Error("No inputs provided");
                // Don't throw immediately if partial calculation, just let it be (or result NaN)
            }
            // Filter NaN result
            if (isNaN(res)) throw new Error("Invalid Input");

            setResult(res);
        } catch (err: any) {
            setError("Calculation Error: " + err.message);
        }
    };

    const reset = () => {
        setValues({});
        setResult(null);
        setError(null);
    };

    const renderInput = (input: CalculatorInput) => {
        return (
            <div key={input.id} className="space-y-2 mb-4">
                <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold text-gray-200 uppercase tracking-wider">{input.label}</label>
                    {input.helperText && (
                        <div className="group relative">
                            <Info size={14} className="text-text-secondary cursor-help" />
                            <div className="absolute right-0 bottom-full mb-2 w-48 bg-black border border-dark-border text-xs p-2 rounded shadow-xl hidden group-hover:block z-10">
                                {input.helperText}
                            </div>
                        </div>
                    )}
                </div>

                {input.type === 'TEXT_NUMBER' && (
                    <input
                        type="number"
                        value={values[input.id] || ''}
                        onChange={(e) => handleInputChange(input.id, e.target.value)}
                        className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:border-brand-primary focus:outline-none"
                        placeholder={input.placeholder || ''}
                    />
                )}

                {(input.type === 'RADIO' || input.type === 'DROPDOWN') && (
                    <div className="space-y-2">
                        {/* Use Grid for Radio Options */}
                        <div className="grid grid-cols-1 gap-2">
                            {input.options?.map(opt => {
                                const key = getOptionKey(opt);
                                const isSelected = values[input.id] === key;
                                return (
                                    <div key={key}>
                                        <label
                                            className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${isSelected
                                                ? 'bg-brand-primary/20 border-brand-primary shadow-[0_0_10px_rgba(59,130,246,0.1)]'
                                                : 'bg-dark-bg/50 border-dark-border hover:border-brand-primary/50 text-text-secondary'
                                                }`}
                                        >
                                            <div className="flex items-center space-x-3">
                                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-brand-primary' : 'border-gray-500'}`}>
                                                    {isSelected && <div className="w-2 h-2 rounded-full bg-brand-primary" />}
                                                </div>
                                                <input
                                                    type="radio"
                                                    name={`${module.id}_${input.id}`}
                                                    value={key}
                                                    checked={isSelected}
                                                    onChange={(e) => handleInputChange(input.id, e.target.value)}
                                                    className="hidden" // Hide native radio
                                                />
                                                <span className={`text-sm font-medium ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                                                    {opt.label}
                                                </span>
                                            </div>
                                            {/* Display Score if numeric-like */}
                                            {opt.value && !isNaN(parseFloat(opt.value)) && (
                                                <span className={`text-xs font-mono px-2 py-0.5 rounded ${isSelected ? 'bg-brand-primary text-white' : 'bg-dark-surface text-text-secondary'}`}>
                                                    {opt.value} pts
                                                </span>
                                            )}
                                        </label>

                                        {/* Recursive Sub-inputs */}
                                        {isSelected && opt.subInputs && (
                                            <div className="ml-4 mt-2 px-3 py-2 border-l-2 border-brand-primary/30 animate-in fade-in slide-in-from-left-2">
                                                {opt.subInputs.map(sub => renderInput(sub))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {input.type === 'CHECKBOX' && (
                    <div className="grid grid-cols-1 gap-2">
                        {input.options?.map(opt => {
                            const key = getOptionKey(opt);
                            const isChecked = values[input.id] === key;
                            return (
                                <label key={key} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${isChecked
                                    ? 'bg-brand-primary/20 border-brand-primary'
                                    : 'bg-dark-bg/50 border-dark-border hover:border-brand-primary/50 text-text-secondary'
                                    }`}>
                                    <div className="flex items-center space-x-3">
                                        <div className={`w-4 h-4 rounded border flex items-center justify-center ${isChecked ? 'bg-brand-primary border-brand-primary' : 'border-gray-500'}`}>
                                            {isChecked && <div className="w-2 h-2 bg-white" />} // Checkmark placeholder
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={(e) => handleInputChange(input.id, e.target.checked ? key : '')}
                                            className="hidden"
                                        />
                                        <span className={`text-sm font-medium ${isChecked ? 'text-white' : 'text-gray-300'}`}>{opt.label}</span>
                                    </div>
                                </label>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    // Helper to find label for value (Key)
    const getOptionLabel = (input: CalculatorInput, val: any) => {
        if (!input.options) return val;
        // val is Key
        const opt = input.options.find(o => getOptionKey(o) === val);
        return opt ? opt.label : val;
    };

    const handleInsert = () => {
        if (result === null) return;

        // Generate Summary
        const lines: string[] = [`**${module.title}**`];

        // Add Inputs
        module.inputs.forEach(input => {
            const val = values[input.id];
            if (val !== undefined && val !== '') {
                // val is Key
                const label = getOptionLabel(input, val);

                // Find associated score/value for report
                const opt = input.options?.find(o => getOptionKey(o) === val);
                const scoreDisplay = (opt && !isNaN(parseFloat(opt.value))) ? ` (${opt.value})` : '';

                lines.push(`- ${input.label}: ${label}${scoreDisplay}`);
            }
        });

        // Add Result
        lines.push(`\n**Score**: ${result.toFixed(2)}`);

        // Add Complexity
        if (module.scoreRanges) {
            const interpretation = module.scoreRanges.find(range =>
                result >= range.min && result <= range.max
            );
            if (interpretation) {
                lines.push(`**Complexity**: ${interpretation.label}`);
            }
        }

        if (onInsert) {
            onInsert(lines.join('\n'));
        }
    };

    return (
        <div className="bg-dark-surface border border-dark-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center mb-6">
                {onBack && (
                    <button onClick={onBack} className="mr-3 p-1 hover:bg-dark-border rounded text-text-secondary hover:text-white transition-colors">
                        <ArrowLeft size={20} />
                    </button>
                )}
                <h2 className="text-xl font-bold text-white flex items-center">
                    <CalculatorIcon className="mr-2 text-brand-primary" size={24} />
                    {module.title}
                </h2>
            </div>

            <div className="space-y-6">
                {module.inputs.map(input => renderInput(input))}

                {/* Display Special Sums if they exist */}
                {(values.sum_comparison !== undefined) && (
                    <div className="grid grid-cols-2 gap-4 bg-dark-bg/30 p-4 rounded-lg border border-dark-border border-dashed">
                        <div>
                            <span className="text-xs text-text-secondary block">Sum Comparison</span>
                            <span className="text-lg font-mono text-white">{values.sum_comparison?.toFixed(1) || 0}</span>
                        </div>
                        <div>
                            <span className="text-xs text-text-secondary block">Sum Current</span>
                            <span className="text-lg font-mono text-white">{values.sum_current?.toFixed(1) || 0}</span>
                        </div>
                        <button
                            onClick={() => setIsSizeModalOpen(true)}
                            className="col-span-2 text-xs text-brand-primary hover:underline text-left mt-1"
                        >
                            Edit Measures
                        </button>
                    </div>
                )}

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                {result !== null && (
                    <div className="space-y-4">
                        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center justify-between">
                            <span className="text-green-400 font-medium">Result</span>
                            <span className="text-2xl font-bold text-white">{result.toFixed(2)}</span>
                        </div>

                        {/* Score Interpretation */}
                        {module.scoreRanges && module.scoreRanges.length > 0 && (() => {
                            const interpretation = module.scoreRanges.find(range =>
                                result >= range.min && result <= range.max
                            );

                            if (interpretation) {
                                // Dynamic color class mapping
                                const colorClass =
                                    interpretation.color === 'red' ? 'text-red-400 border-red-500/20 bg-red-500/10' :
                                        interpretation.color === 'yellow' ? 'text-yellow-400 border-yellow-500/20 bg-yellow-500/10' :
                                            interpretation.color === 'green' ? 'text-green-400 border-green-500/20 bg-green-500/10' :
                                                'text-blue-400 border-blue-500/20 bg-blue-500/10'; // default

                                return (
                                    <div className={`p-4 rounded-lg border flex items-center justify-between ${colorClass}`}>
                                        <span className="font-medium opacity-80">Complexity Class</span>
                                        <span className="text-xl font-bold uppercase tracking-wider">{interpretation.label}</span>
                                    </div>
                                );
                            }
                            return null;
                        })()}
                    </div>
                )}

                <div className="flex space-x-3 pt-4 border-t border-dark-border">
                    <button
                        onClick={calculate}
                        className="flex-1 py-2.5 bg-brand-primary hover:bg-blue-600 text-white rounded-lg font-bold shadow-lg shadow-brand-primary/20 transition-all"
                    >
                        Calculate
                    </button>
                    {onInsert && result !== null && (
                        <button
                            onClick={handleInsert}
                            className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold shadow-lg shadow-green-600/20 transition-all flex items-center"
                            title="Insert to Report"
                        >
                            <FileText size={20} className="mr-2" />
                            Insert
                        </button>
                    )}
                    <button
                        onClick={reset}
                        className="px-4 py-2.5 bg-dark-bg hover:bg-dark-border border border-dark-border text-text-secondary hover:text-white rounded-lg transition-colors"
                        title="Reset"
                    >
                        <RefreshCw size={20} />
                    </button>
                </div>
            </div>

            <SizeModal
                isOpen={isSizeModalOpen}
                onClose={() => setIsSizeModalOpen(false)}
                comparisonMode={sizeModalMode}
                onSave={handleApplySizeMeasures}
            />
        </div>
    );
}

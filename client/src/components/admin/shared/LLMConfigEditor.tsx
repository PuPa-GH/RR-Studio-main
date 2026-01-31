'use client';

import React from 'react';
import { Trash2, Plus } from 'lucide-react';

export default function LLMConfigEditor({ config, onChange }: { config: any, onChange: (c: any) => void }) {
    const defaultConfig = {
        systemInstruction: '',
        outputContract: '',
        rules: [],
        styleGuide: '',
        fewShotExamples: []
    };

    const effectiveConfig = config || defaultConfig;

    const handleRuleChange = (idx: number, val: string) => {
        const newRules = [...(effectiveConfig.rules || [])];
        newRules[idx] = val;
        onChange({ ...effectiveConfig, rules: newRules });
    };

    const addRule = () => {
        onChange({ ...effectiveConfig, rules: [...(effectiveConfig.rules || []), ''] });
    };

    const removeRule = (idx: number) => {
        const newRules = effectiveConfig.rules.filter((_: any, i: number) => i !== idx);
        onChange({ ...effectiveConfig, rules: newRules });
    };

    const addExample = () => {
        onChange({ ...effectiveConfig, fewShotExamples: [...(effectiveConfig.fewShotExamples || []), { input: '', output: '' }] });
    };

    const removeExample = (idx: number) => {
        const newExamples = effectiveConfig.fewShotExamples.filter((_: any, i: number) => i !== idx);
        onChange({ ...effectiveConfig, fewShotExamples: newExamples });
    };

    const updateExample = (idx: number, field: 'input' | 'output', val: string) => {
        const newExamples = [...(effectiveConfig.fewShotExamples || [])];
        newExamples[idx] = { ...newExamples[idx], [field]: val };
        onChange({ ...effectiveConfig, fewShotExamples: newExamples });
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-2">System Instruction (Role & Scope)</label>
                    <textarea
                        value={effectiveConfig.systemInstruction || ''}
                        onChange={(e) => onChange({ ...effectiveConfig, systemInstruction: e.target.value })}
                        className="w-full h-40 bg-dark-bg/50 border border-dark-border rounded-lg p-3 text-sm text-gray-300 focus:border-brand-primary focus:outline-none"
                        placeholder="You are an expert radiologist specializing in..."
                    />
                </div>
                <div>
                    <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-2">Output Contract (Structure)</label>
                    <textarea
                        value={effectiveConfig.outputContract || ''}
                        onChange={(e) => onChange({ ...effectiveConfig, outputContract: e.target.value })}
                        className="w-full h-40 bg-dark-bg/50 border border-dark-border rounded-lg p-3 text-sm text-gray-300 focus:border-brand-primary focus:outline-none font-mono"
                        placeholder="Expected output format description..."
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-2">Module-Specific Rules</label>
                <div className="space-y-2">
                    {effectiveConfig.rules?.map((rule: string, idx: number) => (
                        <div key={idx} className="flex items-center space-x-2">
                            <span className="text-text-secondary text-xs w-4">{idx + 1}.</span>
                            <input
                                type="text"
                                value={rule}
                                onChange={(e) => handleRuleChange(idx, e.target.value)}
                                className="flex-1 bg-dark-bg/50 border border-dark-border rounded px-3 py-2 text-sm text-white focus:border-brand-primary focus:outline-none"
                                placeholder="Rule..."
                            />
                            <button onClick={() => removeRule(idx)} className="text-red-400 hover:text-red-300">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                    <button onClick={addRule} className="text-sm text-brand-primary hover:underline flex items-center">
                        <Plus size={14} className="mr-1" /> Add Rule
                    </button>
                </div>
            </div>

            <div>
                <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold mb-2">Language & Style Guide</label>
                <input
                    type="text"
                    value={effectiveConfig.styleGuide || ''}
                    onChange={(e) => onChange({ ...effectiveConfig, styleGuide: e.target.value })}
                    className="w-full bg-dark-bg/50 border border-dark-border rounded-lg px-3 py-2 text-sm text-white focus:border-brand-primary focus:outline-none"
                    placeholder="e.g. Professional, concise, use active voice..."
                />
            </div>

            <div className="mt-6 border-t border-dark-border pt-6">
                <div className="flex items-center justify-between mb-4">
                    <label className="block text-xs uppercase tracking-wider text-text-secondary font-semibold">Few-Shot Examples (Optional)</label>
                    <button onClick={addExample} className="text-sm text-brand-primary hover:underline flex items-center">
                        <Plus size={14} className="mr-1" /> Add Example
                    </button>
                </div>

                <div className="space-y-4">
                    {effectiveConfig.fewShotExamples?.map((ex: any, idx: number) => (
                        <div key={idx} className="bg-dark-bg/30 border border-dark-border rounded-lg p-3 relative group">
                            <button onClick={() => removeExample(idx)} className="absolute top-2 right-2 text-text-secondary hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Trash2 size={14} />
                            </button>
                            <div className="mb-2">
                                <span className="text-[10px] uppercase text-text-secondary block mb-1">User Input</span>
                                <textarea
                                    value={ex.input}
                                    onChange={(e) => updateExample(idx, 'input', e.target.value)}
                                    className="w-full bg-transparent text-sm text-white border-b border-dark-border focus:border-brand-primary focus:outline-none resize-none"
                                    placeholder="Example User Input..."
                                    rows={2}
                                />
                            </div>
                            <div>
                                <span className="text-[10px] uppercase text-text-secondary block mb-1">Assistant Output</span>
                                <textarea
                                    value={ex.output}
                                    onChange={(e) => updateExample(idx, 'output', e.target.value)}
                                    className="w-full bg-transparent text-sm text-brand-primary font-mono focus:outline-none resize-none"
                                    placeholder="Example AI Output..."
                                    rows={3}
                                />
                            </div>
                        </div>
                    ))}
                    {(!effectiveConfig.fewShotExamples || effectiveConfig.fewShotExamples.length === 0) && (
                        <p className="text-xs text-text-secondary italic">No examples added. Providing examples helps the AI understand the desired format better.</p>
                    )}
                </div>
            </div>
        </div>
    );
}

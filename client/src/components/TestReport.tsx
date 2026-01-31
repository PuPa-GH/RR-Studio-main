
import React, { useEffect, useState } from 'react';
import { FeatureItem } from '../store/useStore';

// Mock formatHierarchicalAnswers from StagingModal.tsx (I will copy the logic here)
const formatHierarchicalAnswers = (
    rootFeatures: FeatureItem[],
    answers: Record<string, { value: any, tags: string[], parentOptionId?: string }>
): string[] => {
    const summaryLines: string[] = [];

    const formatValueRecursive = (feature: FeatureItem, currentAnswers: Record<string, any>, forcedParentId?: string, depth: number = 0, parentFormat?: string): string | null => {
        const ans = currentAnswers[feature.id];
        const hasValue = ans && ans.value !== undefined && ans.value !== '' && !(Array.isArray(ans.value) && ans.value.length === 0);

        const isContainer = (feature.type === 'radio' || feature.type === 'select' || feature.type === 'checkbox') && (!feature.options || feature.options.length === 0) && feature.subFeatures && feature.subFeatures.length > 0;

        if (!isContainer && !hasValue) return null;
        if (forcedParentId && ans?.parentOptionId !== forcedParentId) return null;
        if (feature.excludeFromReport) return null;

        const format = feature.reportFormat || parentFormat || 'inline';

        // 1. Process Direct Sub-features (Feature-level)
        const directSubStrings: string[] = [];
        if (feature.subFeatures) {
            feature.subFeatures.forEach((sub, idx) => {
                const subValStr = formatValueRecursive(sub, currentAnswers, undefined, depth + 1, format);
                if (subValStr) {
                    const subLabel = sub.reportText || sub.label;
                    directSubStrings.push(`${subLabel} - ${subValStr}`);
                }
            });
        }

        const joinParts = (base: string, additions: string[]) => {
            if (additions.length === 0) return base;
            return `${base}, ${additions.join(', ')}`;
        };

        if (!isContainer && (feature.type === 'select' || feature.type === 'radio')) {
            const val = ans.value;
            const opt = feature.options?.find(o => o.value === val);
            const optLabel = opt ? (opt.reportText || opt.label) : String(val);

            const subStrings: string[] = [];
            if (opt && opt.subFeatures) {
                opt.subFeatures.forEach((sub, idx) => {
                    const subValStr = formatValueRecursive(sub, currentAnswers, opt.id, depth + 1, format);
                    if (subValStr) {
                        const subLabel = sub.reportText || sub.label;
                        subStrings.push(`${subLabel} - ${subValStr}`);
                    }
                });
            }

            let combinedOption = optLabel;
            if (subStrings.length > 0) {
                combinedOption = `${optLabel}, ${subStrings.join(', ')}`;
            }
            return joinParts(combinedOption, directSubStrings);
        }

        const baseValue = hasValue ? String(ans.value) : '';
        if (baseValue) return joinParts(baseValue, directSubStrings);
        if (directSubStrings.length > 0) return directSubStrings.join(', ');

        return baseValue || null;
    };

    rootFeatures.forEach(feature => {
        const result = formatValueRecursive(feature, answers);
        if (result) {
            const label = feature.reportText || feature.label;
            summaryLines.push(`- **${label}**: ${result}`);
        }
    });

    return summaryLines;
};

export default function TestReport() {
    // Mock Data
    const features: FeatureItem[] = [
        {
            id: 'involvement',
            label: 'Involvement of main bronchus',
            type: 'radio',
            options: [
                {
                    id: 'opt_no',
                    label: 'No',
                    value: 'No'
                },
                {
                    id: 'opt_yes',
                    label: 'Yes',
                    value: 'Yes',
                    subFeatures: [
                        {
                            id: 'distance',
                            label: 'Distance from Carina',
                            type: 'text'
                        }
                    ]
                }
            ]
        }
    ];

    const answers = {
        'involvement': { value: 'Yes', tags: [] },
        'distance': { value: '2cm', tags: [], parentOptionId: 'opt_yes' }
    };

    const output = formatHierarchicalAnswers(features, answers);

    return (
        <div className="p-10 text-white bg-gray-900">
            <h1>Test Report Output</h1>
            <pre>{JSON.stringify(output, null, 2)}</pre>
        </div>
    );
}

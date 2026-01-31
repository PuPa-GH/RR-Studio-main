
const features = [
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
                value: 'Yes'
            }
        ],
        subFeatures: [ /* Direct sub-features */
            {
                id: 'distance_direct',
                label: 'Distance from Carina (Direct)',
                type: 'text'
            }
        ]
    }
];

const answers = {
    'involvement': { value: 'Yes', tags: [] },
    'distance_direct': { value: '2cm', tags: [], parentOptionId: 'opt_yes' } /* Simulating user claim that it appears when Yes is selected */
};

const formatHierarchicalAnswers = (features, answers) => {
    const summaryLines = [];

    // Minimal reproduction of formatValueRecursive
    const formatValueRecursive = (feature, currentAnswers, forcedParentId, depth = 0, parentFormat) => {
        const ans = currentAnswers[feature.id];
        const hasValue = ans && ans.value !== undefined && ans.value !== '';

        // IsContainer simplified logic
        const isContainer = (feature.type === 'radio' || feature.type === 'select') && (!feature.options) && feature.subFeatures;

        if (!isContainer && !hasValue) return null;
        if (forcedParentId && ans?.parentOptionId !== forcedParentId) return null;

        const format = feature.reportFormat || parentFormat || 'inline';

        // 1. Direct Sub-features
        const directSubStrings = [];
        if (feature.subFeatures) {
            feature.subFeatures.forEach(sub => {
                // forcedParentId is UNASSIGNED (undefined)
                const val = formatValueRecursive(sub, currentAnswers, undefined, depth + 1, format);
                if (val) directSubStrings.push(sub.label + " - " + val);
            });
        }

        const joinParts = (base, additions) => {
            if (additions.length === 0) return base;
            return base + ", " + additions.join(', ');
        };

        if (feature.type === 'radio') {
            const val = ans.value;
            const opt = feature.options?.find(o => o.value === val);
            const optLabel = opt ? opt.label : val;

            // Option sub-features logic omitted for brevity as checking Direct
            return joinParts(optLabel, directSubStrings);
        }

        if (hasValue) return ans.value;
        return null;
    };

    features.forEach(f => {
        const res = formatValueRecursive(f, answers);
        if (res) summaryLines.push(f.label + ": " + res);
    });

    return summaryLines;
};

console.log(formatHierarchicalAnswers(features, answers));

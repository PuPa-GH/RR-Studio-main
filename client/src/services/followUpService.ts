
// Types are defined locally in this service


export type FindingStatus = 'GROSSLY_STABLE' | 'STABLE' | 'DECREASE' | 'INCREASE' | 'RESOLVED' | 'MISSED';

export interface FollowUpFinding {
    id: string;
    label: string;
    originalText: string;
    priorValue: string;
    currentValue: string;
    status: FindingStatus;
    section: string;
    notes: string;
}

export interface TumorMarker {
    label: string;
    prior: string;
    current: string;
}

export interface FollowUpData {
    studyDate: string;
    comparisonDate: string;
    tumorMarkers: TumorMarker[];
    findings: FollowUpFinding[];
    newFindings: string[];
}

export const parsePriorReport = async (text: string): Promise<FollowUpData> => {
    // MOCK IMPLEMENTATION
    console.log("Parsing report...");
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Extract date (dumb regex for demo)
    const dateMatch = text.match(/Date:\s*(\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})/i);
    const comparisonDate = dateMatch ? dateMatch[1] : 'Unknown';

    return {
        studyDate: new Date().toISOString().split('T')[0],
        comparisonDate: comparisonDate,
        tumorMarkers: [
            { label: 'CEA', prior: '4.5', current: '' },
            { label: 'CA 19-9', prior: '32', current: '' }
        ],
        findings: [
            {
                id: '1',
                label: 'RUL Nodule',
                originalText: 'Right Upper Lobe non-calcified nodule measuring 14mm',
                priorValue: '14mm',
                currentValue: '',
                status: 'STABLE',
                section: 'Lungs',
                notes: ''
            },
            {
                id: '2',
                label: 'Liver Cyst',
                originalText: 'Simple cyst in segment VII measuring 2.1cm',
                priorValue: '2.1cm',
                currentValue: '',
                status: 'STABLE',
                section: 'Abdomen',
                notes: ''
            },
            {
                id: '3',
                label: 'L3 Hemangioma',
                originalText: 'L3 vertebral body hemangioma 1.5cm',
                priorValue: '1.5cm',
                currentValue: '',
                status: 'STABLE',
                section: 'Bones',
                notes: ''
            }
        ],
        newFindings: []
    };
};

export const generateFollowUpReport = (data: FollowUpData): string => {
    // CONDITIONAL LOGIC GENERATION
    const lines: string[] = [];

    lines.push(`EXAMINATION: ONCOLOGY FOLLOW-UP`);
    lines.push(`DATE: ${data.studyDate}`);
    lines.push(`COMPARISON: ${data.comparisonDate}`);
    lines.push('');

    // Tumor Markers
    if (data.tumorMarkers.some(tm => tm.current)) {
        lines.push('TUMOR MARKERS:');
        data.tumorMarkers.forEach(tm => {
            if (tm.current) {
                lines.push(`- ${tm.label}: Current ${tm.current} (Prior ${tm.prior})`);
            }
        });
        lines.push('');
    }

    lines.push('FINDINGS:');

    // Group by Section
    const sections = Array.from(new Set(data.findings.map(f => f.section)));
    const newFindingsText = data.newFindings.join('\n');

    sections.forEach(section => {
        lines.push(`${section.toUpperCase()}:`);

        // Existing Findings
        const sectionFindings = data.findings.filter(f => f.section === section);
        sectionFindings.forEach(f => {
            let text = `${f.label}: `;

            switch (f.status) {
                case 'GROSSLY_STABLE':
                    text += `Grossly stable compared to prior.`;
                    break;
                case 'STABLE':
                    text += `Stable in size and appearance, measuring ${f.currentValue || f.priorValue} (previously ${f.priorValue}).`;
                    break;
                case 'DECREASE':
                    text += `Decreased in size, now measuring ${f.currentValue} (previously ${f.priorValue}). ${f.notes}`;
                    break;
                case 'INCREASE':
                    text += `INCREASED in size, now measuring ${f.currentValue} (previously ${f.priorValue}). ${f.notes}`;
                    break;
                case 'RESOLVED':
                    text += `Resolved. No longer visualized.`;
                    break;
            }
            if (f.notes && f.status !== 'DECREASE' && f.status !== 'INCREASE') {
                text += ` ${f.notes}`;
            }
            lines.push(text);
        });

        // Smart Mapping of New Findings (Basic Keyword Match)
        // If the 'New Findings' text box mentions the section name or keywords, put it here.
        // For prototype, we just verify if it mentions the section name.
        if (newFindingsText.toLowerCase().includes(section.toLowerCase())) {
            // Extract lines relevant? For now just dump the whole text if it matches loosely, 
            // but user wants "mapped to relevant sections". 
            // Simple regex attempt:
            // check if new findings line contains "liver" and we are in "Abdomen" or "Liver" section
            const newLines = newFindingsText.split('\n');
            newLines.forEach(line => {
                if (line.toLowerCase().includes(section.toLowerCase()) ||
                    (section === 'Abdomen' && (line.toLowerCase().includes('liver') || line.toLowerCase().includes('kidney') || line.toLowerCase().includes('spleen'))) ||
                    (section === 'Lungs' && (line.toLowerCase().includes('nodule') || line.toLowerCase().includes('effusion')))
                ) {
                    lines.push(`[NEW] ${line}`);
                }
            });
        }

        lines.push('');
    });

    lines.push('IMPRESSION:');
    // Auto-Impression Logic
    const significant = data.findings.filter(f => ['INCREASE', 'DECREASE', 'NEW'].includes(f.status)); // New logic needed?
    if (significant.length === 0) {
        lines.push('1. Stable disease. No new or progressive metastatic disease.');
    } else {
        data.findings.filter(f => f.status === 'INCREASE').forEach(f => {
            lines.push(`- Progression of ${f.label}.`);
        });
        data.findings.filter(f => f.status === 'DECREASE').forEach(f => {
            lines.push(`- Improvement in ${f.label}.`);
        });
    }

    return lines.join('\n');
};

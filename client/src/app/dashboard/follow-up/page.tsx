'use client';

import React, { useState, useEffect } from 'react';
import {
    ArrowLeft, Wand2, ArrowRight, Activity, X, Plus,
    Calendar, FileText, ChevronRight, ChevronDown,
    Save, RefreshCw, LayoutTemplate, Bold, Italic, Underline, List, ListOrdered, Copy
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { ResizableBox } from 'react-resizable';
import 'react-resizable/css/styles.css';
import ReactMarkdown from 'react-markdown';
import RichTextEditor from '@/components/RichTextEditor';

// --- Types ---
interface Segment {
    text: string;
    type: 'POSITIVE' | 'NEGATIVE';
    id?: number;
    label?: string;
}

interface FindingStatus {
    id: number;
    status: 'Stable' | 'Increased' | 'Decreased' | 'Resolved' | 'New' | 'Indeterminate' | '';
    comment: string;
}

interface TumorMarker {
    id: string;
    label: string;
    priorValue: string;
    currentValue: string;
    date: string; // ISO date string YYYY-MM-DD
    isNA: boolean; // if current is N/A
}

// --- Constants ---
const STORAGE_KEY_SPLIT = 'followup-split-width';

export default function FollowUpPage() {
    const router = useRouter();

    // --- State: Layout & Mode ---
    const [pageMode, setPageMode] = useState<'INGEST' | 'WORKLIST'>('INGEST');
    const [leftPanelWidth, setLeftPanelWidth] = useState(800); // Initial fallback
    const [isClient, setIsClient] = useState(false);

    // --- State: Data ---
    const [priorText, setPriorText] = useState('');
    const [formattedPriorData, setFormattedPriorData] = useState(''); // New state for backend-formatted prior
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    // Metadata
    const [priorDate, setPriorDate] = useState('');
    const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
    const [modality, setModality] = useState('CT');
    const [clinicalProfile, setClinicalProfile] = useState('');

    // Tumor Markers
    const [tumorMarkers, setTumorMarkers] = useState<TumorMarker[]>([]);
    const [newMarkerName, setNewMarkerName] = useState('');
    const [isAddingMarker, setIsAddingMarker] = useState(false);

    // Findings
    const [segments, setSegments] = useState<Segment[]>([]);
    const [findingsMap, setFindingsMap] = useState<Record<number, FindingStatus>>({});
    const [newFindings, setNewFindings] = useState('');

    // Report
    const [reportDraft, setReportDraft] = useState('');
    const [activeTab, setActiveTab] = useState<'PRIOR' | 'CURRENT'>('PRIOR');
    const [isGenerating, setIsGenerating] = useState(false);
    const [hasGeneratedReport, setHasGeneratedReport] = useState(false); // Single-use constraint
    const editorRef = React.useRef<HTMLDivElement>(null);

    // Formatting functions
    const execCommand = (command: string, value: string = '') => {
        document.execCommand(command, false, value);
        if (editorRef.current) {
            setReportDraft(editorRef.current.innerHTML);
        }
    };

    // Reset function
    const handleReset = () => {
        setPriorText('');
        setFormattedPriorData('');
        setSegments([]);
        setFindingsMap({});
        setReportDraft('');
        setTumorMarkers([]);
        setNewFindings('');
        setPageMode('INGEST');
        setHasGeneratedReport(false);
        setActiveTab('PRIOR');
        // Keep metadata defaults or reset them? Resetting to be safe.
        setPriorDate('');
        setClinicalProfile('');
    };

    // --- Effects ---
    useEffect(() => {
        setIsClient(true);

        const updateWidth = () => {
            const savedWidth = localStorage.getItem(STORAGE_KEY_SPLIT);
            if (savedWidth) {
                setLeftPanelWidth(parseInt(savedWidth, 10));
            } else if (typeof window !== 'undefined') {
                setLeftPanelWidth(window.innerWidth * 0.5);
            }
        };

        updateWidth();
        window.addEventListener('resize', updateWidth);

        // Force theme colors on all input elements to avoid browser defaults
        const styleEl = document.createElement('style');
        styleEl.id = 'followup-theme-overrides';
        styleEl.textContent = `
            input[type="date"], select, textarea, input[type="text"] {
                background-color: #1e293b !important;
                color: #f8fafc !important;
                border-color: #334155 !important;
            }
            input[type="date"]::-webkit-calendar-picker-indicator {
                filter: invert(1) opacity(0.5);
            }
            ::placeholder {
                color: #94a3b8 !important;
                opacity: 0.3 !important;
            }
        `;
        document.head.appendChild(styleEl);

        return () => {
            window.removeEventListener('resize', updateWidth);
            const el = document.getElementById('followup-theme-overrides');
            if (el) el.remove();
        };
    }, []);

    // --- Actions ---

    // 1. Analyze / Ingest
    const handleAnalyze = async () => {
        if (!priorText.trim()) return;
        setIsAnalyzing(true);
        try {
            const endpoint = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/analyze-report`;
            const payload = {
                reportText: priorText,
                apiKey: useStore.getState().apiKeys.llm,
                model: useStore.getState().selectedModel
            };

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);

            // Process segments
            const processedSegments: Segment[] = [];
            let findingCounter = 1;
            const initialFindingsMap: Record<number, FindingStatus> = {};

            if (data.segments && Array.isArray(data.segments)) {
                data.segments.forEach((seg: any) => {
                    if (seg.type === 'POSITIVE') {
                        const id = seg.id || findingCounter++;
                        processedSegments.push({ ...seg, id });
                        initialFindingsMap[id] = { id, status: '', comment: '' };
                    } else {
                        processedSegments.push({ ...seg, type: 'NEGATIVE' });
                    }
                });
            } else {
                console.warn("Invalid segment structure", data);
                const fallbackSegments = priorText.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [priorText];
                fallbackSegments.map(s => s.trim()).filter(Boolean).forEach(line => {
                    processedSegments.push({ text: line, type: 'NEGATIVE' });
                });
            }

            setSegments(processedSegments);
            setFormattedPriorData(data.formattedPriorReport || "");
            setFindingsMap(initialFindingsMap);

            // Auto-populate metadata from extraction
            if (data.metadata) {
                if (data.metadata.studyDate) setPriorDate(data.metadata.studyDate);
                if (data.metadata.modality) setModality(data.metadata.modality);
                if (data.metadata.clinicalProfile) setClinicalProfile(data.metadata.clinicalProfile);
                if (data.metadata.tumorMarkers && Array.isArray(data.metadata.tumorMarkers)) {
                    const extractedMarkers: TumorMarker[] = data.metadata.tumorMarkers.map((m: any) => ({
                        id: Date.now().toString() + Math.random(),
                        label: m.label || 'Unknown',
                        priorValue: m.value || '',
                        currentValue: '',
                        date: m.date || currentDate,
                        isNA: false
                    }));
                    setTumorMarkers(extractedMarkers);
                }
            }

            setPageMode('WORKLIST');
            setActiveTab('PRIOR');

        } catch (e) {
            console.error(e);
            alert("Analysis failed: " + e);
        } finally {
            setIsAnalyzing(false);
        }
    };

    // 2. Findings Management
    const updateFinding = (id: number, updates: Partial<FindingStatus>) => {
        setFindingsMap(prev => ({
            ...prev,
            [id]: { ...prev[id], ...updates }
        }));
    };

    // 3. Tumor Markers
    const addTumorMarker = () => {
        if (!newMarkerName.trim()) return;
        const newMarker: TumorMarker = {
            id: Date.now().toString(),
            label: newMarkerName,
            priorValue: '',
            currentValue: '',
            date: currentDate,
            isNA: false
        };
        setTumorMarkers([...tumorMarkers, newMarker]);
        setNewMarkerName('');
        setIsAddingMarker(false);
    };

    const updateMarker = (id: string, updates: Partial<TumorMarker>) => {
        setTumorMarkers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
    };

    const removeMarker = (id: string) => {
        setTumorMarkers(prev => prev.filter(m => m.id !== id));
    };

    // 4. Generate Report
    const handleGenerateReport = async () => {
        setIsGenerating(true);
        try {
            const indexedFindings = segments
                .filter(s => s.type === 'POSITIVE' && s.id !== undefined)
                .map(s => {
                    const status = findingsMap[s.id!] || { status: '', comment: '' };
                    return {
                        id: s.id,
                        text: s.text,
                        label: s.label,
                        status: status.status,
                        comment: status.comment
                    };
                });

            // Format tumor markers for metadata
            const formattedMarkers = tumorMarkers.map(m => ({
                label: m.label,
                prior: m.priorValue || 'N/A',
                current: m.isNA ? 'N/A' : (m.currentValue || 'Not collected'),
                date: m.date
            }));

            const endpoint = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/update-report`;
            const payload = {
                existingReport: priorText,
                indexedFindings: indexedFindings,
                newFindings: newFindings,
                metadata: {
                    studyDate: currentDate, // Current study date
                    comparisonDate: priorDate, // Prior study date
                    modality: modality,
                    clinicalProfile: clinicalProfile,
                    tumorMarkers: formattedMarkers
                },
                apiKey: useStore.getState().apiKeys.llm,
                model: useStore.getState().selectedModel
            };

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const resData = await response.json();

            if (resData.error) throw new Error(resData.error);

            setReportDraft(resData.report);
            setActiveTab('CURRENT'); // Switch to view result
            setHasGeneratedReport(true); // Disable further updates for this session

        } catch (error) {
            console.error(error);
            alert("Failed to generate report: " + error);
        } finally {
            setIsGenerating(false);
        }
    };


    // --- UI Renderers ---

    if (pageMode === 'INGEST') {
        return (
            <div className="h-screen bg-dark-bg flex flex-col p-6 overflow-hidden text-text-primary font-sans relative">
                {/* Background Ambience */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-primary/5 blur-[100px] rounded-full pointer-events-none"></div>

                {/* Top Bar: Home Icon */}
                <div className="flex justify-end shrink-0 mb-4 z-10">
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="p-2 hover:bg-white/10 rounded-full text-text-secondary hover:text-white transition-colors"
                        title="Back to Dashboard"
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-1 flex items-center justify-center z-10">
                    <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center h-full max-h-[800px]">

                        {/* Left Column: Ingestion (Larger) */}
                        <div className="lg:col-span-8 flex flex-col h-full">
                            <div className="mb-6 space-y-2">
                                <h1 className="text-4xl font-extrabold text-white tracking-tight">Auto-Index Prior</h1>
                                <p className="text-lg text-text-secondary">Paste your previous report to begin the follow-up workflow.</p>
                            </div>

                            <div className="flex-1 bg-dark-surface border border-dark-border rounded-2xl p-1 shadow-2xl flex flex-col">
                                <textarea
                                    value={priorText}
                                    onChange={(e) => setPriorText(e.target.value)}
                                    placeholder="Paste report text here..."
                                    className="w-full h-full bg-white/5 rounded-xl p-6 text-text-primary placeholder:text-text-secondary/30 focus:outline-none resize-none font-mono text-sm border-0 focus:ring-0 shadow-inner"
                                    autoFocus
                                />
                            </div>

                            <div className="mt-6">
                                <button
                                    onClick={handleAnalyze}
                                    disabled={!priorText.trim() || isAnalyzing}
                                    className="w-full h-14 bg-brand-primary text-white rounded-xl font-bold text-lg shadow-lg shadow-brand-primary/20 hover:bg-brand-primary/90 transition-all flex items-center justify-center gap-3 active:scale-[0.99] disabled:opacity-50 disabled:active:scale-100"
                                >
                                    {isAnalyzing ? (
                                        <>
                                            <RefreshCw className="animate-spin" size={20} />
                                            Processing Analysis...
                                        </>
                                    ) : (
                                        <>
                                            Start Analysis <ArrowRight size={20} />
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Right Column: Instructions (Compact Card) */}
                        <div className="lg:col-span-4 self-center">
                            <div className="bg-dark-surface/50 backdrop-blur border border-dark-border rounded-3xl p-8 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 blur-[50px] rounded-full pointer-events-none"></div>

                                <div className="relative z-10">
                                    <div className="w-12 h-12 bg-dark-bg rounded-xl flex items-center justify-center mb-6 border border-dark-border shadow-sm">
                                        <Wand2 className="text-brand-primary" size={24} />
                                    </div>

                                    <h2 className="text-xl font-bold text-white mb-4">How it works</h2>

                                    <ul className="space-y-6">
                                        {[
                                            { icon: FileText, title: "Paste Report", desc: "Input the full text of the prior study." },
                                            { icon: Activity, title: "Auto-Index", desc: "AI identifies and lists all trackable findings." },
                                            { icon: ListOrdered, title: "Update Status", desc: "Mark stable, increased, or resolved." },
                                            { icon: Save, title: "Generate", desc: "Get a formatted comparison report instantly." }
                                        ].map((step, idx) => (
                                            <li key={idx} className="flex gap-4">
                                                <div className="mt-1">
                                                    <step.icon size={18} className="text-text-secondary" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-text-primary text-sm">{step.title}</h3>
                                                    <p className="text-xs text-text-secondary leading-relaxed">{step.desc}</p>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        );
    }

    if (!isClient) return null; // Hydration fix

    return (
        <div className="h-screen bg-dark-bg flex flex-col overflow-hidden text-text-primary font-sans">

            {/* 1. Header */}
            <header className="h-14 border-b border-dark-border bg-dark-surface flex items-center px-4 justify-between shrink-0 z-30 shadow-sm relative">
                {/* Left: Analyse Next Report */}
                <div className="flex items-center">
                    <button
                        onClick={handleReset}
                        className="flex items-center gap-2 text-text-secondary hover:text-white hover:bg-white/5 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium"
                    >
                        <ArrowLeft size={16} />
                        Analyse next report
                    </button>
                </div>

                {/* Center: Title */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2">
                    <div className="bg-brand-primary/10 text-brand-primary p-1.5 rounded-lg">
                        <Activity size={18} />
                    </div>
                    <h1 className="font-bold text-lg tracking-tight">Follow-up Mode</h1>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-3">
                    {/* Mode Switchers */}
                    <div className="flex items-center gap-1 bg-dark-bg/50 p-1 rounded-lg border border-dark-border mr-2">
                        <button
                            onClick={() => router.push('/dashboard/standard')}
                            className="px-3 py-1 text-xs font-medium text-text-secondary hover:text-white hover:bg-white/10 rounded transition-colors"
                        >
                            Free Mode
                        </button>
                        <div className="w-px h-3 bg-dark-border"></div>
                        <button
                            onClick={() => router.push('/dashboard/oncology')}
                            className="px-3 py-1 text-xs font-medium text-text-secondary hover:text-white hover:bg-white/10 rounded transition-colors"
                        >
                            Structured
                        </button>
                    </div>

                    <button
                        onClick={handleGenerateReport}
                        disabled={isGenerating || hasGeneratedReport}
                        className={`
                            px-4 py-2 rounded-lg text-sm font-semibold shadow-lg shadow-brand-primary/20 flex items-center gap-2 transition-transform 
                            ${hasGeneratedReport
                                ? 'bg-dark-panel text-text-secondary cursor-not-allowed opacity-50'
                                : 'bg-brand-primary hover:bg-blue-600 text-white active:scale-95'
                            }
                        `}
                    >
                        {isGenerating ? <RefreshCw className="animate-spin" size={16} /> : hasGeneratedReport ? <Check size={16} /> : <Wand2 size={16} />}
                        {hasGeneratedReport ? 'Report Generated' : 'Update Report'}
                    </button>
                </div>
            </header>

            {/* 2. Metadata Bar (Two Rows) */}
            <div className="bg-dark-surface border-b border-dark-border shrink-0 z-20">
                {/* Row 1: Dates, Modality, Tumor Markers */}
                <div className="px-4 py-3 flex gap-6 items-center overflow-x-auto">
                    {/* Dates */}
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-3">
                            <div>
                                <label className="text-xs text-text-secondary font-medium block mb-1">Prior Date</label>
                                <input type="date" value={priorDate} onChange={e => setPriorDate(e.target.value)} className="w-40 bg-dark-panel border border-dark-border rounded px-3 py-2 text-sm text-text-primary" />
                            </div>
                            <div>
                                <label className="text-xs text-text-secondary font-medium block mb-1">Current Date</label>
                                <input type="date" value={currentDate} onChange={e => setCurrentDate(e.target.value)} className="w-40 bg-dark-panel border border-dark-border rounded px-3 py-2 text-sm text-text-primary" />
                            </div>
                        </div>
                    </div>

                    {/* Modality */}
                    <div className="flex items-center gap-3">
                        <div>
                            <label className="text-xs text-text-secondary font-medium block mb-1">Modality</label>
                            <select value={modality} onChange={e => setModality(e.target.value)} className="w-32 bg-dark-panel border border-dark-border rounded px-3 py-2 text-sm text-text-primary focus:outline-none">
                                <option>CT</option>
                                <option>MRI</option>
                                <option>PET/CT</option>
                                <option>US</option>
                                <option>XR</option>
                            </select>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="w-px h-12 bg-dark-border" />

                    {/* Tumor Markers (Larger) */}
                    <div className="flex gap-3 overflow-x-auto custom-scrollbar flex-1 items-center">
                        <div className="flex gap-3">
                            {tumorMarkers.map(marker => (
                                <div key={marker.id} className="shrink-0 bg-dark-panel border border-dark-border rounded-lg px-3 py-2 flex items-center gap-3 group relative">
                                    <span className="text-sm font-semibold text-brand-primary">{marker.label}:</span>
                                    <input
                                        value={marker.priorValue}
                                        onChange={e => updateMarker(marker.id, { priorValue: e.target.value })}
                                        placeholder="Prior"
                                        className="w-16 text-sm bg-transparent border-b border-dark-border focus:border-brand-primary outline-none py-1 text-text-primary"
                                    />
                                    <span className="text-sm text-text-secondary">→</span>
                                    <input
                                        value={marker.currentValue}
                                        onChange={(e) => updateMarker(marker.id, { currentValue: e.target.value })}
                                        placeholder="Current"
                                        className="w-16 text-sm bg-transparent border-b border-dark-border focus:border-brand-primary outline-none py-1 text-text-primary"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Row 2: Clinical Profile (Full Width) */}
                <div className="px-4 py-3 border-t border-dark-border flex items-center gap-3">
                    <div className="flex-1">
                        <label className="text-xs text-text-secondary font-medium block mb-1">Clinical Profile</label>
                        <textarea
                            value={clinicalProfile}
                            onChange={e => setClinicalProfile(e.target.value)}
                            placeholder="Enter clinical history, indication, or relevant patient information..."
                            className="w-full bg-dark-panel border border-dark-border rounded px-3 py-2 text-sm text-text-primary focus:ring-1 focus:ring-brand-primary/50 outline-none resize-none"
                            rows={2}
                        />
                    </div>
                </div>
            </div>

            {/* 3. Main Split Content */}
            <div className="flex-1 flex overflow-hidden relative">

                {/* LEFT PANEL: Worklist */}
                <ResizableBox
                    width={leftPanelWidth}
                    height={Infinity}
                    axis="x"
                    handle={<div className="w-1.5 h-full cursor-col-resize bg-dark-border hover:bg-brand-primary transition-colors absolute right-0 top-0 z-20 flex items-center justify-center"><div className="w-0.5 h-8 bg-text-secondary/40 rounded-full" /></div>}
                    minConstraints={[300, Infinity]}
                    maxConstraints={[2000, Infinity]}
                    onResizeStop={(e, data) => {
                        setLeftPanelWidth(data.size.width);
                        localStorage.setItem(STORAGE_KEY_SPLIT, data.size.width.toString());
                    }}
                    className="flex flex-col border-r border-dark-border bg-dark-bg"
                >
                    {/* Sticky Header - Moved outside scrolling container for true adherence */}
                    <div className="shrink-0 bg-dark-bg/95 backdrop-blur z-10 border-b border-dark-border px-4 py-2">
                        <div className="text-xs font-bold text-text-secondary uppercase tracking-wider flex justify-between items-center">
                            <span>Indexed Findings</span>
                            <span className="bg-dark-panel px-2 py-0.5 rounded-full text-[10px]">{segments.filter(s => s.type === 'POSITIVE').length} items</span>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                        {segments
                            .filter(s => s.type === 'POSITIVE' && s.id !== undefined)
                            .map((finding) => {
                                const state = findingsMap[finding.id!] || { status: '', comment: '' };
                                return (
                                    <div key={finding.id} className="bg-dark-surface border border-dark-border rounded-xl p-4 shadow-sm hover:border-brand-primary/20 transition-all">
                                        {/* Header */}
                                        <div className="flex gap-3 mb-3">
                                            <div className="flex-none flex items-center justify-center w-6 h-6 rounded-full bg-dark-bg text-text-secondary text-xs font-bold mt-0.5">
                                                {finding.id}
                                            </div>
                                            <div className="flex-1">
                                                <div className="text-sm font-semibold text-text-primary mb-1">
                                                    {finding.label || "Finding"}
                                                </div>
                                                <div className="text-base text-text-secondary font-sans leading-relaxed bg-dark-bg/50 p-2 rounded border border-dark-border">
                                                    "{finding.text}"
                                                </div>
                                            </div>
                                        </div>

                                        {/* Controls */}
                                        <div className="pl-9 space-y-3">
                                            <div className="flex flex-wrap gap-2">
                                                {[
                                                    { label: 'Stable', val: 'Stable' },
                                                    { label: 'Increased', val: 'Increased' },
                                                    { label: 'Decreased', val: 'Decreased' },
                                                    { label: 'Resolved', val: 'Resolved' },
                                                ].map(opt => (
                                                    <button
                                                        key={opt.val}
                                                        onClick={() => updateFinding(finding.id!, { status: opt.val as any })}
                                                        className={`
                                                            px-3 py-1.5 rounded-md text-xs font-semibold border transition-all
                                                            ${state.status === opt.val
                                                                ? 'bg-dark-panel border-dark-border text-text-secondary ring-2 ring-offset-1 ring-offset-dark-bg ring-text-secondary/50 shadow-sm' // Unified Neutral Style
                                                                : 'bg-dark-bg border-dark-border text-text-secondary hover:border-text-secondary/50'
                                                            }
                                                        `}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                            <input
                                                type="text"
                                                value={state.comment}
                                                onChange={(e) => updateFinding(finding.id!, { comment: e.target.value })}
                                                placeholder="Add measurements or notes..."
                                                className="w-full bg-dark-bg border border-dark-border rounded-md py-1.5 px-3 text-sm text-text-primary focus:outline-none focus:border-brand-primary placeholder:text-text-secondary/30 transition-colors"
                                            />
                                        </div>
                                    </div>
                                );
                            })}

                        {/* New Findings Section */}
                        <div className="bg-dark-surface border border-dark-border rounded-xl p-4 shadow-sm hover:border-brand-primary/20 transition-all mt-6">
                            <div className="flex items-center gap-2 mb-3">
                                <Plus size={16} className="text-brand-primary" />
                                <span className="text-sm font-semibold">Additional / New Findings</span>
                            </div>
                            <textarea
                                value={newFindings}
                                onChange={(e) => setNewFindings(e.target.value)}
                                placeholder="Describe any new findings not present in the prior study..."
                                className="w-full h-24 bg-white/5 border border-dark-border rounded-md p-3 text-sm text-text-primary focus:outline-none focus:border-brand-primary placeholder:text-text-secondary/30 resize-none shadow-inner"
                            />
                        </div>
                    </div>
                </ResizableBox>


                {/* RIGHT PANEL: Report Preview */}
                <div className="flex-1 bg-dark-bg flex flex-col overflow-hidden relative border-l border-dark-border">

                    {/* Tabs & Toolbar */}
                    <div className="h-10 flex items-center justify-between border-b border-dark-border bg-dark-surface px-4 sticky top-0 z-10 shrink-0">
                        <div className="flex items-center gap-4 h-full">
                            <button
                                onClick={() => setActiveTab('PRIOR')}
                                className={`h-full text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'PRIOR' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-text-secondary hover:text-white'}`}
                            >
                                Prior Report
                            </button>
                            <button
                                onClick={() => setActiveTab('CURRENT')}
                                className={`h-full text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'CURRENT' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-text-secondary hover:text-white'}`}
                            >
                                Updated Report {reportDraft && '(Ready)'}
                            </button>
                        </div>

                        {/* Formatting Toolbar (In-Header) */}
                        {activeTab === 'CURRENT' && reportDraft && (
                            <div className="flex items-center space-x-0.5">
                                <button onClick={() => execCommand('bold')} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors" title="Bold">
                                    <Bold size={14} />
                                </button>
                                <button onClick={() => execCommand('italic')} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors" title="Italic">
                                    <Italic size={14} />
                                </button>
                                <button onClick={() => execCommand('underline')} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors" title="Underline">
                                    <Underline size={14} />
                                </button>
                                <div className="w-px h-3 bg-dark-border mx-2"></div>
                                <button onClick={() => execCommand('insertUnorderedList')} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors" title="Bullet List">
                                    <List size={14} />
                                </button>
                                <button onClick={() => execCommand('insertOrderedList')} className="p-1.5 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors" title="Numbered List">
                                    <ListOrdered size={14} />
                                </button>
                                <div className="w-px h-3 bg-dark-border mx-2"></div>
                                <button onClick={() => navigator.clipboard.writeText(reportDraft)} className="flex items-center gap-1.5 px-2 py-1 rounded bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 transition-colors text-xs font-medium" title="Copy Report">
                                    <Copy size={12} />
                                    Copy
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="flex-1 overflow-hidden">
                        {activeTab === 'PRIOR' ? (
                            <div className="flex-1 relative p-4 bg-dark-panel h-full overflow-hidden flex flex-col">
                                <div className="flex-1 relative h-full overflow-hidden rounded-lg bg-white/5 shadow-inner border border-white/5">
                                    <div className="w-full h-full p-6 bg-transparent text-text-primary border-none focus:outline-none overflow-y-auto font-sans text-base leading-relaxed transition-all whitespace-pre-wrap custom-scrollbar">
                                        {formattedPriorData ? (
                                            <div className="prose prose-slate prose-invert max-w-none prose-headings:font-bold prose-h2:text-lg prose-h2:uppercase prose-h2:text-text-primary prose-h2:border-b prose-h2:border-dark-border prose-h2:pb-2 prose-h2:mb-4 prose-h2:mt-6 prose-h3:text-base prose-h3:text-brand-primary prose-h3:mt-4 prose-h3:mb-2 prose-h3:font-semibold prose-p:text-sm prose-p:leading-relaxed prose-p:text-text-secondary">
                                                <ReactMarkdown>{formattedPriorData}</ReactMarkdown>
                                            </div>
                                        ) : (
                                            <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-text-secondary">
                                                {priorText || "No prior report loaded."}
                                            </pre>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 relative p-4 bg-dark-panel h-full overflow-hidden flex flex-col">
                                {!reportDraft && !isGenerating ? (
                                    <div className="flex-1 flex flex-col items-center justify-center text-text-secondary">
                                        <FileText size={64} className="mb-4 opacity-50" />
                                        <p className="font-serif text-lg">Report Preview</p>
                                        <p className="text-sm">Click "Update Report" to generate.</p>
                                    </div>
                                ) : (
                                    <div className="flex-1 relative h-full overflow-hidden rounded-lg bg-white/5 shadow-inner border border-white/5">
                                        <div
                                            ref={editorRef}
                                            contentEditable
                                            onInput={(e) => setReportDraft(e.currentTarget.innerHTML)}
                                            className="tiptap w-full h-full p-6 bg-transparent text-text-primary border-none focus:outline-none overflow-y-auto font-sans text-base leading-relaxed transition-all whitespace-pre-wrap focus:ring-2 focus:ring-brand-primary custom-scrollbar"
                                            style={{ minHeight: '100%' }}
                                            dangerouslySetInnerHTML={{ __html: reportDraft }}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}

// Add Check icon
function Check({ size, className }: { size?: number, className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}


// Styles for scrollbar
const style = document.createElement('style');
style.textContent = `
  .custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; }
  .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
  .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3b82f6; }
`;
if (typeof document !== 'undefined') document.head.appendChild(style);

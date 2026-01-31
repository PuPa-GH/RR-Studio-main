import { useStore } from '@/store/useStore';
import { Sparkles, Copy, FilePlus, AlertCircle, Bold, Italic, Underline, List, ListOrdered } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function OncologyReportPreview() {
    const { report, setReport, transcription, selectedTemplate, apiKeys, resetReportSession, macros, llmGlobalInstruction, selectedStagingModuleId } = useStore();
    const [isGenerating, setIsGenerating] = useState(false);
    const [showPasteConfirm, setShowPasteConfirm] = useState(false);
    const [pastedContent, setPastedContent] = useState('');
    // const [viewMode, setViewMode] = useState<'edit' | 'preview'>('preview'); // Removed viewMode
    const editorRef = useRef<HTMLDivElement>(null);

    // Generate report logic removed: Oncology modules now use deterministic insertion from StagingModal.

    const handleCopyText = async () => {
        if (!report) return;
        try {
            await navigator.clipboard.writeText(report);
            alert("Report copied to clipboard!");
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    };

    // Paste handling implementation similar to ReportPreview...
    const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
        const paste = e.clipboardData.getData('text');
        if (paste.length > 100 && report.trim().length > 0) {
            e.preventDefault();
            setPastedContent(paste);
            setShowPasteConfirm(true);
        }
    };
    const confirmPaste = () => { setReport(pastedContent); setShowPasteConfirm(false); setPastedContent(''); };
    const cancelPaste = () => { setShowPasteConfirm(false); setPastedContent(''); };

    const execCommand = (command: string, value: string = '') => {
        document.execCommand(command, false, value);
        if (editorRef.current) {
            setReport(editorRef.current.innerHTML);
        }
    };

    // Update editor content when report state changes from outside (e.g., generation)
    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== report) {
            editorRef.current.innerHTML = report;
        }
    }, [report]);

    return (
        <div className="flex-1 flex flex-col h-full bg-dark-bg text-gray-100">
            <div className="flex-1 relative p-4 bg-dark-panel min-h-0 overflow-hidden flex flex-col">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500/50 to-pink-500/50 z-20"></div>

                {/* Custom Floating Placeholder */}
                {!report && (
                    <div className="absolute top-10 left-10 right-10 pointer-events-none text-gray-400 select-none z-10 text-left">
                        <h2 className="text-lg font-bold text-gray-300 mb-2">Oncology Report Output</h2>
                        <p className="text-base text-gray-400">Generated report will appear here...</p>
                    </div>
                )}

                {/* View/Edit Toggle Deleted */}

                {/* Floating Action Bar - Top Right */}
                <div className="absolute top-4 right-4 z-20 flex bg-dark-surface rounded-lg p-1 border border-dark-border shadow-lg space-x-1 items-center animate-in fade-in slide-in-from-right-4 duration-300">
                    {/* Formatting Controls */}
                    <button
                        onClick={() => execCommand('bold')}
                        className="p-1.5 rounded-md transition-all text-text-secondary hover:text-white hover:bg-dark-border"
                        title="Bold"
                    >
                        <Bold size={16} />
                    </button>
                    <button
                        onClick={() => execCommand('italic')}
                        className="p-1.5 rounded-md transition-all text-text-secondary hover:text-white hover:bg-dark-border"
                        title="Italic"
                    >
                        <Italic size={16} />
                    </button>
                    <button
                        onClick={() => execCommand('underline')}
                        className="p-1.5 rounded-md transition-all text-text-secondary hover:text-white hover:bg-dark-border"
                        title="Underline"
                    >
                        <Underline size={16} />
                    </button>

                    <div className="w-px h-4 bg-dark-border self-center mx-1"></div>

                    <button
                        onClick={() => execCommand('insertUnorderedList')}
                        className="p-1.5 rounded-md transition-all text-text-secondary hover:text-white hover:bg-dark-border"
                        title="Bullet List"
                    >
                        <List size={16} />
                    </button>
                    <button
                        onClick={() => execCommand('insertOrderedList')}
                        className="p-1.5 rounded-md transition-all text-text-secondary hover:text-white hover:bg-dark-border"
                        title="Numbered List"
                    >
                        <ListOrdered size={16} />
                    </button>

                    <div className="w-px h-4 bg-dark-border self-center mx-1"></div>

                    {/* Utility Controls */}
                    <button
                        onClick={handleCopyText}
                        className="p-1.5 rounded-md transition-all text-text-secondary hover:text-white hover:bg-brand-primary/20"
                        title="Copy Report"
                    >
                        <Copy size={16} />
                    </button>
                    <button
                        onClick={resetReportSession}
                        className="p-1.5 rounded-md transition-all text-text-secondary hover:text-white hover:bg-brand-primary/20"
                        title="New Report"
                    >
                        <FilePlus size={16} />
                    </button>
                </div>

                <div className="flex-1 relative h-full overflow-hidden rounded-lg bg-white/5 shadow-inner border border-white/5">
                    <div
                        ref={editorRef}
                        contentEditable
                        onInput={(e) => setReport(e.currentTarget.innerHTML)}
                        className="w-full h-full p-6 bg-transparent text-gray-100 border-none focus:outline-none overflow-y-auto font-sans text-base leading-relaxed whitespace-pre-wrap placeholder:text-gray-500 transition-all focus:ring-2 focus:ring-purple-500/50"
                        style={{ minHeight: '100%' }}
                        onKeyDown={(e) => {
                            // Macro logic for contenteditable
                            if (e.key === ' ' || e.key === 'Enter') {
                                const selection = window.getSelection();
                                if (!selection || !selection.focusNode) return;

                                const text = selection.focusNode.textContent || "";
                                const offset = selection.focusOffset;
                                const textBefore = text.slice(0, offset);
                                const words = textBefore.split(/\s+/);
                                const lastWord = words[words.length - 1];

                                const macro = macros.find(m => m.abbreviation === lastWord);
                                if (macro) {
                                    e.preventDefault();
                                    // Use document.execCommand to insert macro text at cursor
                                    for (let i = 0; i < lastWord.length; i++) {
                                        document.execCommand('delete', false);
                                    }
                                    document.execCommand('insertText', false, macro.fullText + (e.key === 'Enter' ? '\n' : ' '));

                                    if (editorRef.current) {
                                        setReport(editorRef.current.innerHTML);
                                    }
                                }
                            }
                        }}
                    />
                </div>
                {/* Paste Confirmation Dialog Rendering (Same as before) */}
                {showPasteConfirm && (
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 rounded-lg">
                        <div className="bg-dark-surface border border-dark-border rounded-xl p-6 max-w-md shadow-2xl">
                            <div className="mb-4"><h3 className="text-lg font-semibold text-white">Replace Content?</h3></div>
                            <div className="flex space-x-3 justify-end">
                                <button onClick={cancelPaste} className="px-4 py-2 text-sm text-text-secondary">Cancel</button>
                                <button onClick={confirmPaste} className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm">Paste</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="p-2 bg-dark-surface border-t border-dark-border flex space-x-2 text-[10px] text-text-secondary italic items-center justify-center">
                <span>Deterministic Mode: Structured Content Only</span>
            </div>
        </div>
    );
}

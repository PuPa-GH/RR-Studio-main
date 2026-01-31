import { useStore } from '@/store/useStore';
import { Sparkles, Copy, FilePlus, AlertCircle, History, Bold, Italic, Underline, List, ListOrdered } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ReportPreview() {
    const { report, setReport, transcription, selectedTemplate, apiKeys, resetReportSession, macros, llmGlobalInstruction, selectedStagingModuleId } = useStore();
    const [isGenerating, setIsGenerating] = useState(false);
    const [showPasteConfirm, setShowPasteConfirm] = useState(false);
    const [pastedContent, setPastedContent] = useState('');
    // const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit'); // Removed viewMode, always edit
    const editorRef = useRef<HTMLDivElement>(null);

    const handleGenerateReport = async () => {
        setIsGenerating(true);
        try {
            const existingReport = report.trim();
            // Logic change: Removed FollowUpMode check
            const endpoint = `${API_URL}/api/generate-report`;

            const basePayload = {
                apiKey: apiKeys.llm,
                systemInstruction: llmGlobalInstruction
            };

            const payload = {
                ...basePayload,
                templateId: selectedTemplate?.id,
                transcription,
                stagingModuleId: selectedStagingModuleId, // Pass staging module ID for custom LLM config
            };

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await response.json();
            if (data.error) throw new Error(data.error);
            setReport(data.report);
            // setViewMode('preview'); // Removed viewMode switch
        } catch (error) {
            console.error(error);
            alert("Error generating report: " + error);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleCopyText = async () => {
        if (!report) return;
        try {
            await navigator.clipboard.writeText(report);
            alert("Report copied to clipboard!");
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
        const paste = e.clipboardData.getData('text');

        // Only show confirmation if pasting substantial content (>100 chars) and there's already content
        if (paste.length > 100 && report.trim().length > 0) {
            e.preventDefault();
            setPastedContent(paste);
            setShowPasteConfirm(true);
        }
    };

    const confirmPaste = () => {
        setReport(pastedContent);
        setShowPasteConfirm(false);
        setPastedContent('');
    };

    const cancelPaste = () => {
        setShowPasteConfirm(false);
        setPastedContent('');
    };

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
            {/* Header removed as requested, using floating overlay instead */}

            <div className="flex-1 relative p-4 bg-dark-panel min-h-0 overflow-hidden flex flex-col">
                {!report && (
                    <div className="absolute top-10 left-10 right-10 pointer-events-none text-gray-400 select-none z-10 text-left overflow-hidden">
                        <h2 className="text-lg font-bold text-gray-300 mb-2">
                            Template / Report Content
                        </h2>
                        <p className="text-base text-gray-400 leading-relaxed">
                            Paste a template or prior report here, or select from templates...
                        </p>
                    </div>
                )}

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

                <div className="flex-1 relative h-full overflow-hidden rounded-lg bg-white/5 shadow-inner">
                    <div
                        ref={editorRef}
                        contentEditable
                        onInput={(e) => setReport(e.currentTarget.innerHTML)}
                        className={`w-full h-full p-6 bg-transparent text-gray-100 border-none focus:outline-none overflow-y-auto font-sans text-base leading-relaxed transition-all whitespace-pre-wrap placeholder:text-gray-500 focus:ring-2 focus:ring-brand-primary`}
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
                                    // This is the simplest way to maintain contenteditable consistency
                                    document.execCommand('delete', false); // delete the last word? No, we need to delete the specific word length

                                    // More robust way: replace the word in the node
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

                {/* Paste Confirmation Dialog */}
                {showPasteConfirm && (
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 rounded-lg">
                        <div className="bg-dark-surface border border-dark-border rounded-xl p-6 max-w-md shadow-2xl">
                            <div className="flex items-start space-x-3 mb-4">
                                <AlertCircle className="text-yellow-500 flex-shrink-0 mt-1" size={24} />
                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-2">Replace Existing Content?</h3>
                                    <p className="text-sm text-text-secondary">
                                        You're about to paste new content. This will replace the current report in this column.
                                    </p>
                                    <p className="text-xs text-text-secondary mt-2">
                                        Pasted content: {pastedContent.length} characters
                                    </p>
                                </div>
                            </div>
                            <div className="flex space-x-3 justify-end">
                                <button
                                    onClick={cancelPaste}
                                    className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmPaste}
                                    className="px-4 py-2 bg-brand-primary hover:bg-blue-600 text-white rounded-lg font-medium transition-all text-sm"
                                >
                                    Paste Content
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Actions */}
            <div className="p-2 bg-dark-surface border-t border-dark-border flex space-x-2">
                <button
                    onClick={handleGenerateReport}
                    disabled={isGenerating}
                    className={`flex-[3] flex items-center justify-center text-white font-medium py-2 rounded-lg shadow-lg transition-all disabled:opacity-70 text-sm bg-brand-primary hover:bg-blue-600 shadow-blue-500/20`}
                >
                    <Sparkles size={16} className="mr-2" />
                    {isGenerating ? 'Generating...' : 'Generate Report'}
                </button>
            </div>
        </div>
    );
}

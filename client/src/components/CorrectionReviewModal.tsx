'use client';

import { X, Check, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface CorrectionReviewModalProps {
    originalText: string;
    correctedText: string;
    onClose: () => void;
    onApprove: (finalText: string) => void;
}

export default function CorrectionReviewModal({ originalText, correctedText, onClose, onApprove }: CorrectionReviewModalProps) {
    const [editedCorrection, setEditedCorrection] = useState(correctedText);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-dark-surface border border-dark-border rounded-lg shadow-xl w-[900px] h-[80vh] flex flex-col animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between p-4 border-b border-dark-border">
                    <h3 className="text-lg font-semibold text-text-primary">Review Corrections</h3>
                    <button onClick={onClose} className="text-text-secondary hover:text-text-primary">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 flex min-h-0">
                    {/* Left: Original */}
                    <div className="flex-1 flex flex-col border-r border-dark-border p-4 bg-dark-bg/50">
                        <h4 className="text-xs font-bold text-text-secondary uppercase mb-2">Original Transcript</h4>
                        <div className="flex-1 overflow-y-auto text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
                            {originalText}
                        </div>
                    </div>

                    {/* Right: AI Suggestion */}
                    <div className="flex-1 flex flex-col p-4 bg-dark-surface">
                        <h4 className="text-xs font-bold text-brand-primary uppercase mb-2 flex items-center">
                            AI Suggestions <span className="ml-2 text-[10px] font-normal normal-case text-text-secondary">(Edit below to refine)</span>
                        </h4>
                        <textarea
                            className="flex-1 w-full bg-white text-gray-900 p-4 rounded border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-primary resize-none font-sans text-sm leading-relaxed"
                            value={editedCorrection}
                            onChange={(e) => setEditedCorrection(e.target.value)}
                        />
                    </div>
                </div>

                <div className="p-4 border-t border-dark-border flex justify-end space-x-3 bg-dark-surface">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary"
                    >
                        Discard
                    </button>
                    <button
                        onClick={() => onApprove(editedCorrection)}
                        className="px-6 py-2 text-sm font-bold bg-green-600 text-white rounded hover:bg-green-700 flex items-center shadow-lg shadow-green-900/20"
                    >
                        <Check size={18} className="mr-2" />
                        Approve Changes
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

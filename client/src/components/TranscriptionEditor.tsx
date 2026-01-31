'use client';

import { useStore } from '@/store/useStore';
import { Mic, MicOff, Wand2, Check } from 'lucide-react';
import { useState } from 'react';
import CorrectionReviewModal from './CorrectionReviewModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function TranscriptionEditor() {
    const { transcription, setTranscription, isRecording, setIsRecording, apiKeys, macros } = useStore();
    const [isCorrecting, setIsCorrecting] = useState(false);
    const [reviewData, setReviewData] = useState<{ original: string; corrected: string } | null>(null);
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);

    // Audio Recording Logic
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            const chunks: Blob[] = [];

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunks.push(e.data);
            };

            recorder.onstop = async () => {
                const audioBlob = new Blob(chunks, { type: 'audio/webm' });
                await handleTranscribeAudio(audioBlob);
                stream.getTracks().forEach(track => track.stop()); // Stop mic
            };

            recorder.start();
            setMediaRecorder(recorder);
            setIsRecording(true);
        } catch (err) {
            console.error("Mic Error:", err);
            alert("Could not access microphone.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorder) {
            mediaRecorder.stop();
            setIsRecording(false);
            setMediaRecorder(null);
        }
    };

    const toggleRecording = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    const handleTranscribeAudio = async (audioBlob: Blob) => {
        setTranscription("Transcribing...");
        const formData = new FormData();
        formData.append('audio', audioBlob, 'recording.webm');
        formData.append('apiKey', apiKeys.stt || apiKeys.llm); // Use STT key, fallback to LLM

        try {
            const res = await fetch(`${API_URL}/api/transcribe`, {
                method: 'POST',
                // headers: { 'x-api-key': apiKeys.stt }, // Ideally send key here
                body: formData
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);

            const current = useStore.getState().transcription;
            setTranscription(current === "Transcribing..." ? data.text : current + " " + data.text);
        } catch (err: any) {
            console.error(err);
            alert("Transcription failed: " + err.message);
            setTranscription(""); // Clear loading state
        }
    };

    const handleCorrectTranscript = async () => {
        if (!transcription) return;
        setIsCorrecting(true);
        try {
            const response = await fetch(`${API_URL}/api/correct`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text: transcription,
                    apiKey: apiKeys.llm // Correction is an LLM task
                })
            });
            const data = await response.json();
            if (data.error) throw new Error(data.error);

            // Show Review Modal instead of setting directly
            setReviewData({ original: transcription, corrected: data.text });

        } catch (error) {
            console.error(error);
            alert("Error correcting transcript: " + error);
        } finally {
            setIsCorrecting(false);
        }
    };

    const handleApproveCorrection = (finalText: string) => {
        setTranscription(finalText);
        setReviewData(null);
    };

    return (
        <div className="flex-1 flex flex-col h-full bg-dark-bg">
            {reviewData && (
                <CorrectionReviewModal
                    originalText={reviewData.original}
                    correctedText={reviewData.corrected}
                    onClose={() => setReviewData(null)}
                    onApprove={handleApproveCorrection}
                />
            )}

            {/* Editor Area with Floating Placeholder */}
            <div className="flex-1 relative p-4 bg-dark-panel min-h-0">
                {/* Custom Floating Placeholder / Title Overlay */}
                {!transcription && (
                    <div className="absolute top-10 left-10 right-10 pointer-events-none text-gray-400 select-none z-10 overflow-hidden">
                        <h2 className="text-lg font-bold text-gray-300 mb-2 truncate italic">Interval changes</h2>
                        <p className="text-base text-gray-400 leading-relaxed">
                            Dictate or type new findings here (e.g., "Number 1 stable, new cyst in spleen").
                            Use the "Update Report" button in the right panel when you are ready to generate the combined report.
                        </p>
                    </div>
                )}



                <textarea
                    className="w-full h-full p-6 bg-white/5 text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary resize-none font-sans text-base leading-relaxed shadow-inner placeholder:text-gray-500"
                    value={transcription}
                    onChange={(e) => setTranscription(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                            const cursorPosition = e.currentTarget.selectionStart;
                            const textBeforeCursor = transcription.slice(0, cursorPosition);
                            const words = textBeforeCursor.split(/\s+/);
                            const lastWord = words[words.length - 1];

                            const macro = macros.find(m => m.abbreviation === lastWord);
                            if (macro) {
                                e.preventDefault();
                                const textAfterCursor = transcription.slice(cursorPosition);
                                const newText = textBeforeCursor.slice(0, -lastWord.length) + macro.fullText + (e.key === 'Enter' ? '\n' : ' ') + textAfterCursor;
                                setTranscription(newText);
                            }
                        }
                    }}
                />
            </div>

            {/* Bottom Actions Bar */}
            <div className="p-2 bg-dark-surface border-t border-dark-border space-y-2">
                <div className="flex items-center space-x-2">
                    <button
                        onClick={toggleRecording}
                        className={`p-2 rounded-lg transition-all flex items-center justify-center ${isRecording
                            ? 'bg-red-500/20 text-red-500 animate-pulse border border-red-500/50'
                            : 'bg-brand-primary text-white hover:bg-blue-600 shadow-lg shadow-blue-500/20'
                            }`}
                        title="Start/Stop Dictation"
                    >
                        {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
                    </button>

                    <button
                        onClick={handleCorrectTranscript}
                        disabled={isCorrecting || !transcription}
                        className="flex-1 flex items-center justify-center text-sm font-medium bg-dark-border/50 text-text-primary border border-dark-border py-2 rounded-lg hover:bg-dark-border hover:text-white transition-all disabled:opacity-50"
                    >
                        <Wand2 size={16} className="mr-2 text-purple-400" />
                        {isCorrecting ? 'Correcting...' : 'Correct Transcript'}
                    </button>
                </div>
            </div>
        </div>
    );
}

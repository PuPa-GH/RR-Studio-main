'use client';

import { useState, useRef } from 'react';
import { X, Upload, FileText } from 'lucide-react';
import { useStore } from '@/store/useStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface UploadModalProps {
    onClose: () => void;
    onUploadSuccess: () => void;
}

export default function UploadModal({ onClose, onUploadSuccess }: UploadModalProps) {
    const { modalities } = useStore();
    const [file, setFile] = useState<File | null>(null);
    const [modality, setModality] = useState(modalities[0] || 'CT');
    const [gender, setGender] = useState<'Both' | 'Male' | 'Female'>('Both');
    const [contrast, setContrast] = useState<'Plain' | 'Contrast' | ''>('');
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setIsUploading(true);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('modality', modality);
        formData.append('gender', gender);
        if (contrast) formData.append('contrast', contrast);

        try {
            const res = await fetch(`${API_URL}/api/templates/upload`, {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);

            alert("Template uploaded successfully!");
            onUploadSuccess();
        } catch (err: any) {
            console.error(err);
            alert("Failed to upload: " + err.message);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-dark-surface border border-dark-border rounded-lg shadow-xl w-[400px] flex flex-col animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between p-4 border-b border-dark-border">
                    <h3 className="text-lg font-semibold text-text-primary">Upload Template</h3>
                    <button onClick={onClose} className="text-text-secondary hover:text-text-primary">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    {/* File Drop Area */}
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-dark-border rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:border-brand-primary hover:bg-dark-bg transition-all"
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept=".docx"
                            className="hidden"
                        />
                        <FileText size={32} className="text-token-text-tertiary mb-2" />
                        <span className="text-sm text-text-secondary font-medium">
                            {file ? file.name : "Click to select .docx file"}
                        </span>
                    </div>

                    {/* Modality Select */}
                    <div>
                        <label className="block text-xs text-text-secondary mb-1">Category / Modality</label>
                        <select
                            className="w-full bg-dark-bg border border-dark-border rounded p-2 text-sm text-text-primary focus:outline-none focus:border-brand-primary"
                            value={modality}
                            onChange={(e) => setModality(e.target.value)}
                        >
                            {modalities.map(m => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>

                    {/* Gender Select */}
                    <div>
                        <label className="block text-xs text-text-secondary mb-1">Gender Applicability</label>
                        <select
                            className="w-full bg-dark-bg border border-dark-border rounded p-2 text-sm text-text-primary focus:outline-none focus:border-brand-primary"
                            value={gender}
                            onChange={(e) => setGender(e.target.value as 'Both' | 'Male' | 'Female')}
                        >
                            <option value="Both">Both / Neutral</option>
                            <option value="Male">Male Only</option>
                            <option value="Female">Female Only</option>
                        </select>
                    </div>

                    {/* Contrast Select */}
                    <div>
                        <label className="block text-xs text-text-secondary mb-1">Contrast Type</label>
                        <select
                            className="w-full bg-dark-bg border border-dark-border rounded p-2 text-sm text-text-primary focus:outline-none focus:border-brand-primary"
                            value={contrast}
                            onChange={(e) => setContrast(e.target.value as 'Plain' | 'Contrast' | '')}
                        >
                            <option value="">Not Specified</option>
                            <option value="Plain">Plain (Non-Contrast)</option>
                            <option value="Contrast">Contrast Enhanced</option>
                        </select>
                    </div>
                </div>

                <div className="p-4 border-t border-dark-border flex justify-end space-x-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleUpload}
                        disabled={!file || isUploading}
                        className="px-4 py-2 text-sm font-medium bg-brand-primary text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                        {isUploading ? 'Uploading...' : 'Upload'}
                    </button>
                </div>
            </div>
        </div>
    );
}

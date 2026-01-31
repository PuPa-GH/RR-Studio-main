'use client';

import { useState } from 'react';
import { Template } from '@/store/useStore';
import { X, Save } from 'lucide-react';

interface EditTemplateModalProps {
    template: Template;
    onClose: () => void;
    onSave: (template: Template) => void;
}

export default function EditTemplateModal({ template, onClose, onSave }: EditTemplateModalProps) {
    const [content, setContent] = useState(template.content);
    const [title, setTitle] = useState(template.title);
    const [gender, setGender] = useState<'Both' | 'Male' | 'Female'>(template.gender || 'Both');
    const [oncologyInstructions, setOncologyInstructions] = useState(template.oncologyInstructions || '');

    const handleSave = () => {
        onSave({ ...template, title, content, gender, oncologyInstructions });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-dark-surface border border-dark-border rounded-lg shadow-xl w-[900px] h-[80vh] flex flex-col animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between p-4 border-b border-dark-border">
                    <h3 className="text-lg font-semibold text-text-primary">Edit Template</h3>
                    <button onClick={onClose} className="text-text-secondary hover:text-text-primary">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-4 flex-1 flex flex-col space-y-4 overflow-hidden">
                    <div>
                        <label className="block text-xs text-text-secondary mb-1">Title</label>
                        <input
                            type="text"
                            className="w-full bg-dark-bg border border-dark-border rounded p-2 text-sm text-text-primary focus:outline-none focus:border-brand-primary"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-xs text-text-secondary mb-1">Gender</label>
                        <select
                            className="w-full bg-dark-bg border border-dark-border rounded p-2 text-sm text-text-primary focus:outline-none focus:border-brand-primary"
                            value={gender}
                            onChange={(e) => setGender(e.target.value as any)}
                        >
                            <option value="Both">Both / Neutral</option>
                            <option value="Male">Male Only</option>
                            <option value="Female">Female Only</option>
                        </select>
                    </div>

                    {/* Oncology Specific Instructions */}
                    <div>
                        <label className="block text-xs text-text-secondary mb-1">Oncology API Instructions (Optional)</label>
                        <textarea
                            className="w-full h-24 bg-dark-bg border border-dark-border rounded p-2 text-sm text-text-primary focus:outline-none focus:border-brand-primary placeholder:text-text-secondary/30"
                            placeholder="Specific system instructions for LLM generation when in Oncology Mode (e.g., 'Use bullet points for Larynx findings...')"
                            value={oncologyInstructions}
                            onChange={(e) => setOncologyInstructions(e.target.value)}
                        />
                    </div>

                    <div className="flex-1 flex flex-col min-h-0">
                        <label className="block text-xs text-text-secondary mb-1">Template Content</label>
                        <textarea
                            className="flex-1 bg-dark-bg border border-dark-border rounded p-4 text-sm text-text-primary focus:outline-none focus:border-brand-primary font-mono resize-none leading-relaxed"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                        />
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
                        onClick={handleSave}
                        className="px-4 py-2 text-sm font-medium bg-brand-primary text-white rounded hover:bg-blue-600 flex items-center"
                    >
                        <Save size={16} className="mr-2" />
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}

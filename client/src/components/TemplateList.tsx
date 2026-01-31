'use client';

import { useStore, Template } from '@/store/useStore';
import { Plus, Search, Trash2, Edit, Upload } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import EditTemplateModal from './EditTemplateModal';
import UploadModal from './UploadModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface TemplateListProps {
    selectedTagFilters?: string[];
}

export default function TemplateList({ selectedTagFilters = [] }: TemplateListProps) {
    const { templates, fetchTemplates, selectedTemplate, selectTemplate, selectedModality, deleteTemplate, selectedGenderFilter, setGenderFilter, selectedContrastFilter, setContrastFilter } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    useEffect(() => {
        fetchTemplates();
    }, [fetchTemplates]);

    const filteredTemplates = templates.filter(t => {
        // Existing filters
        const matchesModality = !selectedModality || t.modality === selectedModality;
        const matchesGender = !selectedGenderFilter || selectedGenderFilter === 'All' ||
            t.gender === selectedGenderFilter ||
            (selectedGenderFilter !== 'Both' && t.gender === 'Both') ||
            (!t.gender);
        const matchesContrast = !selectedContrastFilter || selectedContrastFilter === 'All' ||
            t.contrast === selectedContrastFilter ||
            (!t.contrast);
        const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase());

        // Tag filter: if no tags selected, show all; otherwise check if template has ANY of the selected tags
        const matchesTags = selectedTagFilters.length === 0 ||
            (t.tags && t.tags.some(tag => selectedTagFilters.includes(tag)));

        return matchesModality && matchesGender && matchesContrast && matchesSearch && matchesTags;
    });

    const totalTemplates = templates.filter(t =>
        (!selectedModality || t.modality === selectedModality) &&
        (!selectedGenderFilter || selectedGenderFilter === 'All' ||
            t.gender === selectedGenderFilter ||
            (selectedGenderFilter !== 'Both' && t.gender === 'Both') ||
            (!t.gender)) &&
        (!selectedContrastFilter || selectedContrastFilter === 'All' ||
            t.contrast === selectedContrastFilter ||
            (!t.contrast))
    ).length;

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm("Are you sure you want to delete this template?")) return;

        try {
            const res = await fetch(`${API_URL}/api/templates/${id}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.error) throw new Error(data.error);

            deleteTemplate(id);
        } catch (err: any) {
            console.error(err);
            alert("Failed to delete template: " + err.message);
        }
    };

    const handleSaveTemplate = async (updatedTemplate: Template) => {
        // Optimistic update handled by fetchTemplates or store update?
        // Let's just update store via fetch for consistency or manual update
        setEditingTemplate(null);

        try {
            await fetch(`${API_URL}/api/templates/${updatedTemplate.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedTemplate)
            });
            fetchTemplates(); // Refresh list
        } catch (e) {
            console.error("Failed to save template to backend", e);
            alert("Failed to save changes");
        }
    };

    return (
        <div className="flex-1 flex flex-col min-h-0 bg-dark-surface">
            {editingTemplate && (
                <EditTemplateModal
                    template={editingTemplate}
                    onClose={() => setEditingTemplate(null)}
                    onSave={handleSaveTemplate}
                />
            )}

            {isUploadModalOpen && (
                <UploadModal
                    onClose={() => setIsUploadModalOpen(false)}
                    onUploadSuccess={() => {
                        setIsUploadModalOpen(false);
                        fetchTemplates();
                    }}
                />
            )}

            <div className="px-4 pt-4 pb-2 space-y-3">
                <button
                    onClick={() => setIsUploadModalOpen(true)}
                    className="w-full flex items-center justify-center space-x-2 bg-dark-bg border border-dark-border hover:border-brand-secondary text-text-primary py-2 rounded text-sm transition-colors"
                >
                    <Upload size={16} />
                    <span>Upload Template (.docx)</span>
                </button>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-text-secondary" />
                    <input
                        type="text"
                        placeholder="Search templates..."
                        className="w-full pl-9 pr-3 py-2 text-sm bg-dark-bg border border-dark-border rounded text-text-primary placeholder-text-secondary focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Template Count */}
            {selectedTagFilters.length > 0 && (
                <div className="px-4 py-2 text-xs text-text-secondary">
                    <span className="font-medium text-brand-primary">{filteredTemplates.length}</span> of <span className="font-medium">{totalTemplates}</span> templates
                </div>
            )}

            <div className="flex-1 overflow-y-auto mt-2 px-2">
                {filteredTemplates.length === 0 && (
                    <div className="text-xs text-text-secondary text-center py-8">
                        {templates.length === 0 ? "Loading or No Templates..." : "No matching templates found"}
                    </div>
                )}
                <div className="space-y-1">
                    {filteredTemplates.map((template) => (
                        <div
                            key={template.id}
                            className={`group flex items-center justify-between p-3 rounded-md cursor-pointer transition-all ${selectedTemplate?.id === template.id
                                ? 'bg-dark-bg border border-dark-border border-l-4 border-l-brand-primary'
                                : 'text-text-secondary hover:bg-dark-bg hover:text-text-primary border border-transparent'
                                }`}
                        >
                            <div className="flex-1 min-w-0" onClick={() => selectTemplate(template)}>
                                <div className="flex items-center justify-between mb-0.5">
                                    <span className={`text-sm block truncate ${selectedTemplate?.id === template.id ? 'text-text-primary font-medium' : ''}`}>
                                        {template.title}
                                    </span>
                                    {template.gender && template.gender !== 'Both' && (
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded ml-2 ${template.gender === 'Male' ? 'bg-blue-500/10 text-blue-400' : 'bg-pink-500/10 text-pink-400'
                                            }`}>
                                            {template.gender}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="hidden group-hover:flex items-center space-x-1 pl-2">
                                <button
                                    onClick={(e) => { e.stopPropagation(); setEditingTemplate(template); }}
                                    className="p-1 text-text-secondary hover:text-brand-primary transition-colors"
                                    title="Edit Template"
                                >
                                    <Edit size={14} />
                                </button>
                                <button
                                    onClick={(e) => handleDelete(template.id, e)}
                                    className="p-1 text-text-secondary hover:text-red-400 transition-colors"
                                    title="Delete Template"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

import { useStore, Macro } from '@/store/useStore';
import { X, Plus, Trash2, Edit2, Save, Search } from 'lucide-react';
import { useState, useEffect } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface MacrosManagerProps {
    onClose: () => void;
}

export default function MacrosManager({ onClose }: MacrosManagerProps) {
    const { macros, fetchMacros, addMacro: storeAddMacro, updateMacro: storeUpdateMacro, deleteMacro: storeDeleteMacro } = useStore();

    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({ abbreviation: '', fullText: '' });
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchMacros();
    }, [fetchMacros]);

    // Filter and Sort Macros
    const filteredMacros = macros
        .filter(m =>
            m.abbreviation.toLowerCase().includes(searchQuery.toLowerCase()) ||
            m.fullText.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .sort((a, b) => a.abbreviation.localeCompare(b.abbreviation));

    const handleSave = async () => {
        if (!formData.abbreviation || !formData.fullText) return alert("All fields required");

        if (editingId) {
            // Update
            await storeUpdateMacro(editingId, formData);
            setEditingId(null);
            setFormData({ abbreviation: '', fullText: '' });
        } else {
            // Create
            // Pass the partial formData; store handles the ID generation via API response
            // Type cast if necessary, or ensure useStore accepts Omit<Macro, 'id'>
            // Based on useStore, it takes 'macro', but server generates ID. 
            // We'll pass formData as any or updated interface if needed.
            // Actually, storeAddMacro expects 'macro', but it stringifies it.
            // Let's check if we need to pass a fake ID or if backend handles it.
            // Backend handles it.
            await storeAddMacro(formData as any);
            setFormData({ abbreviation: '', fullText: '' });
        }
    };

    const handleEdit = (macro: Macro) => {
        setEditingId(macro.id);
        setFormData({ abbreviation: macro.abbreviation, fullText: macro.fullText });
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this macro?")) return;
        try {
            await storeDeleteMacro(id);
            if (editingId === id) {
                setEditingId(null);
                setFormData({ abbreviation: '', fullText: '' });
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setFormData({ abbreviation: '', fullText: '' });
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-dark-surface border border-dark-border w-full max-w-5xl rounded-xl shadow-2xl flex flex-col h-[85vh] overflow-hidden">

                {/* Header */}
                <div className="p-4 border-b border-dark-border flex items-center justify-between bg-dark-bg shrink-0">
                    <h2 className="text-lg font-semibold text-white">Manage Text Macros</h2>
                    <button onClick={onClose} className="text-text-secondary hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Left Column: List */}
                    <div className="w-1/3 border-r border-dark-border flex flex-col bg-dark-surface shrink-0">
                        {/* Search Bar */}
                        <div className="p-3 border-b border-dark-border bg-dark-bg">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={16} />
                                <input
                                    type="text"
                                    placeholder="Search macros..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-dark-surface border border-dark-border rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-brand-primary placeholder:text-text-secondary/50"
                                />
                            </div>
                        </div>

                        {/* Scrollable List */}
                        <div className="flex-1 overflow-y-auto p-2 space-y-2">
                            {filteredMacros.length === 0 && <p className="text-text-secondary text-sm text-center mt-10">No macros found.</p>}
                            {filteredMacros.map(m => (
                                <div key={m.id} className="p-3 bg-dark-bg rounded-lg border border-dark-border flex items-center justify-between group hover:border-brand-primary transition-all">
                                    <div className="min-w-0">
                                        <span className="font-bold text-brand-primary block truncate">{m.abbreviation}</span>
                                        <span className="text-xs text-text-secondary truncate block">{m.fullText}</span>
                                    </div>
                                    <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                                        <button onClick={() => handleEdit(m)} className="p-1 hover:text-blue-400 text-text-secondary">
                                            <Edit2 size={14} />
                                        </button>
                                        <button onClick={() => handleDelete(m.id)} className="p-1 hover:text-red-400 text-text-secondary">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right Column: Form */}
                    <div className="w-2/3 p-6 bg-dark-surface flex flex-col space-y-4">
                        {/* Title Removed as requested */}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-text-secondary">Abbreviation (trigger)</label>
                            <input
                                className="w-full max-w-[200px] bg-dark-bg border border-dark-border p-3 rounded-lg text-white focus:outline-none focus:border-brand-primary transition-colors font-mono"
                                placeholder="e.g. LLL"
                                value={formData.abbreviation}
                                onChange={e => setFormData({ ...formData, abbreviation: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2 flex-1 flex flex-col min-h-0">
                            <label className="text-sm font-medium text-text-secondary">Expansion (full text)</label>
                            <textarea
                                className="w-full flex-1 p-4 bg-dark-bg border border-dark-border rounded-lg text-white focus:outline-none focus:border-brand-primary resize-none leading-relaxed text-base font-sans"
                                placeholder="e.g. Left Lower Lobe"
                                value={formData.fullText}
                                onChange={e => setFormData({ ...formData, fullText: e.target.value })}
                            />
                        </div>

                        <div className="flex space-x-3 pt-2 shrink-0">
                            <button
                                onClick={handleSave}
                                className="flex-1 bg-brand-primary text-white py-3 rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center justify-center text-sm uppercase tracking-wide"
                            >
                                <Save size={18} className="mr-2" />
                                {editingId ? 'Update Macro' : 'Create Macro'}
                            </button>
                            {editingId && (
                                <button
                                    onClick={handleCancelEdit}
                                    className="px-6 py-3 border border-dark-border text-text-secondary rounded-lg hover:text-white transition-colors text-sm uppercase tracking-wide"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

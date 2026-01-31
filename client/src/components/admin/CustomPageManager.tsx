'use client';

import React, { useState, useEffect } from 'react';
import { useStore, CustomPage } from '@/store/useStore';
import {
    Plus, Save, Trash2, Edit2, Link as LinkIcon,
    FileText, Calendar, Search, ChevronRight,
    ArrowLeft, Globe, AlertCircle, Activity,
    Layout, Image as ImageIcon, Layers, Upload
} from 'lucide-react';
import axios from 'axios';
import RichTextEditor from '@/components/RichTextEditor';

export default function CustomPageManager() {
    const { customPages, fetchCustomPages, addCustomPage, updateCustomPage, deleteCustomPage } = useStore();
    const [selectedPage, setSelectedPage] = useState<CustomPage | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTabId, setActiveTabId] = useState<string | null>(null);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

    const handleImageUpload = async (file: File): Promise<string | null> => {
        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await axios.post(`${API_URL}/api/upload-image`, formData);
            return `${API_URL}${res.data.url}`;
        } catch (err) {
            console.error("Image upload failed", err);
            alert("Image upload failed");
            return null;
        }
    };

    useEffect(() => {
        fetchCustomPages();
    }, [fetchCustomPages]);

    // Reset active tab when page changes
    useEffect(() => {
        if (selectedPage?.type === 'tabs' && selectedPage.tabs && selectedPage.tabs.length > 0 && !activeTabId) {
            setActiveTabId(selectedPage.tabs[0].id);
        }
    }, [selectedPage]);

    const handleCreatePage = async () => {
        const title = prompt('Enter page title:');
        if (!title) return;

        const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]/g, '');
        await addCustomPage({
            title,
            slug,
            content: '# ' + title + '\n\nStart writing your page content here...',
            type: 'article',
            cards: [],
            tabs: []
        });
    };

    const handleSave = async () => {
        if (!selectedPage) return;
        setIsSaving(true);
        try {
            await updateCustomPage(selectedPage.id, {
                title: selectedPage.title,
                slug: selectedPage.slug,
                content: selectedPage.content,
                type: selectedPage.type || 'article',
                cards: selectedPage.cards || [],
                tabs: selectedPage.tabs || []
            });
            alert('Page saved successfully!');
        } catch (error) {
            alert('Error saving page.');
        } finally {
            setIsSaving(false);
        }
    };

    const filteredPages = customPages.filter(p =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.slug.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex h-full bg-[#0A0C10] overflow-hidden">
            {/* Sidebar List */}
            <div className="w-80 border-r border-white/5 bg-black/20 flex flex-col shrink-0">
                <div className="p-6 border-b border-white/5 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="font-bold text-white flex items-center gap-2">
                            <FileText size={18} className="text-brand-primary" />
                            Site Pages
                        </h2>
                        <button
                            onClick={handleCreatePage}
                            className="p-1.5 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white rounded-lg transition-all"
                            title="Create New Page"
                        >
                            <Plus size={16} />
                        </button>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                        <input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Find a page..."
                            className="w-full bg-black border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:border-brand-primary outline-none"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide">
                    {filteredPages.map(page => (
                        <button
                            key={page.id}
                            onClick={() => { setSelectedPage(page); setActiveTabId(null); }}
                            className={`w-full group p-4 rounded-2xl border text-left transition-all ${selectedPage?.id === page.id ? 'bg-brand-primary border-brand-primary shadow-lg shadow-brand-primary/20' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
                        >
                            <div className="flex items-center justify-between mb-1">
                                <h3 className={`font-bold text-sm line-clamp-1 ${selectedPage?.id === page.id ? 'text-white' : 'text-gray-200'}`}>{page.title}</h3>
                                <ChevronRight size={14} className={selectedPage?.id === page.id ? 'text-white' : 'text-gray-600'} />
                            </div>
                            <div className={`text-[10px] flex items-center gap-1 font-medium ${selectedPage?.id === page.id ? 'text-white/60' : 'text-gray-500'}`}>
                                <LinkIcon size={10} />
                                /pages/{page.slug}
                            </div>
                        </button>
                    ))}
                    {filteredPages.length === 0 && (
                        <div className="text-center py-12 opacity-30">
                            <FileText size={32} className="mx-auto mb-2" />
                            <p className="text-xs">No pages found</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Editor Area */}
            <div className="flex-1 flex flex-col overflow-hidden bg-black">
                {!selectedPage ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30">
                        <Globe size={64} className="mb-4" />
                        <h3 className="text-lg font-bold">Page Editor</h3>
                        <p className="text-sm">Select a page from the sidebar to start editing</p>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-300">
                        {/* Editor Header */}
                        <div className="h-20 border-b border-white/5 px-8 flex items-center justify-between shrink-0 bg-black/40 backdrop-blur-md">
                            <div className="flex items-center gap-6">
                                <button onClick={() => setSelectedPage(null)} className="p-2 hover:bg-white/5 rounded-full text-gray-500 hover:text-white transition-all">
                                    <ArrowLeft size={20} />
                                </button>
                                <div>
                                    <input
                                        value={selectedPage.title}
                                        onChange={(e) => setSelectedPage({ ...selectedPage, title: e.target.value })}
                                        className="bg-transparent text-xl font-black text-white focus:outline-none border-b border-transparent focus:border-brand-primary/30"
                                    />
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[10px] font-bold text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded uppercase tracking-wider">Public Route</span>
                                        <span className="text-[10px] text-gray-500 font-medium">/pages/{selectedPage.slug}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => deleteCustomPage(selectedPage.id).then(() => setSelectedPage(null))}
                                    className="p-2.5 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                                    title="Delete Page"
                                >
                                    <Trash2 size={20} />
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="bg-brand-primary hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-brand-primary/20 transition-all"
                                >
                                    {isSaving ? <Activity className="animate-spin" size={16} /> : <Save size={16} />}
                                    Update Page
                                </button>
                            </div>
                        </div>

                        {/* Editor Body */}
                        <div className="flex-1 flex overflow-hidden p-8 gap-8">
                            {/* Settings Sidebar */}
                            <div className="w-64 space-y-6 shrink-0">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] block">URL Slug</label>
                                    <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-400">
                                        <span className="opacity-50">/pages/</span>
                                        <input
                                            value={selectedPage.slug}
                                            onChange={(e) => setSelectedPage({ ...selectedPage, slug: e.target.value.toLowerCase().replace(/ /g, '-') })}
                                            className="bg-transparent text-white focus:outline-none flex-1"
                                        />
                                    </div>
                                </div>
                                <div className="p-4 bg-brand-primary/5 border border-brand-primary/10 rounded-2xl flex items-start gap-3">
                                    <AlertCircle size={16} className="text-brand-primary shrink-0 mt-0.5" />
                                    <p className="text-[10px] text-gray-400 leading-relaxed font-medium">
                                        Changing the slug will break any existing links pointing to this page.
                                    </p>
                                </div>
                                <div className="pt-4 border-t border-white/5 space-y-2">
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] block">Last Modified</label>
                                    <div className="flex items-center gap-2 text-xs text-gray-400">
                                        <Calendar size={14} />
                                        {new Date(selectedPage.updatedAt).toLocaleDateString()}
                                    </div>
                                </div>

                                {/* Page Layout Switch */}
                                <div className="pt-4 border-t border-white/5 space-y-2">
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] block">Page Layout</label>
                                    <div className="grid grid-cols-2 gap-2 bg-white/5 p-1 rounded-xl border border-white/10">
                                        <button
                                            onClick={() => setSelectedPage({ ...selectedPage, type: 'article' })}
                                            className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${(!selectedPage.type || selectedPage.type === 'article') ? 'bg-brand-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                                        >
                                            Article
                                        </button>
                                        <button
                                            onClick={() => setSelectedPage({ ...selectedPage, type: 'gallery' })}
                                            className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${selectedPage.type === 'gallery' ? 'bg-brand-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                                        >
                                            Card Gallery
                                        </button>
                                        <button
                                            onClick={() => setSelectedPage({ ...selectedPage, type: 'tabs' })}
                                            className={`col-span-2 px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${selectedPage.type === 'tabs' ? 'bg-brand-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                                        >
                                            <Layers size={14} /> Tabbed Content
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Main Content Area */}
                            {(!selectedPage.type || selectedPage.type === 'article') ? (
                                // ARTICLE EDITOR
                                <div className="flex-1 flex flex-col bg-[#F9FAFB] rounded-3xl border border-white/10 overflow-hidden text-black transition-colors duration-500">
                                    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-white">
                                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Rich Text Content</span>
                                        <div className="flex gap-2">
                                            <div className="w-2 h-2 rounded-full bg-red-500/50" />
                                            <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
                                            <div className="w-2 h-2 rounded-full bg-green-500/50" />
                                        </div>
                                    </div>
                                    <RichTextEditor
                                        value={selectedPage.content}
                                        onChange={(val: string) => setSelectedPage({ ...selectedPage, content: val })}
                                        placeholder="Start writing your page content..."
                                        height="100%"
                                        backgroundColor="#F9FAFB"
                                    />
                                </div>
                            ) : selectedPage.type === 'tabs' ? (
                                // TAB EDITOR
                                <div className="flex-1 flex flex-col bg-[#F9FAFB] rounded-3xl border border-white/10 overflow-hidden text-black">
                                    {/* Tab Headers Editor */}
                                    <div className="bg-white border-b border-gray-200 p-2 overflow-x-auto selection:bg-brand-primary/20">
                                        <div className="flex items-center gap-2">
                                            {(selectedPage.tabs || []).map(tab => (
                                                <div key={tab.id} className="group relative flex-shrink-0">
                                                    <input
                                                        value={tab.title}
                                                        onChange={(e) => setSelectedPage({ ...selectedPage, tabs: selectedPage.tabs!.map(t => t.id === tab.id ? { ...t, title: e.target.value } : t) })}
                                                        className={`w-32 px-4 py-2 rounded-lg text-xs font-bold border-2 outline-none transition-all ${activeTabId === tab.id ? 'bg-brand-primary/10 border-brand-primary text-brand-primary' : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300'}`}
                                                        onClick={() => setActiveTabId(tab.id)}
                                                        placeholder="Tab Name"
                                                    />
                                                    <button
                                                        onClick={() => {
                                                            const newTabs = selectedPage.tabs!.filter(t => t.id !== tab.id);
                                                            setSelectedPage({ ...selectedPage, tabs: newTabs });
                                                            if (activeTabId === tab.id && newTabs.length > 0) setActiveTabId(newTabs[0].id);
                                                        }}
                                                        className="absolute -top-1 -right-1 bg-white text-gray-400 hover:text-red-500 rounded-full p-0.5 shadow-sm border border-gray-200 opacity-0 group-hover:opacity-100 transition-opacity"
                                                        title="Delete Tab"
                                                    >
                                                        <Trash2 size={10} />
                                                    </button>
                                                </div>
                                            ))}
                                            <button
                                                onClick={() => {
                                                    const newId = Date.now().toString();
                                                    const newTabs = [...(selectedPage.tabs || []), { id: newId, title: 'New Tab', content: '', order: (selectedPage.tabs?.length || 0) }];
                                                    setSelectedPage({ ...selectedPage, tabs: newTabs });
                                                    setActiveTabId(newId);
                                                }}
                                                className="px-3 py-2 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700 text-xs font-bold transition-all flex gap-1 whitespace-nowrap items-center"
                                            >
                                                <Plus size={14} /> Add Tab
                                            </button>
                                        </div>
                                    </div>

                                    {/* Tab Content Editor */}
                                    {(selectedPage.tabs || []).find(t => t.id === activeTabId) ? (
                                        <RichTextEditor
                                            value={(selectedPage.tabs || []).find(t => t.id === activeTabId)?.content || ''}
                                            onChange={(val: string) => setSelectedPage({
                                                ...selectedPage,
                                                tabs: selectedPage.tabs!.map(t => t.id === activeTabId ? { ...t, content: val } : t)
                                            })}
                                            placeholder={`Start writing content for tab: ${(selectedPage.tabs || []).find(t => t.id === activeTabId)?.title}...`}
                                            height="100%"
                                            backgroundColor="#F9FAFB"
                                        />
                                    ) : (
                                        <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                                            <Layers size={48} className="mb-4 opacity-50" />
                                            <p className="text-sm font-medium">Select or create a tab to add content.</p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                // GALLERY EDITOR
                                <div className="flex-1 flex flex-col bg-[#0D1117] rounded-3xl border border-white/10 overflow-hidden transition-colors duration-500">
                                    <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-black/40">
                                        <div className="flex items-center gap-3">
                                            <Layout size={16} className="text-brand-primary" />
                                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Gallery Cards</span>
                                            <span className="bg-white/10 text-white text-[10px] px-2 py-0.5 rounded-full">{(selectedPage.cards || []).length} items</span>
                                        </div>
                                        <button
                                            onClick={() => setSelectedPage({ ...selectedPage, cards: [...(selectedPage.cards || []), { id: Date.now().toString(), title: 'New Item', description: 'Description here...' }] })}
                                            className="flex items-center gap-2 px-3 py-1.5 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white rounded-lg transition-all text-xs font-bold"
                                        >
                                            <Plus size={14} /> Add Card
                                        </button>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                                        {(selectedPage.cards || []).map((card, idx) => (
                                            <div key={card.id} className="bg-white/5 border border-white/5 rounded-xl p-4 flex gap-6 group relative hover:border-white/10 transition-all hover:bg-white/[0.07]">
                                                {/* Image Area */}
                                                <div className="w-48 space-y-3 shrink-0">
                                                    <div className="h-32 bg-black rounded-lg border border-white/10 overflow-hidden relative group/image">
                                                        {card.imageUrl ? (
                                                            <img src={card.imageUrl} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex flex-col items-center justify-center text-gray-700 gap-2">
                                                                <ImageIcon size={24} />
                                                                <span className="text-[10px]">No Image</span>
                                                            </div>
                                                        )}
                                                        <div className="absolute inset-0 bg-black/80 opacity-0 group-hover/image:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                                            <label className="cursor-pointer flex flex-col items-center gap-1 text-white hover:text-brand-primary transition-colors">
                                                                <Upload size={16} />
                                                                <span className="text-[10px] font-bold">Upload</span>
                                                                <input
                                                                    type="file"
                                                                    className="hidden"
                                                                    accept="image/*"
                                                                    onChange={async (e) => {
                                                                        if (e.target.files?.[0]) {
                                                                            const url = await handleImageUpload(e.target.files[0]);
                                                                            if (url) {
                                                                                setSelectedPage({ ...selectedPage, cards: selectedPage.cards!.map(c => c.id === card.id ? { ...c, imageUrl: url } : c) });
                                                                            }
                                                                        }
                                                                    }}
                                                                />
                                                            </label>
                                                            <div className="w-full px-2">
                                                                <input
                                                                    value={card.imageUrl || ''}
                                                                    onChange={(e) => setSelectedPage({ ...selectedPage, cards: selectedPage.cards!.map(c => c.id === card.id ? { ...c, imageUrl: e.target.value } : c) })}
                                                                    placeholder="Or paste URL..."
                                                                    className="w-full bg-white/10 text-[10px] text-white px-2 py-1 rounded border border-white/10 outline-none text-center placeholder:text-gray-500"
                                                                    onClick={(e) => e.stopPropagation()}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Text Fields */}
                                                <div className="flex-1 space-y-3">
                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div className="space-y-1">
                                                            <label className="text-[10px] uppercase text-gray-600 font-bold tracking-wider">Title</label>
                                                            <input
                                                                value={card.title}
                                                                onChange={(e) => setSelectedPage({ ...selectedPage, cards: selectedPage.cards!.map(c => c.id === card.id ? { ...c, title: e.target.value } : c) })}
                                                                className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm font-bold text-white focus:border-brand-primary outline-none transition-colors"
                                                                placeholder="e.g. John Doe"
                                                            />
                                                        </div>
                                                        <div className="space-y-1">
                                                            <label className="text-[10px] uppercase text-gray-600 font-bold tracking-wider">Subtitle</label>
                                                            <input
                                                                value={card.subtitle || ''}
                                                                onChange={(e) => setSelectedPage({ ...selectedPage, cards: selectedPage.cards!.map(c => c.id === card.id ? { ...c, subtitle: e.target.value } : c) })}
                                                                className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-gray-400 focus:border-brand-primary outline-none transition-colors"
                                                                placeholder="e.g. Senior Radiologist"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="space-y-1">
                                                        <label className="text-[10px] uppercase text-gray-600 font-bold tracking-wider">Description</label>
                                                        <textarea
                                                            value={card.description}
                                                            onChange={(e) => setSelectedPage({ ...selectedPage, cards: selectedPage.cards!.map(c => c.id === card.id ? { ...c, description: e.target.value } : c) })}
                                                            className="w-full h-20 bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-gray-300 focus:border-brand-primary outline-none resize-none transition-colors"
                                                            placeholder="Enter biography or details..."
                                                        />
                                                    </div>

                                                    <div className="space-y-1">
                                                        <label className="text-[10px] uppercase text-gray-600 font-bold tracking-wider">Link (Optional)</label>
                                                        <div className="flex items-center gap-2 bg-black border border-white/10 rounded-lg px-3 py-1.5 focus-within:border-brand-primary transition-colors">
                                                            <LinkIcon size={12} className="text-gray-500" />
                                                            <input
                                                                value={card.url || ''}
                                                                onChange={(e) => setSelectedPage({ ...selectedPage, cards: selectedPage.cards!.map(c => c.id === card.id ? { ...c, url: e.target.value } : c) })}
                                                                className="flex-1 bg-transparent text-xs text-gray-300 outline-none placeholder:text-gray-600"
                                                                placeholder="https://..."
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={() => setSelectedPage({ ...selectedPage, cards: selectedPage.cards!.filter(c => c.id !== card.id) })}
                                                    className="absolute top-2 right-2 p-2 text-gray-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                                    title="Remove Card"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        ))}

                                        {(selectedPage.cards || []).length === 0 && (
                                            <div className="text-center py-20 opacity-30 flex flex-col items-center">
                                                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4">
                                                    <Layout size={32} />
                                                </div>
                                                <h3 className="font-bold text-lg">Empty Gallery</h3>
                                                <p className="text-sm max-w-xs mx-auto mt-2">Add cards to create your team, features, or services gallery.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

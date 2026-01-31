'use client';

import React, { useState, useEffect } from 'react';
import { useStore, LandingPageConfig, NavLink, LandingFeatureCard } from '@/store/useStore';
import {
    Plus, Save, Trash2, ArrowRight, Activity,
    FileText, Zap, Shield, Layout, Settings,
    Globe, Image as ImageIcon, Link as LinkIcon,
    Edit2, Check, X, MoveUp, MoveDown, MessageSquare, Users
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';

export default function LandingPageManager() {
    const { landingConfig, fetchLandingConfig, saveLandingConfig } = useStore();
    const [draft, setDraft] = useState<LandingPageConfig | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [activeEditId, setActiveEditId] = useState<string | null>(null);

    useEffect(() => {
        fetchLandingConfig();
    }, [fetchLandingConfig]);

    useEffect(() => {
        if (landingConfig && landingConfig.branding) {
            // Ensure we merge with defaults to avoid undefined errors for new sections
            setDraft({
                ...landingConfig,
                stats: landingConfig.stats || { enabled: false, items: [] },
                testimonials: landingConfig.testimonials || { enabled: false, items: [] },
                partners: landingConfig.partners || { enabled: false, items: [] }
            });
        }
    }, [landingConfig]);

    const handleSave = async () => {
        if (!draft) return;
        setIsSaving(true);
        try {
            await saveLandingConfig(draft);
            alert('Landing Page configuration saved!');
        } catch (error) {
            console.error('Save error:', error);
            alert('Failed to save configuration.');
        } finally {
            setIsSaving(false);
        }
    };

    if (!draft) return <div className="p-8 text-white">Loading configuration...</div>;

    const updateHero = (updates: Partial<typeof draft.hero>) => {
        setDraft({ ...draft, hero: { ...draft.hero, ...updates } });
    };

    const updateBranding = (updates: Partial<typeof draft.branding>) => {
        setDraft({ ...draft, branding: { ...draft.branding, ...updates } });
    };

    const updateHeaderLink = (id: string, updates: Partial<NavLink>) => {
        setDraft({
            ...draft,
            headerLinks: draft.headerLinks.map(l => l.id === id ? { ...l, ...updates } : l)
        });
    };

    const addHeaderLink = () => {
        const newLink: NavLink = { id: Date.now().toString(), label: 'New Link', url: '#' };
        setDraft({ ...draft, headerLinks: [...draft.headerLinks, newLink] });
    };

    const removeHeaderLink = (id: string) => {
        setDraft({ ...draft, headerLinks: draft.headerLinks.filter(l => l.id !== id) });
    };

    const moveHeaderLink = (index: number, direction: 'up' | 'down') => {
        const newLinks = [...draft.headerLinks];
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= newLinks.length) return;
        [newLinks[index], newLinks[newIndex]] = [newLinks[newIndex], newLinks[index]];
        setDraft({ ...draft, headerLinks: newLinks });
    };

    const moveFooterLink = (index: number, direction: 'up' | 'down') => {
        const newLinks = [...draft.footer.legalLinks];
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= newLinks.length) return;
        [newLinks[index], newLinks[newIndex]] = [newLinks[newIndex], newLinks[index]];
        setDraft({ ...draft, footer: { ...draft.footer, legalLinks: newLinks } });
    };

    const updateFeature = (id: string, updates: Partial<LandingFeatureCard>) => {
        setDraft({
            ...draft,
            features: draft.features.map(f => f.id === id ? { ...f, ...updates } : f)
        });
    };

    const addFeature = () => {
        const newFeature: LandingFeatureCard = {
            id: Date.now().toString(),
            title: 'New Feature',
            description: 'Feature description here...',
            iconName: 'Zap',
            order: draft.features.length
        };
        setDraft({ ...draft, features: [...draft.features, newFeature] });
    };

    const removeFeature = (id: string) => {
        setDraft({ ...draft, features: draft.features.filter(f => f.id !== id) });
    };

    const moveFeature = (index: number, direction: 'up' | 'down') => {
        const newFeatures = [...draft.features];
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= newFeatures.length) return;
        [newFeatures[index], newFeatures[newIndex]] = [newFeatures[newIndex], newFeatures[index]];
        setDraft({ ...draft, features: newFeatures });
    };

    const addStat = () => {
        const newStat = { id: Date.now().toString(), label: 'New Stat', value: '0', iconName: 'Activity' };
        setDraft({ ...draft, stats: { ...draft.stats, items: [...draft.stats.items, newStat] } });
    };

    const removeStat = (id: string) => {
        setDraft({ ...draft, stats: { ...draft.stats, items: draft.stats.items.filter(s => s.id !== id) } });
    };

    const addTestimonial = () => {
        const newT = { id: Date.now().toString(), name: 'New User', role: 'Physician', quote: 'Amazing tool!' };
        setDraft({ ...draft, testimonials: { ...draft.testimonials, items: [...draft.testimonials.items, newT] } });
    };

    const removeTestimonial = (id: string) => {
        setDraft({ ...draft, testimonials: { ...draft.testimonials, items: draft.testimonials.items.filter(t => t.id !== id) } });
    };

    const addPartner = () => {
        const newP = { id: Date.now().toString(), name: 'New Partner' };
        setDraft({ ...draft, partners: { ...draft.partners, items: [...draft.partners.items, newP] } });
    };

    const addAction = () => {
        const newAction = { id: Date.now().toString(), label: 'New Helper', url: '#', variant: 'secondary' as const };
        setDraft({ ...draft, hero: { ...draft.hero, actions: [...(draft.hero.actions || []), newAction] } });
    };

    const removeAction = (id: string) => {
        setDraft({ ...draft, hero: { ...draft.hero, actions: draft.hero.actions.filter(a => a.id !== id) } });
    };

    const removePartner = (id: string) => {
        setDraft({ ...draft, partners: { ...draft.partners, items: draft.partners.items.filter(p => p.id !== id) } });
    };

    // Helper to render icon by name
    const IconRenderer = ({ name, className }: { name: string, className?: string }) => {
        const IconComponent = (LucideIcons as any)[name] || LucideIcons.HelpCircle;
        return <IconComponent className={className} />;
    };

    return (
        <div className="flex flex-col h-screen bg-[#0A0C10] overflow-hidden">
            {/* Control Bar */}
            <div className="h-16 border-b border-white/5 bg-black/40 backdrop-blur-md flex items-center justify-between px-8 shrink-0 z-30">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Globe className="text-brand-primary" size={20} />
                        <h2 className="font-bold text-white tracking-tight">Landing Page Editor</h2>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-secondary bg-white/5 px-3 py-1 rounded-full">Live Preview & Edit</span>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="bg-brand-primary hover:bg-blue-600 disabled:opacity-50 text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-brand-primary/20 transition-all"
                    >
                        {isSaving ? <Activity className="animate-spin" size={16} /> : <Save size={16} />}
                        Save Changes
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Preview Area (The "Replica") */}
                <div className="flex-1 overflow-y-auto bg-black p-8 relative scrollbar-hide no-scrollbar">
                    <div className="max-w-5xl mx-auto rounded-3xl border border-white/10 overflow-hidden shadow-2xl scale-95 origin-top transition-transform hover:scale-100 bg-black min-h-[1200px]">

                        {/* Mock Navbar */}
                        <div className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-black/80 sticky top-0 z-20">
                            <div className="flex items-center space-x-2 group cursor-pointer" onClick={() => setActiveEditId('branding')}>
                                <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center">
                                    <Layout className="text-white w-5 h-5" />
                                </div>
                                <span className="font-bold text-lg text-white">{draft.branding.logoName}</span>
                                <Edit2 size={12} className="opacity-0 group-hover:opacity-100 text-brand-primary ml-1" />
                            </div>
                            <div className="flex items-center space-x-4">
                                {draft.headerLinks.map(link => (
                                    <span key={link.id} className="text-xs font-bold text-gray-400 cursor-pointer hover:text-white transition-colors">
                                        {link.label}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Mock Hero */}
                        <div className="relative pt-24 pb-16 px-8 text-center bg-black overflow-hidden group cursor-pointer" onClick={() => setActiveEditId('hero')}>
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand-primary/10 blur-[80px] rounded-full pointer-events-none opacity-40"></div>

                            <div className="relative z-10">
                                <div className="inline-flex items-center px-3 py-1 rounded-full border border-brand-primary/30 bg-brand-primary/10 text-brand-primary text-[10px] font-bold mb-6">
                                    <span className="flex w-1.5 h-1.5 bg-brand-primary rounded-full mr-2"></span>
                                    {draft.hero.badgeText}
                                </div>

                                <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 text-white max-w-2xl mx-auto leading-tight">
                                    {draft.hero.title}
                                </h1>

                                <p className="max-w-xl mx-auto text-sm text-gray-400 mb-8 leading-relaxed">
                                    {draft.hero.subtitle}
                                </p>

                                <div className="flex items-center justify-center space-x-4">
                                    {draft.hero.actions?.map(action => (
                                        <div key={action.id} className={`px-6 py-3 text-xs font-bold rounded-full flex items-center gap-2 ${action.variant === 'primary' ? 'bg-brand-primary text-white' : 'bg-white/5 border border-white/10 text-white'}`}>
                                            {action.label} {action.variant === 'primary' && <ArrowRight size={14} />}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 bg-brand-primary/20 p-2 rounded-lg text-brand-primary transition-all">
                                <Edit2 size={16} />
                            </div>
                        </div>

                        {/* Mock Features */}
                        <div className="py-20 px-8 bg-black/50 border-t border-white/5">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {draft.features.map((feature, idx) => (
                                    <div key={feature.id} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-primary transition-colors group relative cursor-pointer" onClick={() => setActiveEditId('features')}>
                                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                            <IconRenderer name={feature.iconName} className="w-5 h-5 text-brand-primary" />
                                        </div>
                                        <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                                        <p className="text-xs text-gray-400 leading-relaxed">
                                            {feature.description}
                                        </p>
                                        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 flex gap-2">
                                            <button onClick={(e) => { e.stopPropagation(); moveFeature(idx, 'up'); }} className="p-1 hover:bg-white/10 rounded text-gray-400"><MoveUp size={12} /></button>
                                            <button onClick={(e) => { e.stopPropagation(); moveFeature(idx, 'down'); }} className="p-1 hover:bg-white/10 rounded text-gray-400"><MoveDown size={12} /></button>
                                        </div>
                                    </div>
                                ))}
                                <div
                                    onClick={addFeature}
                                    className="p-6 rounded-2xl border-2 border-dashed border-white/5 flex flex-col items-center justify-center gap-2 text-gray-500 hover:text-white hover:border-white/20 transition-all cursor-pointer"
                                >
                                    <Plus size={24} />
                                    <span className="text-xs font-bold uppercase tracking-widest">Add Feature</span>
                                </div>
                            </div>
                        </div>

                        {/* Mock Stats Section */}
                        {draft.stats.enabled && (
                            <div className="py-16 px-8 bg-black group/stats relative cursor-pointer border-t border-white/5" onClick={(e) => { e.stopPropagation(); setActiveEditId('stats'); }}>
                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                                    {draft.stats.items.map(stat => (
                                        <div key={stat.id} className="text-center">
                                            <div className="text-3xl font-black text-white mb-1">{stat.value}</div>
                                            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{stat.label}</div>
                                        </div>
                                    ))}
                                </div>
                                <div className="absolute top-4 right-4 opacity-0 group-hover/stats:opacity-100 bg-brand-primary/20 p-2 rounded-lg text-brand-primary">
                                    <Edit2 size={16} />
                                </div>
                            </div>
                        )}

                        {/* Mock Testimonials Section */}
                        {draft.testimonials.enabled && (
                            <div className="py-20 px-8 bg-brand-primary/5 border-t border-white/5 group/test relative cursor-pointer" onClick={(e) => { e.stopPropagation(); setActiveEditId('testimonials'); }}>
                                <div className="max-w-3xl mx-auto text-center">
                                    <div className="text-xl font-bold italic text-white mb-6">
                                        "{draft.testimonials.items[0]?.quote || 'No testimonials yet.'}"
                                    </div>
                                    <div className="font-bold text-brand-primary">{draft.testimonials.items[0]?.name}</div>
                                    <div className="text-xs text-gray-500">{draft.testimonials.items[0]?.role}</div>
                                </div>
                                <div className="absolute top-4 right-4 opacity-0 group-hover/test:opacity-100 bg-brand-primary/20 p-2 rounded-lg text-brand-primary">
                                    <Edit2 size={16} />
                                </div>
                            </div>
                        )}

                        {/* Mock Partners Section */}
                        {draft.partners.enabled && (
                            <div className="py-12 px-8 bg-black border-t border-white/5 group/partners relative cursor-pointer" onClick={(e) => { e.stopPropagation(); setActiveEditId('partners'); }}>
                                <div className="flex flex-wrap justify-center gap-12 opacity-40 grayscale hover:opacity-100 hover:grayscale-0 transition-all">
                                    {draft.partners.items.map(p => (
                                        <div key={p.id} className="font-black text-white text-lg tracking-tighter">{p.name}</div>
                                    ))}
                                </div>
                                <div className="absolute top-4 right-4 opacity-0 group-hover/partners:opacity-100 bg-brand-primary/20 p-2 rounded-lg text-brand-primary">
                                    <Edit2 size={16} />
                                </div>
                            </div>
                        )}

                        {/* Mock Footer */}
                        <div className="py-12 px-8 border-t border-white/5 bg-black/80 flex flex-col items-center gap-6 group cursor-pointer" onClick={() => setActiveEditId('footer')}>
                            <div className="flex items-center gap-8">
                                {draft.footer.legalLinks.map(l => (
                                    <span key={l.id} className="text-[10px] font-bold text-gray-500">{l.label}</span>
                                ))}
                            </div>
                            <div className="text-[10px] text-gray-600 font-medium">
                                {draft.footer.copyrightText}
                            </div>
                            <Edit2 size={14} className="opacity-0 group-hover:opacity-100 text-brand-primary" />
                        </div>
                    </div>
                </div>

                {/* Sidebar Edit Forms */}
                <div className="w-96 border-l border-white/5 bg-[#0D1117] flex flex-col shrink-0 overflow-y-auto p-6 scrollbar-hide no-scrollbar">
                    {!activeEditId ? (
                        <div className="space-y-6">
                            <div className="h-40 flex flex-col items-center justify-center text-center space-y-4 opacity-50 border-b border-white/5">
                                <Settings size={32} className="text-gray-700" />
                                <div>
                                    <h3 className="text-sm font-bold text-white">Select a Section</h3>
                                    <p className="text-xs text-gray-500 mt-1">Click preview or configure below</p>
                                </div>
                            </div>

                            {/* Always Visible Section Controls */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-2">Page Structure</label>
                                {[
                                    { id: 'stats', label: 'Stats Strip', icon: Activity },
                                    { id: 'testimonials', label: 'Testimonials', icon: MessageSquare },
                                    { id: 'partners', label: 'Partners Row', icon: Users }
                                ].map(section => (
                                    <div key={section.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                                        <div className="flex items-center gap-3">
                                            <section.icon size={16} className="text-gray-400" />
                                            <span className="text-xs font-bold text-gray-300">{section.label}</span>
                                        </div>
                                        <button
                                            onClick={() => setDraft({ ...draft, [section.id]: { ...draft[section.id as 'stats' | 'testimonials' | 'partners'], enabled: !draft[section.id as 'stats' | 'testimonials' | 'partners'].enabled } })}
                                            className={`w-8 h-4 rounded-full relative transition-all ${draft[section.id as 'stats' | 'testimonials' | 'partners'].enabled ? 'bg-brand-primary' : 'bg-gray-700'}`}
                                        >
                                            <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${draft[section.id as 'stats' | 'testimonials' | 'partners'].enabled ? 'left-4.5' : 'left-0.5'}`} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                            <div className="flex items-center justify-between">
                                <h3 className="font-black text-xs text-brand-primary uppercase tracking-[0.2em]">{activeEditId} settings</h3>
                                <button onClick={() => setActiveEditId(null)} className="text-gray-500 hover:text-white"><X size={18} /></button>
                            </div>

                            {activeEditId === 'branding' && (
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Logo Name</label>
                                        <input
                                            value={draft.branding.logoName}
                                            onChange={(e) => updateBranding({ logoName: e.target.value })}
                                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-brand-primary outline-none"
                                        />
                                    </div>

                                    <div className="pt-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Header Links</label>
                                            <button onClick={addHeaderLink} className="p-1 text-brand-primary hover:bg-brand-primary/10 rounded"><Plus size={14} /></button>
                                        </div>
                                        {draft.headerLinks.map((link, idx) => (
                                            <div key={link.id} className="flex flex-col gap-2 p-3 bg-white/5 rounded-xl border border-white/5 relative group">
                                                <div className="flex gap-2 items-center">
                                                    <div className="flex flex-col gap-1">
                                                        <button onClick={() => moveHeaderLink(idx, 'up')} className="text-gray-500 hover:text-white p-1 hover:bg-white/10 rounded"><MoveUp size={12} /></button>
                                                        <button onClick={() => moveHeaderLink(idx, 'down')} className="text-gray-500 hover:text-white p-1 hover:bg-white/10 rounded"><MoveDown size={12} /></button>
                                                    </div>
                                                    <div className="flex-1 space-y-2">
                                                        <input
                                                            value={link.label}
                                                            onChange={(e) => updateHeaderLink(link.id, { label: e.target.value })}
                                                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                                                            placeholder="Label"
                                                        />
                                                        <input
                                                            value={link.url}
                                                            onChange={(e) => updateHeaderLink(link.id, { url: e.target.value })}
                                                            className="w-full bg-black border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                                                            placeholder="URL"
                                                        />
                                                    </div>
                                                    <button
                                                        onClick={() => removeHeaderLink(link.id)}
                                                        className="p-2 text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-all flex-shrink-0 flex self-center"
                                                        title="Remove Link"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeEditId === 'hero' && (
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Badge Text</label>
                                        <input
                                            value={draft.hero.badgeText}
                                            onChange={(e) => updateHero({ badgeText: e.target.value })}
                                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-brand-primary outline-none"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Main Headline</label>
                                        <textarea
                                            value={draft.hero.title}
                                            onChange={(e) => updateHero({ title: e.target.value })}
                                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-brand-primary outline-none h-24 resize-none"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Subtitle</label>
                                        <textarea
                                            value={draft.hero.subtitle}
                                            onChange={(e) => updateHero({ subtitle: e.target.value })}
                                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-brand-primary outline-none h-32 resize-none"
                                        />
                                    </div>

                                    <div className="space-y-3 pt-4">
                                        <div className="flex items-center justify-between">
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Action Buttons</label>
                                            <button onClick={addAction} className="text-brand-primary hover:bg-brand-primary/10 p-1 rounded"><Plus size={14} /></button>
                                        </div>
                                        {(draft.hero.actions || []).map(action => (
                                            <div key={action.id} className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-2 relative group">
                                                <button onClick={() => removeAction(action.id)} className="absolute top-2 right-2 text-gray-600 hover:text-red-500"><Trash2 size={12} /></button>
                                                <div className="flex gap-2">
                                                    <input value={action.label} onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, actions: draft.hero.actions.map(a => a.id === action.id ? { ...a, label: e.target.value } : a) } })} className="flex-1 bg-black border border-white/10 rounded-lg px-2 py-1 text-xs text-white" placeholder="Label" />
                                                    <select value={action.variant} onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, actions: draft.hero.actions.map(a => a.id === action.id ? { ...a, variant: e.target.value as any } : a) } })} className="bg-black border border-white/10 rounded-lg px-2 py-1 text-[10px] text-gray-400">
                                                        <option value="primary">Primary</option>
                                                        <option value="secondary">Secondary</option>
                                                    </select>
                                                </div>
                                                <input value={action.url} onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, actions: draft.hero.actions.map(a => a.id === action.id ? { ...a, url: e.target.value } : a) } })} className="w-full bg-black border border-white/10 rounded-lg px-2 py-1 text-[10px] text-gray-500" placeholder="URL / Link" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeEditId === 'features' && (
                                <div className="space-y-6">
                                    {draft.features.map((feature, idx) => (
                                        <div key={feature.id} className="p-4 bg-black/40 border border-white/5 rounded-2xl space-y-3 relative group">
                                            <button onClick={() => removeFeature(feature.id)} className="absolute top-2 right-2 p-1.5 text-gray-600 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>

                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center">
                                                    <IconRenderer name={feature.iconName} className="w-4 h-4 text-brand-primary" />
                                                </div>
                                                <select
                                                    value={feature.iconName}
                                                    onChange={(e) => updateFeature(feature.id, { iconName: e.target.value })}
                                                    className="bg-black text-[10px] text-white border border-white/10 rounded px-2 py-1 outline-none"
                                                >
                                                    {Object.keys(LucideIcons).filter(k => typeof (LucideIcons as any)[k] === 'function').slice(0, 100).map(icon => (
                                                        <option key={icon} value={icon}>{icon}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            <input
                                                value={feature.title}
                                                onChange={(e) => updateFeature(feature.id, { title: e.target.value })}
                                                className="w-full bg-black border border-white/10 rounded-xl px-4 py-2 text-sm font-bold text-white focus:border-brand-primary"
                                                placeholder="Feature Title..."
                                            />

                                            <textarea
                                                value={feature.description}
                                                onChange={(e) => updateFeature(feature.id, { description: e.target.value })}
                                                className="w-full bg-black border border-white/10 rounded-xl px-4 py-2 text-xs text-gray-400 focus:border-brand-primary h-20 resize-none"
                                                placeholder="Feature description..."
                                            />

                                            <input
                                                value={feature.url || ''}
                                                onChange={(e) => updateFeature(feature.id, { url: e.target.value })}
                                                className="w-full bg-black border border-white/10 rounded-xl px-4 py-2 text-xs text-gray-500 focus:border-brand-primary"
                                                placeholder="Link URL (e.g. /dashboard/standard)"
                                            />
                                        </div>
                                    ))}
                                    <button
                                        onClick={addFeature}
                                        className="w-full py-3 border border-dashed border-white/10 rounded-xl flex items-center justify-center gap-2 text-gray-500 hover:text-white hover:border-white/20 transition-all font-bold text-xs"
                                    >
                                        <Plus size={16} /> Add New Card
                                    </button>
                                </div>
                            )}

                            {activeEditId === 'footer' && (
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Copyright Text</label>
                                        <input
                                            value={draft.footer.copyrightText}
                                            onChange={(e) => setDraft({ ...draft, footer: { ...draft.footer, copyrightText: e.target.value } })}
                                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-brand-primary outline-none"
                                        />
                                    </div>

                                    <div className="pt-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Legal Links</label>
                                            <button onClick={() => setDraft({ ...draft, footer: { ...draft.footer, legalLinks: [...draft.footer.legalLinks, { id: Date.now().toString(), label: 'New Legal', url: '#' }] } })} className="p-1 text-brand-primary hover:bg-brand-primary/10 rounded"><Plus size={14} /></button>
                                        </div>
                                        {draft.footer.legalLinks.map((link, idx) => (
                                            <div key={link.id} className="flex gap-2 group">
                                                <div className="flex flex-col gap-1 pr-1 border-r border-white/5 opacity-40 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => moveFooterLink(idx, 'up')} className="hover:text-brand-primary"><MoveUp size={10} /></button>
                                                    <button onClick={() => moveFooterLink(idx, 'down')} className="hover:text-brand-primary"><MoveDown size={10} /></button>
                                                </div>
                                                <input
                                                    value={link.url}
                                                    onChange={(e) => setDraft({ ...draft, footer: { ...draft.footer, legalLinks: draft.footer.legalLinks.map(l => l.id === link.id ? { ...l, url: e.target.value } : l) } })}
                                                    className="w-full bg-black border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                                                    placeholder="URL"
                                                />
                                                <input
                                                    value={link.label}
                                                    onChange={(e) => setDraft({ ...draft, footer: { ...draft.footer, legalLinks: draft.footer.legalLinks.map(l => l.id === link.id ? { ...l, label: e.target.value } : l) } })}
                                                    className="w-full bg-black border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                                                    placeholder="Label"
                                                />
                                                <button onClick={() => setDraft({ ...draft, footer: { ...draft.footer, legalLinks: draft.footer.legalLinks.filter(l => l.id !== link.id) } })} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeEditId === 'stats' && (
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/10">
                                        <label className="text-xs font-bold text-white uppercase tracking-wider">Enable Stats Strip</label>
                                        <button
                                            onClick={() => setDraft({ ...draft, stats: { ...draft.stats, enabled: !draft.stats.enabled } })}
                                            className={`w-10 h-5 rounded-full relative transition-all ${draft.stats.enabled ? 'bg-brand-primary' : 'bg-gray-700'}`}
                                        >
                                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${draft.stats.enabled ? 'left-6' : 'left-1'}`} />
                                        </button>
                                    </div>

                                    {draft.stats.items.map(stat => (
                                        <div key={stat.id} className="p-4 bg-black/40 border border-white/5 rounded-2xl space-y-3 relative group">
                                            <button onClick={() => removeStat(stat.id)} className="absolute top-2 right-2 p-1.5 text-gray-600 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                                            <div className="grid grid-cols-2 gap-2">
                                                <input value={stat.value} onChange={(e) => setDraft({ ...draft, stats: { ...draft.stats, items: draft.stats.items.map(s => s.id === stat.id ? { ...s, value: e.target.value } : s) } })} className="bg-black border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white" placeholder="Value (e.g. 5k+)" />
                                                <input value={stat.label} onChange={(e) => setDraft({ ...draft, stats: { ...draft.stats, items: draft.stats.items.map(s => s.id === stat.id ? { ...s, label: e.target.value } : s) } })} className="bg-black border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white" placeholder="Label (e.g. Reports)" />
                                            </div>
                                        </div>
                                    ))}
                                    <button onClick={addStat} className="w-full py-2 border border-dashed border-white/10 rounded-xl text-xs font-bold text-gray-500 hover:text-white transition-all">+ Add Stat</button>
                                </div>
                            )}

                            {activeEditId === 'testimonials' && (
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/10">
                                        <label className="text-xs font-bold text-white uppercase tracking-wider">Enable Testimonials Strip</label>
                                        <button
                                            onClick={() => setDraft({ ...draft, testimonials: { ...draft.testimonials, enabled: !draft.testimonials.enabled } })}
                                            className={`w-10 h-5 rounded-full relative transition-all ${draft.testimonials.enabled ? 'bg-brand-primary' : 'bg-gray-700'}`}
                                        >
                                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${draft.testimonials.enabled ? 'left-6' : 'left-1'}`} />
                                        </button>
                                    </div>

                                    {draft.testimonials.items.map(t => (
                                        <div key={t.id} className="p-4 bg-black/40 border border-white/5 rounded-2xl space-y-3 relative group">
                                            <button onClick={() => removeTestimonial(t.id)} className="absolute top-2 right-2 p-1.5 text-gray-600 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                                            <input value={t.name} onChange={(e) => setDraft({ ...draft, testimonials: { ...draft.testimonials, items: draft.testimonials.items.map(x => x.id === t.id ? { ...x, name: e.target.value } : x) } })} className="w-full bg-black border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white font-bold" placeholder="Name" />
                                            <input value={t.role} onChange={(e) => setDraft({ ...draft, testimonials: { ...draft.testimonials, items: draft.testimonials.items.map(x => x.id === t.id ? { ...x, role: e.target.value } : x) } })} className="w-full bg-black border border-white/10 rounded-lg px-3 py-1.5 text-[10px] text-gray-400" placeholder="Role/Institution" />
                                            <textarea value={t.quote} onChange={(e) => setDraft({ ...draft, testimonials: { ...draft.testimonials, items: draft.testimonials.items.map(x => x.id === t.id ? { ...x, quote: e.target.value } : x) } })} className="w-full bg-black border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white h-20" placeholder="Quote..." />
                                        </div>
                                    ))}
                                    <button onClick={addTestimonial} className="w-full py-2 border border-dashed border-white/10 rounded-xl text-xs font-bold text-gray-500 hover:text-white transition-all">+ Add Testimonial</button>
                                </div>
                            )}

                            {activeEditId === 'partners' && (
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/10">
                                        <label className="text-xs font-bold text-white uppercase tracking-wider">Enable Partners Strip</label>
                                        <button
                                            onClick={() => setDraft({ ...draft, partners: { ...draft.partners, enabled: !draft.partners.enabled } })}
                                            className={`w-10 h-5 rounded-full relative transition-all ${draft.partners.enabled ? 'bg-brand-primary' : 'bg-gray-700'}`}
                                        >
                                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${draft.partners.enabled ? 'left-6' : 'left-1'}`} />
                                        </button>
                                    </div>

                                    {draft.partners.items.map(p => (
                                        <div key={p.id} className="p-4 bg-black/40 border border-white/5 rounded-2xl relative group">
                                            <button onClick={() => removePartner(p.id)} className="absolute top-2 right-2 p-1.5 text-gray-600 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                                            <input value={p.name} onChange={(e) => setDraft({ ...draft, partners: { ...draft.partners, items: draft.partners.items.map(x => x.id === p.id ? { ...x, name: e.target.value } : x) } })} className="w-full bg-black border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white font-black" placeholder="Partner Name / Institution" />
                                        </div>
                                    ))}
                                    <button onClick={addPartner} className="w-full py-2 border border-dashed border-white/10 rounded-xl text-xs font-bold text-gray-500 hover:text-white transition-all">+ Add Partner</button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <style jsx global>{`
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .no-scrollbar {
                    -ms-overflow-style: none; /* IE and Edge */
                    scrollbar-width: none; /* Firefox */
                }
            `}</style>
        </div>
    );
}

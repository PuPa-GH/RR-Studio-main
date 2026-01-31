'use client';

import React from 'react';
import { useStore } from '@/store/useStore';
import {
    Trash2, Copy, Save, FileText, Settings,
    Layers, ChevronLeft, Plus, GripVertical,
    Layout, AlertCircle, FileEdit, ChevronDown, ChevronUp
} from 'lucide-react';
import FeatureBuilder from './shared/FeatureBuilder';
import StructuredInfoBuilder from './shared/StructuredInfoBuilder';
import LLMConfigEditor from './shared/LLMConfigEditor';
import { generateId } from './shared/utils';
import { StagingModule, InfoSection, FeatureItem } from '@/store/useStore';

interface ModuleManagerProps {
    draftModule: StagingModule | null;
    setDraftModule: (m: StagingModule | null) => void;
    moduleTab: 'features' | 'info' | 'llm';
    setModuleTab: (t: 'features' | 'info' | 'llm') => void;
    selectedModuleId: string | null;
    setSelectedModuleId: (id: string | null) => void;
    setActiveTab: (t: 'modules' | 'calculators' | 'settings' | 'expert' | 'updates') => void;
    handleSaveModule: () => void;
    handleDeleteModule: (id: string) => void;
    handleDuplicate: () => void;
    handleExportModule: (id: string) => void;
    handleSelectModule: (m: StagingModule) => void;
    setFeatureToClone: (f: FeatureItem | null) => void;
    isSaving?: boolean;
}

export default function ModuleManager({
    draftModule,
    setDraftModule,
    moduleTab,
    setModuleTab,
    selectedModuleId,
    setSelectedModuleId,
    setActiveTab,
    handleSaveModule,
    handleDeleteModule,
    handleDuplicate,
    handleExportModule,
    handleSelectModule,
    setFeatureToClone,
    isSaving = false
}: ModuleManagerProps) {
    const [isHeaderCollapsed, setIsHeaderCollapsed] = React.useState(false);
    const {
        stagingModules, addStagingModule
    } = useStore();

    if (!draftModule) {
        return (
            <div className="flex-1 flex items-center justify-center text-text-secondary flex-col">
                <Layout size={48} className="mb-4 opacity-20" />
                <p>Select a module to edit or create a new one.</p>
                <p className="text-sm mt-2 opacity-60">or go to Global Settings</p>
            </div>
        );
    }

    const addFeature = () => {
        const newFeature = {
            id: generateId(),
            label: 'New Feature',
            type: 'select' as const,
            options: []
        };
        setDraftModule({
            ...draftModule,
            features: [...draftModule.features, newFeature]
        });
    };

    const updateFeature = (id: string, updated: any) => {
        setDraftModule({
            ...draftModule,
            features: draftModule.features.map((f: FeatureItem) => f.id === id ? updated : f)
        });
    };

    const deleteFeature = (id: string) => {
        if (confirm('Delete this feature?')) {
            setDraftModule({
                ...draftModule,
                features: draftModule.features.filter((f: FeatureItem) => f.id !== id)
            });
        }
    };

    const effectiveParentId = draftModule.parentModuleId || draftModule.id;
    const relatedModules = stagingModules
        .filter(m => m.parentModuleId === effectiveParentId)
        .sort((a, b) => (a.tabOrder || 0) - (b.tabOrder || 0));
    const parentModule = stagingModules.find(m => m.id === effectiveParentId);
    const isChild = !!draftModule.parentModuleId;

    return (
        <div className="flex flex-col h-full bg-dark-bg overflow-hidden">
            {/* Editor Header */}
            <div className="border-b border-dark-border bg-dark-surface px-6 py-3 shrink-0 z-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 flex-1">
                        <button
                            onClick={() => setIsHeaderCollapsed(!isHeaderCollapsed)}
                            className="p-1.5 hover:bg-dark-border rounded-lg text-text-secondary hover:text-white transition-colors"
                            title={isHeaderCollapsed ? "Expand Configuration" : "Collapse Configuration"}
                        >
                            {isHeaderCollapsed ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                        </button>
                        <input
                            type="text"
                            value={draftModule.title}
                            onChange={(e) => setDraftModule({ ...draftModule, title: e.target.value })}
                            className="bg-transparent text-xl font-bold text-white focus:outline-none focus:ring-2 focus:ring-brand-primary/50 rounded px-2 py-1 flex-1"
                            placeholder="Module Title"
                        />
                    </div>

                    <div className="flex items-center space-x-3">
                        <button
                            onClick={handleSaveModule}
                            disabled={isSaving}
                            className={`px-6 py-2 rounded-lg font-medium shadow-lg transition-all flex items-center ${isSaving ? 'bg-brand-primary/50 cursor-not-allowed text-white/50' : 'bg-brand-primary hover:bg-blue-600 text-white shadow-brand-primary/20'}`}
                        >
                            <Save size={16} className={`mr-2 ${isSaving ? 'animate-pulse' : ''}`} />
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>

                {!isHeaderCollapsed && (
                    <div className="mt-4 animate-in slide-in-from-top duration-200">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Main Category</label>
                                <input
                                    type="text"
                                    value={draftModule.mainCategory || ''}
                                    onChange={(e) => setDraftModule({ ...draftModule, mainCategory: e.target.value })}
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-1.5 text-sm text-white focus:border-brand-primary focus:outline-none transition-all"
                                    placeholder="Oncology, MSK..."
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Subcategory</label>
                                <input
                                    type="text"
                                    value={draftModule.subCategory || ''}
                                    onChange={(e) => setDraftModule({ ...draftModule, subCategory: e.target.value })}
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-1.5 text-sm text-white focus:border-brand-primary focus:outline-none transition-all"
                                    placeholder="Head & Neck, Lung..."
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Subgroup Order</label>
                                <input
                                    type="number"
                                    value={draftModule.subGroupOrder || 0}
                                    onChange={(e) => setDraftModule({ ...draftModule, subGroupOrder: parseInt(e.target.value) || 0 })}
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-1.5 text-sm text-white focus:border-brand-primary focus:outline-none transition-all"
                                    placeholder="1, 2, 3..."
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Module Order</label>
                                <input
                                    type="number"
                                    value={draftModule.moduleOrder || 0}
                                    onChange={(e) => setDraftModule({ ...draftModule, moduleOrder: parseInt(e.target.value) || 0 })}
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-1.5 text-sm text-white focus:border-brand-primary focus:outline-none transition-all"
                                    placeholder="1, 2, 3..."
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Parent Module</label>
                                <select
                                    value={draftModule.parentModuleId || ''}
                                    onChange={(e) => setDraftModule({ ...draftModule, parentModuleId: e.target.value || undefined })}
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-1.5 text-sm text-white focus:border-brand-primary focus:outline-none transition-all"
                                >
                                    <option value="">None (Standalone)</option>
                                    {stagingModules
                                        .filter(m => m.id !== draftModule.id && !m.parentModuleId)
                                        .map(m => (
                                            <option key={m.id} value={m.id}>{m.title}</option>
                                        ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Tab Order</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={draftModule.tabOrder || 0}
                                    onChange={(e) => setDraftModule({ ...draftModule, tabOrder: parseInt(e.target.value) || 0 })}
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-1.5 text-sm text-white focus:border-brand-primary focus:outline-none transition-all"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Tab Name (Optional)</label>
                                <input
                                    type="text"
                                    value={draftModule.tabName || ''}
                                    onChange={(e) => setDraftModule({ ...draftModule, tabName: e.target.value })}
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-white focus:border-brand-primary focus:outline-none transition-all"
                                    placeholder="Displays on tab button..."
                                />
                            </div>
                            <div className="space-y-2 pt-2">
                                <label className="flex items-center space-x-2 cursor-pointer group">
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            checked={draftModule.allowMultiLesion || false}
                                            onChange={(e) => setDraftModule({ ...draftModule, allowMultiLesion: e.target.checked })}
                                            className="sr-only peer"
                                        />
                                        <div className="w-10 h-5 bg-dark-bg border border-dark-border rounded-full peer-checked:bg-brand-primary peer-checked:border-brand-primary transition-all"></div>
                                        <div className="absolute left-1 top-1 w-3 h-3 bg-text-secondary rounded-full transition-all peer-checked:left-6 peer-checked:bg-white"></div>
                                    </div>
                                    <span className="text-[10px] font-bold text-text-secondary group-hover:text-white uppercase tracking-wider transition-colors">Allow Multi-Lesion</span>
                                </label>
                                <p className="text-[9px] text-text-secondary leading-tight">Enables "Add new lesion" button in reporting flow.</p>
                            </div>
                            <div className="space-y-2 pt-2">
                                <label className="flex items-center space-x-2 cursor-pointer group">
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            checked={draftModule.enableNormalTemplate || false}
                                            onChange={(e) => setDraftModule({ ...draftModule, enableNormalTemplate: e.target.checked })}
                                            className="sr-only peer"
                                        />
                                        <div className="w-10 h-5 bg-dark-bg border border-dark-border rounded-full peer-checked:bg-brand-primary peer-checked:border-brand-primary transition-all"></div>
                                        <div className="absolute left-1 top-1 w-3 h-3 bg-text-secondary rounded-full transition-all peer-checked:left-6 peer-checked:bg-white"></div>
                                    </div>
                                    <span className="text-[10px] font-bold text-text-secondary group-hover:text-white uppercase tracking-wider transition-colors">Enable Normal Template</span>
                                </label>
                                <p className="text-[9px] text-text-secondary leading-tight">Shows a "Normal Template" switch in the reporting UI.</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3 pt-2 border-t border-dark-border/50">
                            <button
                                onClick={handleDuplicate}
                                className="px-4 py-2 text-sm text-text-secondary hover:text-white hover:bg-dark-border rounded-lg transition-colors flex items-center"
                            >
                                <Copy size={16} className="mr-2" />
                                Clone
                            </button>
                            <div className="h-6 w-px bg-dark-border mx-2"></div>
                            <button
                                onClick={() => handleDeleteModule(draftModule.id)}
                                className="px-4 py-2 text-sm text-red-400 hover:bg-red-400/10 rounded-lg transition-colors flex items-center"
                            >
                                <Trash2 size={16} className="mr-2" />
                                Delete
                            </button>
                            <button
                                onClick={() => handleExportModule(draftModule.id)}
                                className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium shadow-lg shadow-purple-600/20 transition-all flex items-center"
                                title="Export this module as JSON"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                                Export
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Editor Canvas */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-4xl mx-auto space-y-6 pb-20">

                    {/* Module Tabs */}
                    <div className="mb-6 pb-4 border-b border-dark-border">
                        <div className="flex space-x-2 bg-dark-surface p-1.5 rounded-lg border-2 border-brand-primary/30 shadow-lg">
                            <button
                                onClick={() => setModuleTab('features')}
                                className={`flex-1 px-4 py-3 text-sm font-bold rounded-lg transition-all ${moduleTab === 'features' ? 'bg-brand-primary text-white shadow-md scale-105' : 'text-text-secondary hover:text-white hover:bg-dark-bg/50'}`}
                            >
                                <div className="flex items-center justify-center">
                                    <FileText size={16} className="mr-2" />
                                    Features ({draftModule.features.length})
                                </div>
                            </button>
                            <button
                                onClick={() => setModuleTab('llm')}
                                className={`flex-1 px-4 py-3 text-sm font-bold rounded-lg transition-all ${moduleTab === 'llm' ? 'bg-brand-primary text-white shadow-md scale-105' : 'text-text-secondary hover:text-white hover:bg-dark-bg/50'}`}
                            >
                                <div className="flex items-center justify-center">
                                    <Settings size={16} className="mr-2" />
                                    LLM Config
                                </div>
                            </button>

                            <button
                                onClick={() => setModuleTab('info')}
                                className={`flex-1 px-4 py-3 text-sm font-bold rounded-lg transition-all ${moduleTab === 'info' ? 'bg-brand-primary text-white shadow-md scale-105' : 'text-text-secondary hover:text-white hover:bg-dark-bg/50'}`}
                            >
                                <div className="flex items-center justify-center">
                                    <FileText size={16} className="mr-2" />
                                    Reference Info
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Child Modules/Tabs Section */}
                    {relatedModules.length > 0 && (
                        <div className="mb-6 p-4 bg-dark-surface/50 border-2 border-amber-500/30 rounded-lg">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center">
                                    <Layers size={18} className="text-amber-500 mr-2" />
                                    <h3 className="text-sm font-bold text-amber-500 uppercase tracking-wider">
                                        {isChild ? `Tabs for "${parentModule?.title || 'Parent'}"` : `Child Tabs (${relatedModules.length})`}
                                    </h3>
                                </div>
                                {isChild && (
                                    <button
                                        onClick={() => parentModule && handleSelectModule(parentModule)}
                                        className="text-xs text-brand-primary hover:underline hover:text-white flex items-center"
                                    >
                                        <ChevronLeft size={12} className="mr-1" />
                                        Back to Parent
                                    </button>
                                )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                {relatedModules.map((child, idx) => (
                                    <div key={child.id} className="relative group/tab">
                                        <button
                                            onClick={() => handleSelectModule(child)}
                                            className={`w-full p-3 rounded-lg border-2 transition-all text-left ${selectedModuleId === child.id
                                                ? 'border-amber-500 bg-amber-500/10 shadow-lg'
                                                : 'border-dark-border hover:border-amber-500/50 bg-dark-bg/50 hover:bg-dark-bg'
                                                }`}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center mb-1">
                                                        <span className="text-xs font-bold text-amber-500 mr-2">
                                                            Tab {idx + 1}
                                                        </span>
                                                        <span className="text-xs text-text-secondary">
                                                            Order: {child.tabOrder || 0}
                                                        </span>
                                                    </div>
                                                    <h4 className="text-sm font-semibold text-white mb-1">
                                                        {child.title} {child.tabName && child.tabName !== child.title && (
                                                            <span className="text-[10px] text-brand-primary opacity-80 font-normal">({child.tabName})</span>
                                                        )}
                                                    </h4>
                                                    <p className="text-xs text-text-secondary">
                                                        {child.features.length} features
                                                    </p>
                                                </div>
                                                <FileText size={16} className={`shrink-0 ml-2 ${selectedModuleId === child.id ? 'text-amber-500' : 'text-text-secondary'}`} />
                                            </div>
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                // We trigger handleDuplicate from the context of this specific child
                                                // But handleDuplicate usually uses draftModule.
                                                // So we need to temporarily select it or pass it.
                                                // In the refined logic, we'll pass the module to clone.
                                                // Actually, let's just use handleSelectModule(child) then handleDuplicate()? No, that's jarring.
                                                // Let's add a new prop or change handleDuplicate to accept a module.
                                                // For now, let's assume page.tsx can handle it if we select it first.
                                                // Actually, looking at page.tsx, handleDuplicate uses draftModule.
                                                handleSelectModule(child);
                                                setTimeout(() => handleDuplicate(), 0);
                                            }}
                                            className="absolute top-2 right-2 p-1.5 bg-dark-surface border border-white/10 rounded-lg text-text-secondary hover:text-white hover:bg-brand-primary opacity-0 group-hover/tab:opacity-100 transition-all shadow-xl"
                                            title="Clone this Tab"
                                        >
                                            <Copy size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-3 pt-3 border-t border-dark-border flex items-center justify-between">
                                <p className="text-xs text-text-secondary italic">
                                    💡 These tabs appear in the Staging Modal when users select "{draftModule.title}"
                                </p>
                                <button
                                    onClick={() => {
                                        const newTab: StagingModule = {
                                            id: generateId(),
                                            title: `New Tab ${relatedModules.length + 1}`,
                                            features: [],
                                            parentModuleId: effectiveParentId,
                                            mainCategory: draftModule.mainCategory,
                                            subCategory: draftModule.subCategory,
                                            tabOrder: relatedModules.length + 1
                                        };
                                        addStagingModule(newTab);
                                        setSelectedModuleId(newTab.id);
                                        setDraftModule(newTab);
                                        setModuleTab('features');
                                        setActiveTab('modules');
                                    }}
                                    className="flex items-center px-3 py-1.5 bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-white rounded text-xs font-medium transition-colors border border-brand-primary/20"
                                >
                                    <Plus size={14} className="mr-1.5" />
                                    Add New Tab
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Tab Content */}
                    {moduleTab === 'features' ? (
                        <div className="space-y-6">
                            {/* Impression Grouping Settings */}
                            <div className="bg-dark-surface border border-brand-primary/20 rounded-xl p-4 mb-6 shadow-sm">
                                <div className="flex items-center mb-4">
                                    <FileEdit size={18} className="text-brand-primary mr-2" />
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Impression Grouping Headers</h3>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Positive Group Header</label>
                                        <input
                                            type="text"
                                            value={draftModule.positiveGroupHeader || ''}
                                            onChange={(e) => setDraftModule({ ...draftModule, positiveGroupHeader: e.target.value })}
                                            className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-white focus:border-brand-primary focus:outline-none transition-all"
                                            placeholder="e.g. Key involvements:"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Negative Group Header</label>
                                        <input
                                            type="text"
                                            value={draftModule.negativeGroupHeader || ''}
                                            onChange={(e) => setDraftModule({ ...draftModule, negativeGroupHeader: e.target.value })}
                                            className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-white focus:border-brand-primary focus:outline-none transition-all"
                                            placeholder="e.g. Structures not involved:"
                                        />
                                    </div>
                                </div>
                                <p className="text-[10px] text-text-secondary mt-2 italic">Findings marked as "Grouped" in features will be listed under these headers.</p>
                            </div>

                            {draftModule.features.length === 0 ? (
                                <div className="text-center py-10 border-2 border-dashed border-dark-border rounded-lg bg-dark-bg/20">
                                    <p className="text-text-secondary">No features added yet.</p>
                                    <button onClick={addFeature} className="text-brand-primary hover:underline mt-2">Add your first feature</button>
                                </div>
                            ) : (
                                draftModule.features.map((feature: FeatureItem, idx: number) => (
                                    <div
                                        key={feature.id}
                                        className="relative group transition-all"
                                        draggable
                                        onDragStart={(e) => {
                                            e.dataTransfer.setData('feature-idx', idx.toString());
                                            e.dataTransfer.effectAllowed = 'move';
                                            e.dataTransfer.setDragImage(e.currentTarget, 20, 20);
                                        }}
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            e.dataTransfer.dropEffect = 'move';
                                        }}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            const draggedIdxStr = e.dataTransfer.getData('feature-idx');
                                            if (!draggedIdxStr) return;
                                            const draggedIdx = parseInt(draggedIdxStr);
                                            if (draggedIdx !== idx && !isNaN(draggedIdx)) {
                                                const newFeatures = [...draftModule.features];
                                                const [removed] = newFeatures.splice(draggedIdx, 1);
                                                newFeatures.splice(idx, 0, removed);
                                                setDraftModule({ ...draftModule, features: newFeatures });
                                            }
                                        }}
                                    >
                                        <div className="absolute -left-8 top-6 flex items-center justify-center text-text-secondary cursor-grab active:cursor-grabbing hover:text-white opacity-0 group-hover:opacity-100 transition-opacity p-2">
                                            <GripVertical size={20} />
                                        </div>
                                        <FeatureBuilder
                                            feature={feature}
                                            onChange={(updated) => updateFeature(feature.id, updated)}
                                            onDelete={() => deleteFeature(feature.id)}
                                            onClone={(f) => setFeatureToClone(f)}
                                        />
                                    </div>
                                ))
                            )}

                            <div className="pt-4 flex justify-center border-t border-dark-border border-dashed">
                                <button
                                    onClick={addFeature}
                                    className="px-4 py-2 bg-dark-surface border border-brand-primary/30 text-brand-primary hover:bg-brand-primary/10 rounded-lg flex items-center transition-colors"
                                >
                                    <Plus size={16} className="mr-2" />
                                    Add Another Feature
                                </button>
                            </div>
                        </div>
                    ) : moduleTab === 'info' ? (
                        <div className="space-y-8 animate-in fade-in duration-500">
                            {draftModule.informationContent && (!draftModule.structuredInfo || draftModule.structuredInfo.length === 0) && (
                                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-start space-x-3">
                                    <div className="bg-amber-500/20 p-2 rounded-lg">
                                        <AlertCircle size={20} className="text-amber-500" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-white font-bold text-sm">Legacy Information Detected</p>
                                        <p className="text-text-secondary text-xs mt-1">
                                            This module has content in the old single-editor format. We recommend migrating it to structured sections for a better user experience.
                                        </p>
                                        <button
                                            onClick={() => {
                                                const newSection: InfoSection = {
                                                    id: generateId(),
                                                    title: 'General Information',
                                                    content: draftModule.informationContent || ''
                                                };
                                                setDraftModule({
                                                    ...draftModule,
                                                    structuredInfo: [newSection],
                                                    informationContent: ''
                                                });
                                            }}
                                            className="mt-3 px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded transition-colors"
                                        >
                                            Migrate to Structured Sections
                                        </button>
                                    </div>
                                </div>
                            )}

                            <StructuredInfoBuilder
                                sections={draftModule.structuredInfo || []}
                                onChange={(sections) => setDraftModule({ ...draftModule, structuredInfo: sections })}
                            />
                        </div>

                    ) : (
                        <div className="bg-dark-surface border border-dark-border rounded-xl p-6 shadow-sm">
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold text-white">LLM Orchestration Settings</h3>
                                <p className="text-sm text-text-secondary">Configure how the AI generates reports for this specific module.</p>
                            </div>
                            <LLMConfigEditor
                                config={draftModule.llmConfig}
                                onChange={(c) => setDraftModule({ ...draftModule, llmConfig: c })}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

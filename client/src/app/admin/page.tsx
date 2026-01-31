'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import {
    Plus, Home, Activity, Settings, User,
    TrendingUp, Layout, Calculator as CalculatorIcon,
    GripVertical, ChevronDown, ChevronRight, MousePointer2, Globe, FileText
} from 'lucide-react';
import { StagingModule, CalculatorModule, FeatureItem, Option } from '@/store/useStore';

// Import our new extracted components
import SmartContentManager from '@/components/admin/SmartContentManager';
import ExpertVoiceManager from '@/components/admin/ExpertVoiceManager';
import ModuleManager from '@/components/admin/ModuleManager';
import CalculatorManager from '@/components/admin/CalculatorManager';
import ImageAnnotator from '@/components/admin/ImageAnnotator';
import LandingPageManager from '@/components/admin/LandingPageManager';
import CustomPageManager from '@/components/admin/CustomPageManager';
import { generateId } from '@/components/admin/shared/utils';
import CloneFeatureModal from '@/components/admin/shared/CloneFeatureModal';
import CloneModuleModal from '@/components/admin/shared/CloneModuleModal';
import { v4 as uuidv4 } from 'uuid';

// Consts
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function AdminPage() {
    const {
        stagingModules, addStagingModule, updateStagingModule, deleteStagingModule, reorderStagingModules, fetchStagingModules,
        calculatorModules, addCalculatorModule, updateCalculatorModule, deleteCalculatorModule, fetchCalculatorModules, reorderCalculatorModules,
        fetchMacros, fetchTemplates, fetchExpertConfig, updateCornerTitle, fetchUpdateCorner,
        fetchCustomPages
    } = useStore();

    // UI state
    const [activeTab, setActiveTab] = useState<'modules' | 'calculators' | 'settings' | 'expert' | 'updates' | 'annotator' | 'landing' | 'pages'>('modules');
    const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
    const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({ 'General': true });

    // Component-specific state
    const [draftModule, setDraftModule] = useState<StagingModule | null>(null);
    const [moduleTab, setModuleTab] = useState<'features' | 'llm' | 'info'>('features');
    const [featureToClone, setFeatureToClone] = useState<FeatureItem | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const [draftCalculator, setDraftCalculator] = useState<CalculatorModule | null>(null);
    const [calculatorTab, setCalculatorTab] = useState<'inputs' | 'formula' | 'info'>('inputs');

    // Cloning state
    const [moduleToClone, setModuleToClone] = useState<StagingModule | null>(null);

    // Initialization
    React.useEffect(() => {
        if (fetchStagingModules) fetchStagingModules();
        if (fetchCalculatorModules) fetchCalculatorModules();
        if (fetchMacros) fetchMacros();
        if (fetchTemplates) fetchTemplates();
        if (fetchExpertConfig) fetchExpertConfig();
        if (fetchUpdateCorner) fetchUpdateCorner();
        if (fetchCustomPages) fetchCustomPages();
    }, [fetchStagingModules, fetchCalculatorModules, fetchMacros, fetchTemplates, fetchExpertConfig, fetchUpdateCorner, fetchCustomPages]);

    // Handlers
    const handleNewModule = () => {
        const newModule: StagingModule = {
            id: generateId(),
            title: 'New Staging Module',
            features: []
        };
        addStagingModule(newModule);
        setSelectedModuleId(newModule.id);
        setDraftModule(newModule);
        setModuleTab('features');
        setActiveTab('modules');
    };

    const handleSelectModule = (module: StagingModule) => {
        setSelectedModuleId(module.id);
        setDraftModule(JSON.parse(JSON.stringify(module))); // Deep copy
        setModuleTab('features');
        setActiveTab('modules');
    };

    const handleSaveModule = async () => {
        if (draftModule) {
            setIsSaving(true);
            try {
                const saved = await updateStagingModule(draftModule.id, draftModule);
                setDraftModule(JSON.parse(JSON.stringify(saved))); // Refresh draft with server response
                alert('Module Saved Successfully!');
            } catch (error) {
                console.error('Save failed:', error);
                alert('Failed to save module. Please try again.');
            } finally {
                setIsSaving(false);
            }
        }
    };

    const handleDeleteModule = (id: string) => {
        const moduleToDelete = stagingModules.find(m => m.id === id);
        const parentId = moduleToDelete?.parentModuleId;
        const isChild = !!parentId;

        if (confirm(`Are you sure you want to delete this ${isChild ? 'TAB' : 'MODULE'}?`)) {
            deleteStagingModule(id);
            if (selectedModuleId === id) {
                if (isChild && parentId) {
                    const parentModule = stagingModules.find(m => m.id === parentId);
                    if (parentModule) handleSelectModule(parentModule);
                } else {
                    setSelectedModuleId(null);
                    setDraftModule(null);
                }
            }
        }
    };

    const handleExportModule = async (moduleId: string) => {
        try {
            const response = await fetch(`${API_URL}/api/staging-modules/${moduleId}/export`);
            if (!response.ok) throw new Error('Export failed');
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const contentDisposition = response.headers.get('Content-Disposition');
            const filenameMatch = contentDisposition?.match(/filename="(.+)"/);
            a.download = filenameMatch?.[1] || 'module.json';
            a.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Export error:', error);
            alert(`Export failed: ${error}`);
        }
    };

    const handleExportAllModules = async () => {
        try {
            const response = await fetch(`${API_URL}/api/staging-modules/export/all`);
            if (!response.ok) throw new Error('Export failed');
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const contentDisposition = response.headers.get('Content-Disposition');
            const filenameMatch = contentDisposition?.match(/filename="(.+)"/);
            a.download = filenameMatch?.[1] || 'all-modules.json';
            a.click();
            URL.revokeObjectURL(url);
            alert('All modules exported successfully!');
        } catch (error) {
            console.error('Export error:', error);
            alert(`Export failed: ${error}`);
        }
    };

    const handleImportModule = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(`${API_URL}/api/staging-modules/import`, {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            if (!response.ok) {
                alert(`Import failed: ${result.error}`);
                return;
            }
            alert(`Successfully imported ${result.imported} module(s)`);
            if (fetchStagingModules) await fetchStagingModules();
        } catch (error) {
            console.error('Import error:', error);
            alert(`Import failed: ${error}`);
        } finally {
            e.target.value = '';
        }
    };

    const handleNewCalculator = () => {
        const newCalc: CalculatorModule = {
            id: generateId(),
            title: 'New Calculator',
            inputs: [],
            formula: ''
        };
        addCalculatorModule(newCalc);
        setSelectedModuleId(newCalc.id);
        setDraftCalculator(newCalc);
        setDraftModule(null);
        setActiveTab('calculators');
    };

    const handleSelectCalculator = (calc: CalculatorModule) => {
        setSelectedModuleId(calc.id);
        setDraftCalculator(JSON.parse(JSON.stringify(calc)));
        setDraftModule(null);
        setActiveTab('calculators');
        if (calc.id === 'recist') setCalculatorTab('info');
    };

    const handleSaveCalculator = async () => {
        if (draftCalculator) {
            setIsSaving(true);
            try {
                const saved = await updateCalculatorModule(draftCalculator.id, draftCalculator);
                setDraftCalculator(JSON.parse(JSON.stringify(saved)));
                alert('Calculator Saved Successfully!');
            } catch (error) {
                console.error('Save failed:', error);
                alert('Failed to save calculator. Please try again.');
            } finally {
                setIsSaving(false);
            }
        }
    };

    const handleDeleteCalculator = (id: string) => {
        if (confirm('Delete this calculator?')) {
            deleteCalculatorModule(id);
            if (selectedModuleId === id) {
                setSelectedModuleId(null);
                setDraftCalculator(null);
            }
        }
    };

    const handleExportCalculator = async (calcId: string) => {
        try {
            const response = await fetch(`${API_URL}/api/calculator-modules/${calcId}/export`);
            if (!response.ok) throw new Error('Export failed');
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const contentDisposition = response.headers.get('Content-Disposition');
            const filenameMatch = contentDisposition?.match(/filename="(.+)"/);
            a.download = filenameMatch?.[1] || 'calculator.json';
            a.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Export error:', error);
            alert(`Export failed: ${error}`);
        }
    };

    const handleImportCalculator = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(`${API_URL}/api/calculator-modules/import`, {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            if (!response.ok) {
                alert(`Import failed: ${result.error}`);
                return;
            }
            alert(`Successfully imported ${result.imported} calculator(s)`);
            if (fetchCalculatorModules) await fetchCalculatorModules();
        } catch (error) {
            console.error('Import error:', error);
            alert(`Import failed: ${error}`);
        } finally {
            e.target.value = '';
        }
    };

    // --- CLONING LOGIC ---

    // Recursive Helper: Regenerate IDs for the cloned tree
    const regenerateTreeIds = (feature: FeatureItem): FeatureItem => {
        const newFeatureId = uuidv4();
        const newOptions = feature.options?.map((opt: Option) => {
            const newOptionId = uuidv4();
            return {
                ...opt,
                id: newOptionId,
                subFeatures: opt.subFeatures?.map((sf: FeatureItem) => {
                    const clonedSub = regenerateTreeIds(sf);
                    clonedSub.parentId = newFeatureId;
                    clonedSub.parentOptionId = newOptionId;
                    return clonedSub;
                })
            };
        });

        return {
            ...feature,
            id: newFeatureId,
            options: newOptions,
            subFeatures: feature.subFeatures?.map((sf: FeatureItem) => {
                const clonedSub = regenerateTreeIds(sf);
                clonedSub.parentId = newFeatureId;
                return clonedSub;
            })
        };
    };

    const handleDuplicateModule = () => {
        if (!draftModule) return;
        setModuleToClone(draftModule);
    };

    const performModuleClone = async (targetParentId: string | undefined) => {
        if (!moduleToClone) return;

        setIsSaving(true);
        try {
            const newModule: StagingModule = {
                ...JSON.parse(JSON.stringify(moduleToClone)),
                id: uuidv4(),
                title: `${moduleToClone.title} (Copy)`,
                features: moduleToClone.features.map(f => regenerateTreeIds(f)),
                parentModuleId: targetParentId,
            };

            // If target parent exists, adopt its categories to ensure valid structure
            if (targetParentId) {
                const parent = stagingModules.find(m => m.id === targetParentId);
                if (parent) {
                    newModule.mainCategory = parent.mainCategory;
                    newModule.subCategory = parent.subCategory;
                }
            }

            await addStagingModule(newModule);
            setSelectedModuleId(newModule.id);
            setDraftModule(JSON.parse(JSON.stringify(newModule)));
            setModuleToClone(null);
            alert('Module Cloned Successfully!');
        } catch (error) {
            console.error('Cloning failed:', error);
            alert('Failed to clone module. The server might be busy. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeepCloneFeature = async (targetModuleId: string, parentId?: string, parentType?: 'feature' | 'option') => {
        if (!featureToClone) return;

        setIsSaving(true);
        try {
            const clonedFeature = regenerateTreeIds(featureToClone);

            // Prepare the cloned feature with correct parentage relative to its new root
            if (parentId) {
                clonedFeature.parentId = parentType === 'feature' ? parentId : undefined;
                clonedFeature.parentOptionId = parentType === 'option' ? parentId : undefined;
            } else {
                clonedFeature.parentId = undefined;
                clonedFeature.parentOptionId = undefined;
            }

            const targetModule = stagingModules.find(m => m.id === targetModuleId);
            if (!targetModule) throw new Error('Target module not found');

            // Recursive helper to insert into the target tree
            const insertIntoFeatures = (features: FeatureItem[]): FeatureItem[] => {
                return features.map((f: FeatureItem) => {
                    if (f.id === parentId && parentType === 'feature') {
                        return {
                            ...f,
                            subFeatures: [...(f.subFeatures || []), { ...clonedFeature, parentId: f.id }]
                        };
                    }

                    const newOptions = f.options?.map((o: Option) => {
                        if (o.id === parentId && parentType === 'option') {
                            return {
                                ...o,
                                subFeatures: [...(o.subFeatures || []), { ...clonedFeature, parentId: f.id, parentOptionId: o.id }]
                            };
                        }
                        return {
                            ...o,
                            subFeatures: o.subFeatures ? insertIntoFeatures(o.subFeatures) : []
                        };
                    });

                    const newSubFeatures = f.subFeatures ? insertIntoFeatures(f.subFeatures) : undefined;

                    return {
                        ...f,
                        options: newOptions,
                        subFeatures: newSubFeatures
                    };
                });
            };

            let updatedFeatures: FeatureItem[];
            if (!parentId) {
                updatedFeatures = [...targetModule.features, clonedFeature];
            } else {
                updatedFeatures = insertIntoFeatures(targetModule.features);
            }

            // Update the target module
            const saved = await updateStagingModule(targetModuleId, { features: updatedFeatures });

            // If we are currently editing the target module, update the draft as well
            if (draftModule && draftModule.id === targetModuleId) {
                setDraftModule(JSON.parse(JSON.stringify(saved)));
            }

            alert(`Feature cloned to "${targetModule.title}" successfully!`);
            setFeatureToClone(null);
        } catch (error) {
            console.error('Feature cloning failed:', error);
            alert('Failed to clone feature. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    // --- SIDEBAR TREE HELPERS ---
    const tree = React.useMemo(() => {
        const treeMap = new Map<string, Map<string, { modules: StagingModule[], calculators: CalculatorModule[] }>>();

        const getInTree = (main: string, sub: string) => {
            if (!treeMap.has(main)) treeMap.set(main, new Map());
            const categories = treeMap.get(main)!;
            if (!categories.has(sub)) categories.set(sub, { modules: [], calculators: [] });
            return categories.get(sub)!;
        };

        stagingModules.filter(m => !m.parentModuleId).forEach(m => {
            const group = getInTree(m.mainCategory || 'General', m.subCategory || 'General');
            group.modules.push(m);
        });

        calculatorModules.forEach(c => {
            const group = getInTree(c.mainCategory || 'General', c.subCategory || 'Calculators');
            group.calculators.push(c);
        });

        return treeMap;
    }, [stagingModules, calculatorModules]);

    return (
        <div className="flex h-screen bg-dark-bg text-text-primary overflow-hidden font-sans">
            {/* Sidebar */}
            <div className="w-80 border-r border-dark-border bg-dark-surface flex flex-col shrink-0">
                <div className="p-4 border-b border-dark-border">
                    <h2 className="font-bold text-xl text-white mb-4">Admin Dashboard</h2>

                    <div className="flex items-center space-x-2 mb-4">
                        <Link href="/" className="w-full flex items-center justify-center px-3 py-2 text-sm font-medium bg-dark-bg hover:bg-dark-border border border-dark-border rounded-lg transition-colors text-text-secondary hover:text-white">
                            <Home size={16} className="mr-2" />
                            <span>Home</span>
                        </Link>
                    </div>

                    <div className="space-y-1 mb-6">
                        <button
                            onClick={() => { setActiveTab('landing'); setSelectedModuleId(null); }}
                            className={`w-full flex items-center px-3 py-2.5 rounded-xl text-left transition-all ${activeTab === 'landing' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'hover:bg-dark-bg text-text-secondary hover:text-white'}`}
                        >
                            <Globe size={18} className="mr-3" />
                            <span className="font-bold text-sm">Landing Page</span>
                        </button>
                        <button
                            onClick={() => { setActiveTab('pages'); setSelectedModuleId(null); }}
                            className={`w-full flex items-center px-3 py-2.5 rounded-xl text-left transition-all ${activeTab === 'pages' ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'hover:bg-dark-bg text-text-secondary hover:text-white'}`}
                        >
                            <FileText size={18} className="mr-3" />
                            <span className="font-bold text-sm">Site Pages</span>
                        </button>
                        <button
                            onClick={() => { setActiveTab('settings'); setSelectedModuleId(null); }}
                            className={`w-full flex items-center px-3 py-2.5 rounded-xl text-left transition-all ${activeTab === 'settings' ? 'bg-brand-primary text-white' : 'hover:bg-dark-bg text-text-secondary hover:text-white'}`}
                        >
                            <Settings size={18} className="mr-3" />
                            <span className="font-bold text-sm">Global Settings</span>
                        </button>
                        <button
                            onClick={() => { setActiveTab('expert'); setSelectedModuleId(null); }}
                            className={`w-full flex items-center px-3 py-2.5 rounded-xl text-left transition-all ${activeTab === 'expert' ? 'bg-cyan-600 text-white' : 'hover:bg-dark-bg text-text-secondary hover:text-white'}`}
                        >
                            <User size={18} className="mr-3" />
                            <span className="font-bold text-sm">Expert Voice Control</span>
                        </button>
                        <button
                            onClick={() => { setActiveTab('updates'); setSelectedModuleId(null); }}
                            className={`w-full flex items-center px-3 py-2.5 rounded-xl text-left transition-all ${activeTab === 'updates' ? 'bg-amber-600 text-white' : 'hover:bg-dark-bg text-text-secondary hover:text-white'}`}
                        >
                            <TrendingUp size={18} className="mr-3" />
                            <span className="font-bold text-sm">{updateCornerTitle}</span>
                        </button>
                        <button
                            onClick={() => { setActiveTab('annotator'); setSelectedModuleId(null); }}
                            className={`w-full flex items-center px-3 py-2.5 rounded-xl text-left transition-all ${activeTab === 'annotator' ? 'bg-purple-600 text-white' : 'hover:bg-dark-bg text-text-secondary hover:text-white'}`}
                        >
                            <MousePointer2 size={18} className="mr-3" />
                            <span className="font-bold text-sm">Smart Image Annotator</span>
                        </button>
                        <button
                            onClick={() => { setActiveTab('modules'); setSelectedModuleId(null); }}
                            className={`w-full flex items-center px-3 py-2.5 rounded-xl text-left transition-all ${activeTab === 'modules' || activeTab === 'calculators' ? 'bg-indigo-600 text-white' : 'hover:bg-dark-bg text-text-secondary hover:text-white'}`}
                        >
                            <Layout size={18} className="mr-3" />
                            <span className="font-bold text-sm">Protocol Developer</span>
                        </button>
                    </div>

                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.2em]">Protocol Tree</h3>
                        <div className="flex space-x-1">
                            <button onClick={handleNewModule} className="p-1 text-brand-primary hover:bg-brand-primary/10 rounded" title="New Module"><Plus size={16} /></button>
                            <button onClick={() => document.getElementById('module-import-input')?.click()} className="p-1 text-green-500 hover:bg-green-500/10 rounded" title="Import"><Layout size={16} /></button>
                            <button onClick={() => document.getElementById('calc-import-input')?.click()} className="p-1 text-indigo-400 hover:bg-indigo-400/10 rounded" title="Import Calculator"><CalculatorIcon size={16} /></button>
                            <button onClick={handleExportAllModules} className="p-1 text-purple-500 hover:bg-purple-500/10 rounded" title="Export All"><TrendingUp size={16} className="rotate-180" /></button>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-6">
                    {Array.from(tree.keys()).map(mainCat => (
                        <div key={mainCat} className="space-y-1">
                            <button
                                onClick={() => setExpandedCategories(prev => ({ ...prev, [mainCat]: !prev[mainCat] }))}
                                className="w-full flex items-center px-3 py-2 text-[11px] font-black text-white hover:bg-dark-bg/50 uppercase tracking-[0.1em] rounded-lg"
                            >
                                {expandedCategories[mainCat] ? <ChevronDown size={14} className="mr-2" /> : <ChevronRight size={14} className="mr-2" />}
                                {mainCat}
                            </button>

                            {expandedCategories[mainCat] && (
                                <div className="pl-4 border-l border-dark-border/50 ml-4 space-y-2">
                                    {Array.from(tree.get(mainCat)!.keys()).map(subCat => (
                                        <div key={subCat} className="space-y-1">
                                            <button
                                                onClick={() => setExpandedCategories(prev => ({ ...prev, [`${mainCat}-${subCat}`]: !prev[`${mainCat}-${subCat}`] }))}
                                                className="w-full flex items-center px-2 py-1 text-[10px] font-bold text-text-secondary hover:text-white uppercase"
                                            >
                                                {expandedCategories[`${mainCat}-${subCat}`] ? <ChevronDown size={12} className="mr-2" /> : <ChevronRight size={12} className="mr-2" />}
                                                {subCat}
                                            </button>

                                            {expandedCategories[`${mainCat}-${subCat}`] && (
                                                <div className="pl-2 space-y-0.5">
                                                    {tree.get(mainCat)!.get(subCat)!.modules.map(module => (
                                                        <button
                                                            key={module.id}
                                                            onClick={() => handleSelectModule(module)}
                                                            className={`w-full flex items-center px-3 py-2 rounded-lg text-sm transition-all ${selectedModuleId === module.id && activeTab === 'modules' ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30 font-semibold' : 'hover:bg-dark-bg text-text-secondary hover:text-white'}`}
                                                        >
                                                            <Layout size={14} className="mr-2 shrink-0" />
                                                            <span className="truncate">{module.title}</span>
                                                        </button>
                                                    ))}
                                                    {tree.get(mainCat)!.get(subCat)!.calculators.map(calc => (
                                                        <button
                                                            key={calc.id}
                                                            onClick={() => handleSelectCalculator(calc)}
                                                            className={`w-full flex items-center px-3 py-2 rounded-lg text-sm transition-all ${selectedModuleId === calc.id && activeTab === 'calculators' ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30 font-semibold' : 'hover:bg-dark-bg text-text-secondary hover:text-white'}`}
                                                        >
                                                            <CalculatorIcon size={14} className="mr-2 shrink-0" />
                                                            <span className="truncate">{calc.title}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Hidden Inputs */}
            <input id="module-import-input" type="file" accept=".json" className="hidden" onChange={handleImportModule} />
            <input id="calc-import-input" type="file" accept=".json" className="hidden" onChange={handleImportCalculator} />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-full bg-dark-bg overflow-hidden relative">
                {activeTab === 'landing' ? (
                    <LandingPageManager />
                ) : activeTab === 'pages' ? (
                    <CustomPageManager />
                ) : activeTab === 'annotator' ? (
                    <ImageAnnotator />
                ) : activeTab === 'updates' ? (
                    <SmartContentManager />
                ) : activeTab === 'expert' ? (
                    <ExpertVoiceManager />
                ) : activeTab === 'settings' ? (
                    <div className="p-8"><h1 className="text-2xl font-bold text-white mb-4">Global Settings</h1><p className="text-text-secondary">Settings logic here or in another component.</p></div>
                ) : activeTab === 'calculators' ? (
                    <CalculatorManager
                        draftCalculator={draftCalculator}
                        setDraftCalculator={setDraftCalculator}
                        calculatorTab={calculatorTab}
                        setCalculatorTab={setCalculatorTab}
                        handleSaveCalculator={handleSaveCalculator}
                        handleDeleteCalculator={handleDeleteCalculator}
                        handleExportCalculator={handleExportCalculator}
                        isSaving={isSaving}
                    />
                ) : (
                    <ModuleManager
                        draftModule={draftModule}
                        setDraftModule={setDraftModule}
                        moduleTab={moduleTab}
                        setModuleTab={setModuleTab}
                        selectedModuleId={selectedModuleId}
                        setSelectedModuleId={setSelectedModuleId}
                        setActiveTab={setActiveTab}
                        handleSaveModule={handleSaveModule}
                        handleDeleteModule={handleDeleteModule}
                        handleDuplicate={handleDuplicateModule}
                        handleExportModule={handleExportModule}
                        handleSelectModule={handleSelectModule}
                        setFeatureToClone={setFeatureToClone}
                        isSaving={isSaving}
                    />
                )}
            </div>

            {/* Modals */}
            {moduleToClone && (
                <CloneModuleModal
                    stagingModules={stagingModules}
                    currentModule={moduleToClone}
                    onClose={() => setModuleToClone(null)}
                    onClone={performModuleClone}
                />
            )}

            {featureToClone && (
                <CloneFeatureModal
                    stagingModules={stagingModules}
                    featureToClone={featureToClone}
                    onClose={() => setFeatureToClone(null)}
                    onClone={handleDeepCloneFeature}
                />
            )}
        </div>
    );
}

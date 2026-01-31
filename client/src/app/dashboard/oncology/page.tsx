'use client';

import React, { useState, SyntheticEvent } from 'react';
import Link from 'next/link';
import TemplateList from '@/components/TemplateList';
import TemplateFilter from '@/components/TemplateFilter';
import TranscriptionEditor from '@/components/TranscriptionEditor';
import OncologyReportPreview from '@/components/OncologyReportPreview'; // New Component
import MacrosManager from '@/components/MacrosManager';
import StagingModal from '@/components/StagingModal';
import CalculatorsModal from '@/components/CalculatorsModal';
import UserProfileModal from '@/components/UserProfileModal';

import { Menu, Settings, Keyboard, User, LogOut, ChevronLeft, ChevronRight, Activity, Layout } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ResizableBox, ResizeCallbackData } from 'react-resizable';
import 'react-resizable/css/styles.css';
import { useRouter } from 'next/navigation';

export default function OncologyDashboardPage() {
    const router = useRouter();
    // Drawer State
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    // Settings State
    const [isMacrosOpen, setIsMacrosOpen] = useState(false);
    const [isStagingOpen, setIsStagingOpen] = useState(false);
    const [isCalculatorsOpen, setIsCalculatorsOpen] = useState(false);
    const { userProfile, fetchStagingModules, fetchTemplates, fetchMacros, setModality, report } = useStore();

    // UI State
    const [middlePanelWidth, setMiddlePanelWidth] = useState(600);
    const [isTemplateListVisible, setIsTemplateListVisible] = useState(false); // Default collapsed
    const [templateFilters, setTemplateFilters] = useState<string[]>([]); // Template filter state

    // Auth Check
    React.useEffect(() => {
        if (!userProfile?.email) {
            router.push('/auth');
        }
    }, [userProfile, router]);

    // Fetch data
    React.useEffect(() => {
        setModality(''); // Clear any previous modality filter
        fetchStagingModules();
        fetchTemplates();
        fetchMacros();
    }, []);

    const handleSignOut = () => {
        router.push('/auth');
    };

    if (!userProfile?.email) return null;

    return (
        <main className="flex flex-col h-screen w-full bg-dark-bg text-text-primary overflow-hidden relative">
            {/* Header */}
            {/* Header */}
            <header className="h-14 border-b border-dark-border bg-dark-surface px-4 flex items-center justify-between shrink-0 z-10">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => setIsTemplateListVisible(!isTemplateListVisible)}
                        className="p-1 hover:text-white text-text-secondary transition-colors"
                        title={isTemplateListVisible ? "Close Sidebar" : "Open Sidebar"}
                    >
                        <Menu size={24} />
                    </button>

                    <div className="h-6 w-px bg-dark-border mx-2"></div>

                    <h1 className="text-lg font-semibold tracking-tight text-white flex items-center">
                        <span className="text-brand-primary mr-2">
                            <Activity size={20} />
                        </span>
                        Structured Reporting
                    </h1>
                </div>

                <div className="flex items-center space-x-3">
                    <Link
                        href="/"
                        className="px-3 py-1.5 text-sm font-medium bg-dark-border rounded hover:bg-slate-600 transition-colors flex items-center space-x-2 text-text-secondary hover:text-white"
                    >
                        <Layout size={16} />
                        <span>Home</span>
                    </Link>

                    <button
                        onClick={() => setIsStagingOpen(true)}
                        className="px-3 py-1.5 text-sm font-medium bg-brand-primary/10 text-brand-primary border border-brand-primary/20 rounded hover:bg-brand-primary/20 transition-colors flex items-center space-x-2 shadow-lg shadow-brand-primary/5"
                    >
                        <Activity size={16} />
                        <span>Structured Templates</span>
                    </button>

                    <button
                        onClick={() => setIsMacrosOpen(true)}
                        className="px-3 py-1.5 text-sm font-medium bg-dark-border rounded hover:bg-slate-600 transition-colors flex items-center space-x-2 text-text-secondary hover:text-white"
                    >
                        <Keyboard size={16} />
                        <span>Macros</span>
                    </button>
                </div>
            </header>

            {/* Modals */}
            {isStagingOpen && <StagingModal onClose={() => setIsStagingOpen(false)} />}
            {isCalculatorsOpen && <CalculatorsModal onClose={() => setIsCalculatorsOpen(false)} />}
            {isMacrosOpen && <MacrosManager onClose={() => setIsMacrosOpen(false)} />}
            {isProfileOpen && <UserProfileModal onClose={() => setIsProfileOpen(false)} />}

            {/* Main Drawer Removed */}

            {/* Main Workspace */}
            <div className="flex-1 flex overflow-hidden">

                {/* Column 1: Template List (Collapsible) */}
                {isTemplateListVisible && (
                    <div className="w-[350px] flex flex-col border-r border-dark-border bg-dark-surface shrink-0 transition-all duration-300">
                        {/* Sidebar Header with Mode Switcher & Toggle */}
                        <div className="p-3 border-b border-dark-border bg-dark-bg/50 flex flex-col space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Navigation</span>
                                <button
                                    onClick={() => setIsTemplateListVisible(false)}
                                    className="p-1 hover:bg-dark-border rounded text-text-secondary"
                                    title="Collapse Sidebar"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                            </div>

                            {/* Unified Navigation Items */}
                            <div className="space-y-1">
                                <Link
                                    href="/dashboard/standard"
                                    className="w-full px-3 py-2 text-xs font-medium bg-dark-border/50 text-text-secondary hover:text-white hover:bg-dark-border rounded transition-colors flex items-center space-x-2"
                                >
                                    <Layout size={14} />
                                    <span>Standard Mode</span>
                                </Link>
                                <button
                                    onClick={() => setIsProfileOpen(true)}
                                    className="w-full px-3 py-2 text-xs font-medium bg-dark-border/50 text-text-secondary hover:text-white hover:bg-dark-border rounded transition-colors flex items-center space-x-2"
                                >
                                    <User size={14} />
                                    <span>Profile</span>
                                </button>
                            </div>

                            <div className="h-px bg-dark-border w-full my-1"></div>

                            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Templates</span>

                            {/* Template Filter */}
                            <TemplateFilter
                                selectedFilters={templateFilters}
                                onFilterChange={setTemplateFilters}
                                allowedModalities={['CT', 'MRI']}
                            />
                        </div>
                        <TemplateList selectedTagFilters={templateFilters} />
                    </div>
                )}

                {/* Collapsed State Trigger REMOVED - Controlled by Header Menu Button now */}

                {/* Resizable Middle Panel Container - Removed as per user request for Structured workflow */}
                {/* 
                {!report && (
                    <ResizableBox
                        width={middlePanelWidth}
                        height={Infinity}
                        axis="x"
                        minConstraints={[400, Infinity]}
                        maxConstraints={[1200, Infinity]}
                        className="border-r border-dark-border bg-dark-surface flex flex-col relative z-0"
                        handle={<span className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-purple-500/50 z-50 transition-colors" />}
                        onResize={(e: SyntheticEvent, data: ResizeCallbackData) => setMiddlePanelWidth(data.size.width)}
                    >
                        <div className="w-full h-full flex flex-col">
                            <div className="p-2 border-b border-dark-border bg-dark-bg text-center text-xs font-medium text-text-secondary">
                                Transcription / Findings
                            </div>
                            <TranscriptionEditor />
                        </div>
                    </ResizableBox>
                )}
                */}

                {/* Column 3: Oncology Report Preview (Right Sidebar - Takes remaining space) */}
                <div className="flex-1 bg-dark-surface flex flex-col min-w-[300px]">
                    <div className="p-2 border-b border-dark-border bg-dark-bg text-center text-xs font-medium text-text-secondary">
                        Final Report Output
                    </div>
                    <OncologyReportPreview />
                </div>
            </div>
        </main >
    );
}

'use client';

import React, { useState, SyntheticEvent } from 'react';
import Link from 'next/link';
import TemplateList from '@/components/TemplateList';
import TemplateFilter from '@/components/TemplateFilter';
import TranscriptionEditor from '@/components/TranscriptionEditor';
import ReportPreview from '@/components/ReportPreview';
import MacrosManager from '@/components/MacrosManager';
import StagingModal from '@/components/StagingModal';
import CalculatorsModal from '@/components/CalculatorsModal';
import UserProfileModal from '@/components/UserProfileModal';

import { Menu, Settings, Keyboard, User, FileText, Lightbulb, LogOut, ChevronDown, ChevronUp, Calculator, Layout, Activity } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ResizableBox, ResizeCallbackData } from 'react-resizable';
import 'react-resizable/css/styles.css';
import { useRouter } from 'next/navigation';

export default function StandardDashboardPage() {
    const router = useRouter();
    // Drawer State
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    // Settings State
    const [expandedMenu, setExpandedMenu] = useState<string | null>('templates');
    const [isMacrosOpen, setIsMacrosOpen] = useState(false);
    const [isStagingOpen, setIsStagingOpen] = useState(false);
    const [isCalculatorsOpen, setIsCalculatorsOpen] = useState(false);
    const [templateFilters, setTemplateFilters] = useState<string[]>([]); // Template filter state
    const { userProfile, fetchStagingModules, fetchTemplates, fetchMacros, setModality } = useStore();

    // UI State
    const [middlePanelWidth, setMiddlePanelWidth] = useState(500);

    // Auth Check
    React.useEffect(() => {
        // Simple client-side protection
        // In a real app, validate token with backend or use Middleware
        if (!userProfile?.email) {
            router.push('/auth');
        }
    }, [userProfile, router]);

    // Fetch data from backend on mount
    React.useEffect(() => {
        setModality(''); // Clear any previous modality filter
        fetchStagingModules();
        fetchTemplates();
        fetchMacros();
    }, []);

    const handleSignOut = () => {
        // Clear token? For now just redirect
        router.push('/auth');
    };

    if (!userProfile?.email) return null; // Avoid flashing protected content

    return (
        <main className="flex flex-col h-screen w-full bg-dark-bg text-text-primary overflow-hidden relative">
            {/* Header */}
            <header className="h-14 border-b border-dark-border bg-dark-surface px-4 flex items-center justify-between shrink-0 z-10">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => setIsDrawerOpen(true)}
                        className="p-1 hover:text-white text-text-secondary transition-colors"
                    >
                        <Menu size={24} />
                    </button>

                    <div className="h-6 w-px bg-dark-border mx-2"></div>

                    <h1 className="text-lg font-semibold tracking-tight text-white flex items-center">
                        <span className="text-brand-primary mr-2">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                        </span>
                        Free Reporting Studio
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
                        className="px-3 py-1.5 text-sm font-medium bg-brand-primary/10 border border-brand-primary/30 text-brand-primary rounded hover:bg-brand-primary/20 transition-colors flex items-center space-x-2"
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
            </header >

            {/* Modals */}
            {isStagingOpen && <StagingModal onClose={() => setIsStagingOpen(false)} />}
            {isCalculatorsOpen && <CalculatorsModal onClose={() => setIsCalculatorsOpen(false)} />}
            {isMacrosOpen && <MacrosManager onClose={() => setIsMacrosOpen(false)} />}
            {isProfileOpen && <UserProfileModal onClose={() => setIsProfileOpen(false)} />}

            {/* Main Drawer (Sidebar) */}
            {
                isDrawerOpen && (
                    <>
                        {/* Backdrop */}
                        <div
                            className="absolute inset-0 bg-black/50 backdrop-blur-sm z-40"
                            onClick={() => setIsDrawerOpen(false)}
                        />

                        {/* Drawer Content */}
                        <div className="absolute top-0 left-0 h-full w-80 bg-dark-surface border-r border-dark-border z-50 shadow-2xl flex flex-col animate-in slide-in-from-left duration-200">
                            <div className="p-4 flex items-center justify-between border-b border-dark-border">
                                <h2 className="text-lg font-semibold text-white">Studio Settings</h2>
                                <button onClick={() => setIsDrawerOpen(false)} className="text-text-secondary hover:text-white">
                                    <span className="sr-only">Close</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto py-2">
                                {/* Menu Items */}
                                <div className="px-2 space-y-1">
                                    <button
                                        onClick={() => setIsProfileOpen(true)}
                                        className="w-full flex items-center px-4 py-3 text-text-secondary hover:bg-dark-bg hover:text-white rounded-lg transition-colors text-left"
                                    >
                                        <User size={18} className="mr-3" />
                                        <span>Physician Profile</span>
                                    </button>

                                    <Link
                                        href="/dashboard/oncology"
                                        className="w-full flex items-center px-4 py-3 text-text-secondary hover:bg-dark-bg hover:text-white rounded-lg transition-colors text-left"
                                    >
                                        <Activity size={18} className="mr-3 text-brand-primary" />
                                        <span>Structured Reporting</span>
                                    </Link>

                                    {/* Templates Section */}
                                    <div className="space-y-1">
                                        <button
                                            onClick={() => setExpandedMenu(expandedMenu === 'templates' ? null : 'templates')}
                                            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors text-left justify-between ${expandedMenu === 'templates' ? 'bg-dark-bg text-white' : 'text-text-secondary hover:bg-dark-bg hover:text-white'}`}
                                        >
                                            <div className="flex items-center">
                                                <Layout size={18} className="mr-3" />
                                                <span>Templates</span>
                                            </div>
                                            {expandedMenu === 'templates' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </button>

                                        {expandedMenu === 'templates' && (
                                            <div className="px-2 py-2 space-y-3 bg-dark-bg/50 mx-2 rounded border border-dark-border">
                                                <div className="space-y-2">
                                                    {/* Template Filter */}
                                                    <TemplateFilter
                                                        selectedFilters={templateFilters}
                                                        onFilterChange={setTemplateFilters}
                                                        allowedModalities={['CT', 'MRI', 'USG', 'X-ray']}
                                                    />

                                                    {/* Container with fixed height to allow internal scrolling of template list */}
                                                    <div className="h-[400px] border border-dark-border rounded bg-dark-surface flex flex-col">
                                                        <TemplateList selectedTagFilters={templateFilters} />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="my-2 border-t border-dark-border"></div>

                                    <button
                                        onClick={handleSignOut}
                                        className="w-full flex items-center px-4 py-3 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors text-left"
                                    >
                                        <LogOut size={18} className="mr-3" />
                                        <span>Sign Out</span>
                                    </button>
                                </div>
                            </div>

                            {/* User Profile Footer */}
                            <div className="p-4 border-t border-dark-border bg-dark-bg/50">
                                <div className="flex items-center space-x-3">
                                    <div className="h-10 w-10 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary font-bold border border-brand-primary/20 uppercase">
                                        {userProfile?.name ? userProfile.name.charAt(0) + (userProfile.name.split(' ')[1]?.charAt(0) || '') : 'DP'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-white truncate">{userProfile?.name || 'Dr. Not Set'}</p>
                                        <p className="text-xs text-text-secondary truncate">{userProfile?.designation || 'Specialist'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )
            }

            {/* Main Workspace */}
            <div className="flex-1 flex overflow-hidden">
                {/* Resizable Middle Panel Container */}
                <ResizableBox
                    width={middlePanelWidth}
                    height={Infinity}
                    axis="x"
                    minConstraints={[300, Infinity]}
                    maxConstraints={[1200, Infinity]}
                    className="border-r border-dark-border bg-dark-surface flex flex-col relative z-0"
                    handle={<span className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-brand-primary/50 z-50 transition-colors" />}
                    onResize={(e: SyntheticEvent, data: ResizeCallbackData) => setMiddlePanelWidth(data.size.width)}
                >
                    <div className="w-full h-full flex flex-col">
                        <TranscriptionEditor />
                    </div>
                </ResizableBox>

                {/* Column 3: Report (Right Sidebar - Takes remaining space) */}
                <div className="flex-1 bg-dark-surface flex flex-col min-w-[300px]">
                    <ReportPreview />
                </div>
            </div>
        </main >
    );
}

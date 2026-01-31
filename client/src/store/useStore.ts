'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface Template {
    id: string;
    title: string;
    modality: string;
    gender?: 'Male' | 'Female' | 'Both'; // Defaults to 'Both' for backward compatibility
    contrast?: 'Plain' | 'Contrast';
    tags?: string[]; // Filter tags: CT, MRI, Plain, Contrast, Male, Female
    oncologyInstructions?: string; // Prompt override for oncology mode
    content: string;
}

export interface Macro {
    id: string;
    abbreviation: string;
    fullText: string;
}

export interface Option {
    id: string;
    label: string;
    value: string;
    reportText?: string; // Text to display in report if selected
    stageTag?: string; // "T4a", "N1"
    subFeatures?: FeatureItem[]; // Nested features shown when this option is selected
    impressionBin?: 'positive' | 'negative' | 'none'; // Category for binary grouping
    isNormal?: boolean; // Part of the normal template
}

export interface FeatureItem {
    id: string;
    label: string;
    reportText?: string; // Text to display in report if this feature is "true" (for checkboxes)
    type: 'select' | 'radio' | 'checkbox' | 'text' | 'number';
    options?: Option[];
    subFeatures?: FeatureItem[]; // Direct sub-features (not tied to option selection)
    parentId?: string;
    parentOptionId?: string;
    excludeFromReport?: boolean; // If true, excluded from main text generation
    layout?: 'default' | 'vertical' | 'horizontal_stacked' | 'compact';
    reportFormat?: 'inline' | 'stacked' | 'bulleted' | 'numbered' | 'semicolon';
    allowMultiple?: boolean; // For 'select' type: allow multiple selections
    isNormal?: boolean; // For checkbox type: normally selected
    placeholder?: string; // Instructional text for text/number inputs
    impressionDisplay?: 'standalone' | 'grouped' | 'hidden'; // How to display in grouped impression
}


export interface LLMConfig {
    systemInstruction: string;
    outputContract: string;
    rules: string[];
    styleGuide: string;
    fewShotExamples: { input: string; output: string }[];
}

export interface InfoSection {
    id: string;
    title: string;       // e.g., "Staging", "Pitfalls", "Imaging Protocol"
    content: string;     // HTML content from TipTap
    isDefault?: boolean; // To identify core sections
    titleColor?: string; // Optional custom title color
    titleBgColor?: string; // Optional custom title background color
}

export interface StagingModule {
    id: string;
    title: string;
    category?: string; // Legacy/Basic category
    mainCategory?: string; // e.g. "Oncology", "MSK"
    subCategory?: string; // e.g. "Head & Neck", "Knee"
    parentModuleId?: string; // Link to parent module for tabbed view
    tabOrder?: number; // Order within parent (1, 2, 3...)
    tabName?: string; // Optional custom tab name
    subGroupOrder?: number; // Order of the sub-header within main category
    moduleOrder?: number; // Order of the individual module
    allowMultiLesion?: boolean; // Toggle for "Add new lesion" button
    enableNormalTemplate?: boolean; // Toggle for "Normal Template" switch in UI
    features: FeatureItem[];
    llmConfig?: LLMConfig;
    positiveGroupHeader?: string; // Custom header for involved structures
    negativeGroupHeader?: string; // Custom header for not involved structures
    informationContent?: string; // Legacy: Markdown/HTML content for the "Info" tab
    structuredInfo?: InfoSection[]; // New: Segregated info sections
}

export type CalculatorInputType = 'TEXT_NUMBER' | 'RADIO' | 'DROPDOWN' | 'CHECKBOX' | 'SIZE_MODAL_TRIGGER';

export interface CalculatorInput {
    id: string;
    label: string;
    type: CalculatorInputType;
    helperText?: string;
    options?: {
        label: string;
        value: string;
        subInputs?: CalculatorInput[];
    }[];
    triggersSizeModal?: boolean;
    placeholder?: string; // Instructional text for number inputs
}

export interface ScoreRange {
    min: number;
    max: number;
    label: string;
    color?: string;
}

export interface CalculatorModule {
    id: string;
    title: string;
    category?: string; // Legacy
    mainCategory?: string;
    subCategory?: string;
    subGroupOrder?: number;
    moduleOrder?: number;
    inputs: CalculatorInput[];
    formula: string;
    scoreRanges?: ScoreRange[]; // Interpretation logic
    informationContent?: string; // Legacy: Markdown/HTML content for the "Info" tab
    structuredInfo?: InfoSection[]; // New: Segregated info sections
}

export interface ExpertCategory {
    id: string;
    name: string;
    inputType: 'checkbox' | 'dropdown';
    order: number;
}

export interface ExpertTag {
    id: string;
    categoryId: string;
    label: string;
    isPriority?: boolean;
}

export interface UpdateSection {
    id: string;
    title: string;
    description?: string;
    order: number;
    isCollapsed?: boolean; // UI state for collapsing
    layoutPosition: 'header' | 'footer' | 'left' | 'right' | 'none';
}

export interface UpdatePost {
    id: string;
    title: string;
    content: string; // The main content if needed
    smallContent?: string; // Concise summary
    sectionId: string;
    subsectionId?: string;
    isFeatured: boolean;
    order: number;
    postDate?: string; // Date of post
    metadata?: string; // Additional metadata
    targetSectionId?: string; // For linking to Smart Content
    targetPageId?: string;    // For linking to Smart Content
    targetTabId?: string;     // For linking to Smart Content
    isCollapsed?: boolean; // UI state for collapsing
    createdAt: string;
    updatedAt: string;
}

export interface SmartContentGrandchild {
    id: string;
    title: string;
    content: string;
    order: number;
}

export interface SmartContentChild {
    id: string;
    title: string;
    group?: string;
    order: number;
    content?: string;
    children?: SmartContentGrandchild[];
    tabs?: PageTab[]; // Added for Tabbed Layout
    isExpanded?: boolean; // UI state
}

export interface SmartContentParent {
    id: string;
    title: string;
    order: number;
    children: SmartContentChild[];
    isExpanded?: boolean; // UI state
}

export interface NavLink {
    id: string;
    label: string;
    url: string;
    isExternal?: boolean;
}

export interface LandingFeatureCard {
    id: string;
    iconName: string; // Lucide icon name
    title: string;
    description: string;
    url?: string;
    order: number;
}

export interface LandingStat {
    id: string;
    label: string;
    value: string;
    iconName: string;
}

export interface LandingTestimonial {
    id: string;
    name: string;
    role: string;
    quote: string;
    avatar?: string;
}

export interface LandingPartner {
    id: string;
    name: string;
    logo?: string;
}

export interface ModeCard {
    id: string;
    title: string;
    description: string;
    iconName: string;
    url: string;
    order: number;
}

export interface LandingPageConfig {
    branding: {
        logoName: string;
    };
    hero: {
        badgeText: string;
        title: string;
        subtitle: string;
        actions: { id: string; label: string; url: string; variant: 'primary' | 'secondary' }[];
    };
    features: LandingFeatureCard[];
    modesSection: {
        enabled: boolean;
        title?: string;
        subtitle?: string;
        cards: ModeCard[];
    };
    stats: {
        enabled: boolean;
        items: LandingStat[];
    };
    testimonials: {
        enabled: boolean;
        items: LandingTestimonial[];
    };
    partners: {
        enabled: boolean;
        items: LandingPartner[];
    };
    footer: {
        copyrightText: string;
        socialLinks: NavLink[];
        legalLinks: NavLink[];
    };
    headerLinks: NavLink[];
}

export interface DashboardCard {
    id: string;
    title: string;
    description: string;
    iconName: string;
    url: string;
}

export interface DashboardConfig {
    title: string;
    subtitle: string;
    cards: DashboardCard[];
    headerLinks: NavLink[];
}

export interface CardItem {
    id: string;
    title: string;
    subtitle?: string;
    description: string;
    imageUrl?: string;
    url?: string;
}

export interface PageTab {
    id: string;
    title: string;
    content: string;
    order: number;
}

export interface CustomPage {
    id: string;
    slug: string; // e.g. "about-us"
    title: string;
    content: string; // Used for Article type
    type?: 'article' | 'gallery' | 'tabs';
    cards?: CardItem[];
    tabs?: PageTab[];
    updatedAt: string;
}

export const DEFAULT_CALCULATORS: CalculatorModule[] = [
    {
        id: 'renal-nephrometry',
        title: 'Renal Nephrometry Score',
        mainCategory: 'General',
        subCategory: 'Calculators',
        category: 'Calculators',
        formula: 'r + e + n + l',
        inputs: [
            {
                id: 'r',
                label: 'Radius (R)',
                type: 'RADIO',
                options: [
                    { label: '≤4 cm', value: '1' },
                    { label: '4-7 cm', value: '2' },
                    { label: '≥7 cm', value: '3' }
                ]
            },
            {
                id: 'e',
                label: 'Exophytic/Endophytic (E)',
                type: 'RADIO',
                options: [
                    { label: '≥50% exophytic', value: '1' },
                    { label: '<50% exophytic', value: '2' },
                    { label: '100% endophytic', value: '3' }
                ]
            },
            {
                id: 'n',
                label: 'Nearness to collecting system (N)',
                type: 'RADIO',
                options: [
                    { label: '≥7 mm', value: '1' },
                    { label: '4-7 mm', value: '2' },
                    { label: '≤4 mm', value: '3' }
                ]
            },
            {
                id: 'a',
                label: 'Anterior/Posterior (A)',
                type: 'RADIO',
                helperText: 'No points allocated',
                options: [
                    { label: 'Anterior (a)', value: '0' },
                    { label: 'Posterior (p)', value: '0' },
                    { label: 'Neither (x)', value: '0' }
                ]
            },
            {
                id: 'l',
                label: 'Location relative to poles (L)',
                type: 'RADIO',
                options: [
                    { label: 'Entirely below/above', value: '1' },
                    { label: 'Crosses polar line', value: '2' },
                    { label: '>50% across / between lines', value: '3' }
                ]
            },
            {
                id: 'h',
                label: 'Hilar (h) suffix',
                type: 'CHECKBOX',
                helperText: 'Assigned as suffix if mass touches main renal artery or vein',
                options: [
                    { label: 'Touches main artery/vein (h)', value: '0' }
                ]
            }
        ],
        scoreRanges: [
            { min: 4, max: 6, label: 'Low Complexity', color: 'green' },
            { min: 7, max: 9, label: 'Moderate Complexity', color: 'yellow' },
            { min: 10, max: 12, label: 'High Complexity', color: 'red' }
        ]
    },
    {
        id: 'recist',
        title: 'RECIST 1.1',
        mainCategory: 'General',
        subCategory: 'Calculators',
        category: 'Calculators',
        formula: '', // Hardcoded component logic
        inputs: []
    }
];

export const DEFAULT_LANDING_CONFIG: LandingPageConfig = {
    branding: {
        logoName: 'Radiology Studio'
    },
    hero: {
        badgeText: 'New: Multi-Specialty Structured Templates',
        title: 'The Future of Radiological Reporting',
        subtitle: 'An advanced AI-powered workstation designed for speed and precision. Automate transcription, calculate scores, and generate structured reports in seconds.',
        actions: [
            { id: '1', label: 'Explore Modes', url: '#modes', variant: 'primary' },
            { id: '2', label: 'Watch Demo', url: '#', variant: 'secondary' }
        ]
    },
    features: [
        {
            id: '1',
            iconName: 'Zap',
            title: 'Instant Transcription',
            description: 'Real-time speech-to-text specifically tuned for medical terminology and complex radiological syntax.',
            order: 0
        },
        {
            id: '2',
            iconName: 'Activity',
            title: 'Structured Templates',
            description: 'Interactive protocols for Oncology, MSK, cardiac, and more with automatic report integration.',
            order: 1
        },
        {
            id: '3',
            iconName: 'Shield',
            title: 'Secure & Compliant',
            description: 'Enterprise-grade security with encrypted data storage and secure authentication layers.',
            order: 2
        }
    ],
    modesSection: {
        enabled: true,
        title: 'Choose Your Workflow',
        subtitle: 'Select the specialized mode that best matches your current session',
        cards: [
            {
                id: 'free',
                title: 'Free Reporting',
                description: 'Conventional 3-column workflow for rapid dictation, macro insertion, and free-text generation. Best for general radiology.',
                iconName: 'FileText',
                url: '/dashboard/standard',
                order: 0
            },
            {
                id: 'structured',
                title: 'Structured Reporting',
                description: 'Specialized protocols for Oncology, MSK, cardiac, and more. Enhanced with interactive findings and auto-staging.',
                iconName: 'Activity',
                url: '/dashboard/oncology',
                order: 1
            },
            {
                id: 'follow-up',
                title: 'Follow-up Mode',
                description: 'Dedicated workflow for longitudinal tracking. Auto-compares prior reports, tracks lesion growth, and generates comparative impressions instantly.',
                iconName: 'Settings',
                url: '/dashboard/follow-up',
                order: 2
            }
        ]
    },
    footer: {
        copyrightText: '© 2024 Radiology Studio. All rights reserved.',
        socialLinks: [
            { id: 's1', label: 'LinkedIn', url: '#' },
            { id: 's2', label: 'Twitter', url: '#' }
        ],
        legalLinks: [
            { id: 'l1', label: 'Privacy Policy', url: '#' },
            { id: 'l2', label: 'Terms of Service', url: '#' }
        ]
    },
    headerLinks: [
        { id: 'h1', label: 'Expert Voice', url: '/dashboard/expert-voice' },
        { id: 'h2', label: 'Admin', url: '/admin' },
        { id: 'h3', label: 'Sign In', url: '/auth' }
    ],
    stats: {
        enabled: false,
        items: [
            { id: 's1', label: 'Reports Generated', value: '5k+', iconName: 'FileText' },
            { id: 's2', label: 'Support Available', value: '24/7', iconName: 'Activity' },
            { id: 's3', label: 'Secure Storage', value: '100%', iconName: 'Shield' }
        ]
    },
    testimonials: {
        enabled: false,
        items: [
            { id: 't1', name: 'Dr. Sarah Chen', role: 'Radiologist', quote: 'Radiology Studio has transformed our workflow speed.' }
        ]
    },
    partners: {
        enabled: false,
        items: [
            { id: 'p1', name: 'RadTech Institute' }
        ]
    }
};

export const DEFAULT_DASHBOARD_CONFIG: DashboardConfig = {
    title: "Select Reporting Mode",
    subtitle: "Choose the specialized workflow that best matches your current session.",
    cards: [
        {
            id: 'free',
            title: 'Free Reporting',
            description: 'Conventional 3-column workflow for rapid dictation, macro insertion, and free-text generation. Best for general radiology.',
            iconName: 'FileText',
            url: '/dashboard/standard'
        },
        {
            id: 'structured',
            title: 'Structured Reporting',
            description: 'Specialized protocols for Oncology, MSK, cardiac, and more. Enhanced with interactive findings and auto-staging.',
            iconName: 'Activity',
            url: '/dashboard/oncology'
        },
        {
            id: 'follow-up',
            title: 'Follow-up Mode',
            description: 'Dedicated workflow for longitudinal tracking. Auto-compares prior reports, tracks lesion growth, and generates comparative impressions instantly.',
            iconName: 'Settings',
            url: '/dashboard/follow-up'
        }
    ],
    headerLinks: [
        { id: '1', label: 'Home', url: '/' },
        { id: '2', label: 'Expert Voice', url: '/dashboard/expert-voice' },
        { id: '3', label: 'Admin', url: '/admin' }
    ]
};

export interface UserProfile {
    name: string;
    designation: string;
    institution: string;
    dob: string;
    email: string;
    planDetails: string;
    // Expert Voice Fields
    expertBio?: string;
    expertSubspecialty?: string;
    yearsExperience?: string;
    profilePhoto?: string;
}

export interface Notification {
    id: string;
    postId: string;
    message: string;
    read: boolean;
    timestamp: string;
}

interface AppState {
    modalities: string[];
    selectedModality: string;
    setModality: (modality: string) => void;

    templates: Template[];
    setTemplates: (templates: Template[]) => void;
    fetchTemplates: () => Promise<void>;
    selectedTemplate: Template | null;
    selectTemplate: (template: Template | null) => void;
    deleteTemplate: (id: string) => void;

    // Gender Filter
    selectedGenderFilter: 'All' | 'Male' | 'Female' | 'Both';
    setGenderFilter: (filter: 'All' | 'Male' | 'Female' | 'Both') => void;

    selectedContrastFilter: 'All' | 'Plain' | 'Contrast';
    setContrastFilter: (filter: 'All' | 'Plain' | 'Contrast') => void;

    // Generic Macros logic
    macros: Macro[];
    setMacros: (macros: Macro[]) => void;
    fetchMacros: () => Promise<void>;
    addMacro: (macro: Macro) => void;
    updateMacro: (id: string, updates: Partial<Macro>) => void;
    deleteMacro: (id: string) => void;

    // Staging Modules (Dynamic)
    stagingModules: StagingModule[];
    addStagingModule: (module: StagingModule) => void;
    updateStagingModule: (id: string, updates: Partial<StagingModule>) => void;
    deleteStagingModule: (id: string) => void;
    reorderStagingModules: (modules: StagingModule[]) => void;
    fetchStagingModules: () => Promise<void>;

    // Calculator Modules
    calculatorModules: CalculatorModule[];
    addCalculatorModule: (module: CalculatorModule) => void;
    updateCalculatorModule: (id: string, updates: Partial<CalculatorModule>) => void;
    deleteCalculatorModule: (id: string) => void;
    fetchCalculatorModules: () => Promise<void>;
    reorderCalculatorModules: (modules: CalculatorModule[]) => void;
    deduplicateCalculators: () => void;

    transcription: string;
    setTranscription: (text: string) => void;

    report: string;
    setReport: (text: string) => void;

    isRecording: boolean;
    setIsRecording: (isRecording: boolean) => void;

    // New Split API Key State
    apiKeys: {
        stt: string; // Groq Whisper
        llm: string; // OpenAI/GPT OSS
    };
    setApiKeys: (keys: { stt: string; llm: string }) => void;

    resetReportSession: () => void;

    // User Profile State
    userProfile: UserProfile;
    setUserProfile: (profile: UserProfile) => void;



    // RECIST Info
    recistInfo: string;
    setRecistInfo: (info: string) => void;

    // Global LLM Instruction
    llmGlobalInstruction: string;
    setLlmGlobalInstruction: (instruction: string) => void;

    // Selected Staging Module (for LLM config)
    selectedStagingModuleId: string | null;
    setSelectedStagingModuleId: (id: string | null) => void;

    // AI Model Selection
    selectedModel: string;
    setSelectedModel: (model: string) => void;

    // Expert Voice Config
    expertCategories: ExpertCategory[];
    expertTags: ExpertTag[];
    fetchExpertConfig: () => Promise<void>;
    addExpertCategory: (category: Omit<ExpertCategory, 'id'>) => Promise<void>;
    updateExpertCategory: (id: string, updates: Partial<ExpertCategory>) => Promise<void>;
    deleteExpertCategory: (id: string) => Promise<void>;
    addExpertTag: (tag: Omit<ExpertTag, 'id'>) => Promise<void>;
    updateExpertTag: (id: string, updates: Partial<ExpertTag>) => Promise<void>;
    deleteExpertTag: (id: string) => Promise<void>;

    // Expert Bookmarks & Notifications (V2.9)
    followedTagIds: string[];
    notifications: Notification[];
    isBookmarkModalOpen: boolean;
    setBookmarkModalOpen: (open: boolean) => void;
    setFollowedTags: (tagIds: string[]) => void;
    addNotification: (notif: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
    markNotificationRead: (id: string) => void;

    // Update Corner (V4.0)
    updateCornerTitle: string;
    updateSections: UpdateSection[];
    updatePosts: UpdatePost[];
    fetchUpdateCorner: () => Promise<void>;
    addUpdateSection: (section: Omit<UpdateSection, 'id'>) => Promise<void>;
    updateUpdateSection: (id: string, updates: Partial<UpdateSection>) => Promise<void>;
    deleteUpdateSection: (id: string) => Promise<void>;
    addUpdatePost: (post: Omit<UpdatePost, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
    updateUpdatePost: (id: string, updates: Partial<UpdatePost>) => Promise<void>;
    deleteUpdatePost: (id: string) => Promise<void>;
    saveUpdateCornerBulk: (sections: UpdateSection[], posts: UpdatePost[], title?: string) => Promise<void>;

    // Smart Content (V4.1)
    smartContentHierarchy: SmartContentParent[];
    fetchSmartContent: () => Promise<void>;
    saveSmartContentHierarchy: (hierarchy: SmartContentParent[]) => Promise<void>;

    // Landing Page Manager (V5.0)
    landingConfig: LandingPageConfig;
    fetchLandingConfig: () => Promise<void>;
    saveLandingConfig: (config: LandingPageConfig) => Promise<void>;

    // Custom Pages (V5.1)
    customPages: CustomPage[];
    fetchCustomPages: () => Promise<void>;
    addCustomPage: (page: Omit<CustomPage, 'id' | 'updatedAt'>) => Promise<void>;
    updateCustomPage: (id: string, updates: Partial<CustomPage>) => Promise<void>;
    deleteCustomPage: (id: string) => void;

    // Dashboard Config (V5.2)
    dashboardConfig: DashboardConfig;
    fetchDashboardConfig: () => Promise<void>;
    saveDashboardConfig: (config: DashboardConfig) => Promise<void>;
}

export const useStore = create<AppState>()(
    persist(
        (set, get) => ({
            modalities: ['CT', 'MRI', 'USG', 'Xray'],
            selectedModality: '',
            setModality: (modality) => set({ selectedModality: modality }),

            templates: [],
            setTemplates: (templates) => set({ templates }),
            fetchTemplates: async () => {
                try {
                    const res = await fetch(`${API_URL}/api/templates`);
                    const data = await res.json();
                    if (Array.isArray(data)) {
                        set({ templates: data });
                    } else {
                        console.error("Templates data is not an array:", data);
                    }
                } catch (e) {
                    console.error("Failed to fetch templates", e);
                }
            },
            selectedTemplate: null,
            selectTemplate: (template) => {
                set({ selectedTemplate: template });
                if (template) {
                    set({ report: template.content });
                }
            },
            deleteTemplate: async (id) => {
                try {
                    await fetch(`${API_URL}/api/templates/${id}`, { method: 'DELETE' });
                    set((state) => ({
                        templates: state.templates.filter(t => t.id !== id),
                        selectedTemplate: state.selectedTemplate?.id === id ? null : state.selectedTemplate
                    }));
                } catch (e) { console.error("Failed to delete template", e); }
            },

            selectedGenderFilter: 'All',
            setGenderFilter: (filter) => set({ selectedGenderFilter: filter }),

            selectedContrastFilter: 'All',
            setContrastFilter: (filter) => set({ selectedContrastFilter: filter }),

            macros: [],
            setMacros: (macros) => set({ macros }),
            fetchMacros: async () => {
                try {
                    const res = await fetch(`${API_URL}/api/macros`);
                    const data = await res.json();
                    if (Array.isArray(data)) {
                        set({ macros: data });
                    } else {
                        console.error("Macros data is not an array:", data);
                    }
                } catch (e) {
                    console.error("Failed to fetch macros", e);
                }
            },
            addMacro: async (macro) => {
                try {
                    const res = await fetch(`${API_URL}/api/macros`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(macro)
                    });
                    const newMacro = await res.json();
                    set((state) => ({ macros: [...state.macros, newMacro] }));
                } catch (e) { console.error("Failed to add macro", e); }
            },
            updateMacro: async (id, updates) => {
                try {
                    const res = await fetch(`${API_URL}/api/macros/${id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(updates)
                    });
                    const updatedMacro = await res.json();
                    set((state) => ({
                        macros: state.macros.map(m => m.id === id ? updatedMacro : m)
                    }));
                } catch (e) { console.error("Failed to update macro", e); }
            },
            deleteMacro: async (id) => {
                try {
                    await fetch(`${API_URL}/api/macros/${id}`, { method: 'DELETE' });
                    set((state) => ({
                        macros: state.macros.filter(m => m.id !== id)
                    }));
                } catch (e) { console.error("Failed to delete macro", e); }
            },

            stagingModules: [],
            // New: Fetch Staging Modules
            fetchStagingModules: async () => {
                try {
                    const res = await fetch(`${API_URL}/api/staging-modules`);
                    const data = await res.json();
                    if (Array.isArray(data)) {
                        set({ stagingModules: data });
                    } else {
                        console.error("Staging Modules data is not an array:", data);
                    }
                } catch (e) { console.error("Failed to fetch staging modules", e); }
            },
            addStagingModule: async (module) => {
                try {
                    const res = await fetch(`${API_URL}/api/staging-modules`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(module)
                    });
                    if (!res.ok) throw new Error(`Add failed: ${res.statusText}`);
                    const savedModule = await res.json();

                    set((state) => {
                        const exists = state.stagingModules.some(m => m.id === savedModule.id);
                        if (exists) {
                            return { stagingModules: state.stagingModules.map(m => m.id === savedModule.id ? savedModule : m) };
                        }
                        return { stagingModules: [...state.stagingModules, savedModule] };
                    });
                    return savedModule;
                } catch (e) {
                    console.error("Failed to save staging module", e);
                    throw e;
                }
            },
            updateStagingModule: async (id, updates) => {
                const state = get();
                const module = state.stagingModules.find(m => m.id === id);
                if (!module) throw new Error('Module not found');
                const updatedModule = { ...module, ...updates };

                try {
                    const res = await fetch(`${API_URL}/api/staging-modules`, {
                        method: 'POST', // Backend uses POST for upsert
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(updatedModule)
                    });
                    if (!res.ok) throw new Error(`Update failed: ${res.statusText}`);
                    const saved = await res.json();
                    set((state) => ({
                        stagingModules: state.stagingModules.map(m => m.id === id ? saved : m)
                    }));
                    return saved;
                } catch (e) {
                    console.error("Failed to update staging module", e);
                    throw e;
                }
            },
            deleteStagingModule: async (id) => {
                try {
                    await fetch(`${API_URL}/api/staging-modules/${id}`, { method: 'DELETE' });
                    set((state) => ({
                        stagingModules: state.stagingModules.filter(m => m.id !== id)
                    }));
                } catch (e) { console.error("Failed to delete staging module", e); }
            },
            reorderStagingModules: async (modules) => {
                set({ stagingModules: modules }); // Optimistic update
                try {
                    await fetch(`${API_URL}/api/staging-modules/reorder`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(modules)
                    });
                } catch (e) {
                    console.error("Failed to reorder staging modules", e);
                    // Revert? Or just log. For now just log.
                }
            },

            calculatorModules: DEFAULT_CALCULATORS,
            // New: Fetch Calculator Modules
            fetchCalculatorModules: async () => {
                try {
                    const res = await fetch(`${API_URL}/api/calculator-modules`);
                    const data = await res.json();
                    if (data && Array.isArray(data)) {
                        // Merge DEFAULT_CALCULATORS with data from server
                        // Data from server (Admin overrides) takes precedence
                        const merged = [...DEFAULT_CALCULATORS].map(def => {
                            const serverOverride = data.find(s => s.id === def.id);
                            return serverOverride ? { ...def, ...serverOverride } : def;
                        });

                        // Add any other calculators from server that aren't in defaults
                        data.forEach(s => {
                            if (!merged.some(m => m.id === s.id)) {
                                merged.push(s);
                            }
                        });

                        set({ calculatorModules: merged });
                    } else {
                        console.error("Calculator Modules data is not an array:", data);
                        set({ calculatorModules: DEFAULT_CALCULATORS });
                    }
                } catch (e) {
                    console.error("Failed to fetch calculator modules", e);
                    set({ calculatorModules: DEFAULT_CALCULATORS });
                }
            },
            addCalculatorModule: async (module) => {
                try {
                    const res = await fetch(`${API_URL}/api/calculator-modules`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(module)
                    });
                    if (!res.ok) throw new Error(`Add failed: ${res.statusText}`);
                    const saved = await res.json();
                    set((state) => {
                        const exists = state.calculatorModules.some(m => m.id === saved.id);
                        if (exists) return { calculatorModules: state.calculatorModules.map(m => m.id === saved.id ? saved : m) };
                        return { calculatorModules: [...state.calculatorModules, saved] };
                    });
                    return saved;
                } catch (e) {
                    console.error("Failed to save calculator module", e);
                    throw e;
                }
            },
            updateCalculatorModule: async (id, updates) => {
                const state = get();
                const module = state.calculatorModules.find(m => m.id === id);
                if (!module) throw new Error('Calculator not found');
                const updatedModule = { ...module, ...updates };

                try {
                    const res = await fetch(`${API_URL}/api/calculator-modules`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(updatedModule)
                    });
                    if (!res.ok) throw new Error(`Update failed: ${res.statusText}`);
                    const saved = await res.json();
                    set((state) => ({
                        calculatorModules: state.calculatorModules.map(m => m.id === id ? saved : m)
                    }));
                    return saved;
                } catch (e) {
                    console.error("Failed to update calculator module", e);
                    throw e;
                }
            },
            deleteCalculatorModule: async (id) => {
                try {
                    await fetch(`${API_URL}/api/calculator-modules/${id}`, { method: 'DELETE' });
                    set((state) => ({
                        calculatorModules: state.calculatorModules.filter(m => m.id !== id)
                    }));
                } catch (e) { console.error("Failed to delete calculator module", e); }
            },
            reorderCalculatorModules: async (modules: CalculatorModule[]) => {
                set({ calculatorModules: modules });
                try {
                    await fetch(`${API_URL}/api/calculator-modules/reorder`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(modules)
                    });
                } catch (e) { console.error("Failed to reorder calculator modules", e); }
            },
            deduplicateCalculators: () => set((state) => {
                const seen = new Set();
                return {
                    calculatorModules: state.calculatorModules.filter(m => {
                        if (seen.has(m.id)) return false;
                        seen.add(m.id);
                        return true;
                    })
                };
            }),

            transcription: '',
            setTranscription: (text) => set({ transcription: text }),

            report: '',
            setReport: (text) => set({ report: text }),

            isRecording: false,
            setIsRecording: (isRecording) => set({ isRecording }),

            apiKeys: { stt: '', llm: '' },
            setApiKeys: (keys) => set({ apiKeys: keys }),

            resetReportSession: () => set({
                transcription: '',
                report: '',
                selectedTemplate: null
            }),

            userProfile: {
                name: 'Dr. Pushpak N Patil',
                designation: 'DNB, FRCR, EDiR, MICR',
                institution: 'City Hospital',
                dob: '1990-01-01',
                email: 'doctor@example.com',
                planDetails: 'Professional Plan (Active)',
                expertBio: 'Senior Consultant Radiologist with special interest in Abdominal Imaging and Oncology.',
                expertSubspecialty: 'Body Imaging',
                yearsExperience: '12+',
                profilePhoto: ''
            },
            setUserProfile: (profile) => set({ userProfile: profile }),



            // RECIST Info
            recistInfo: '',
            setRecistInfo: (info) => set({ recistInfo: info }),

            // Global LLM Instruction
            llmGlobalInstruction: '',
            setLlmGlobalInstruction: (instruction) => set({ llmGlobalInstruction: instruction }),

            // Selected Staging Module (for LLM config)
            // Selected Staging Module (for LLM config)
            selectedStagingModuleId: null,
            setSelectedStagingModuleId: (id) => set({ selectedStagingModuleId: id }),

            // AI Model Selection
            selectedModel: 'llama-3.3-70b-versatile',
            setSelectedModel: (model) => set({ selectedModel: model }),

            // Expert Voice Config Implementation
            expertCategories: [],
            expertTags: [],
            fetchExpertConfig: async () => {
                try {
                    const [resCats, resTags] = await Promise.all([
                        fetch(`${API_URL}/api/expert-categories`),
                        fetch(`${API_URL}/api/expert-tags`)
                    ]);
                    const cats = await resCats.json();
                    const tags = await resTags.json();
                    set({
                        expertCategories: Array.isArray(cats) ? cats : [],
                        expertTags: Array.isArray(tags) ? tags : []
                    });
                } catch (e) { console.error("Failed to fetch expert config", e); }
            },
            addExpertCategory: async (category) => {
                try {
                    const res = await fetch(`${API_URL}/api/expert-categories`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(category)
                    });
                    const saved = await res.json();
                    set(state => ({ expertCategories: [...state.expertCategories, saved] }));
                } catch (e) { console.error("Failed to save category", e); }
            },
            updateExpertCategory: async (id, updates) => {
                try {
                    const res = await fetch(`${API_URL}/api/expert-categories/${id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(updates)
                    });
                    const saved = await res.json();
                    set(state => ({
                        expertCategories: state.expertCategories.map(c => c.id === id ? saved : c)
                    }));
                } catch (e) { console.error("Failed to update category", e); }
            },
            deleteExpertCategory: async (id) => {
                try {
                    await fetch(`${API_URL}/api/expert-categories/${id}`, { method: 'DELETE' });
                    set(state => ({
                        expertCategories: state.expertCategories.filter(c => c.id !== id)
                    }));
                } catch (e) { console.error("Failed to delete category", e); }
            },
            addExpertTag: async (tag) => {
                try {
                    const res = await fetch(`${API_URL}/api/expert-tags`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(tag)
                    });
                    const saved = await res.json();
                    set(state => ({ expertTags: [...state.expertTags, saved] }));
                } catch (e) { console.error("Failed to save tag", e); }
            },
            updateExpertTag: async (id, updates) => {
                try {
                    const res = await fetch(`${API_URL}/api/expert-tags/${id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(updates)
                    });
                    const saved = await res.json();
                    set(state => ({
                        expertTags: state.expertTags.map(t => t.id === id ? saved : t)
                    }));
                } catch (e) { console.error("Failed to update tag", e); }
            },
            deleteExpertTag: async (id) => {
                try {
                    await fetch(`${API_URL}/api/expert-tags/${id}`, { method: 'DELETE' });
                    set(state => ({
                        expertTags: state.expertTags.filter(t => t.id !== id)
                    }));
                } catch (e) { console.error("Failed to delete tag", e); }
            },

            // Expert Bookmarks & Notifications implementation
            followedTagIds: [],
            notifications: [],
            isBookmarkModalOpen: false,
            setBookmarkModalOpen: (open) => set({ isBookmarkModalOpen: open }),
            setFollowedTags: (tagIds) => set({ followedTagIds: tagIds }),
            addNotification: (notif) => set(state => {
                // Prevent duplicate notifications for same post
                if (state.notifications.some(n => n.postId === notif.postId)) return state;
                const newNotif: Notification = {
                    ...notif,
                    id: Math.random().toString(36).substr(2, 9),
                    timestamp: new Date().toISOString(),
                    read: false
                };
                return { notifications: [newNotif, ...state.notifications] };
            }),
            markNotificationRead: (id) => set(state => ({
                notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
            })),

            // Update Corner Implementation
            updateCornerTitle: 'Update Corner',
            updateSections: [],
            updatePosts: [],
            fetchUpdateCorner: async () => {
                try {
                    const [resSecs, resPosts, resConfig] = await Promise.all([
                        fetch(`${API_URL}/api/update-sections`),
                        fetch(`${API_URL}/api/update-posts`),
                        fetch(`${API_URL}/api/update-corner/config`)
                    ]);
                    const secs = await resSecs.json();
                    const posts = await resPosts.json();
                    const config = await resConfig.json();
                    set({
                        updateSections: Array.isArray(secs) ? secs : [],
                        updatePosts: Array.isArray(posts) ? posts : [],
                        updateCornerTitle: config.title || 'Update Corner'
                    });
                } catch (e) { console.error("Failed to fetch update corner", e); }
            },
            addUpdateSection: async (section) => {
                try {
                    const res = await fetch(`${API_URL}/api/update-sections`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(section)
                    });
                    const saved = await res.json();
                    set(state => ({ updateSections: [...state.updateSections, saved] }));
                } catch (e) { console.error("Failed to add update section", e); }
            },
            updateUpdateSection: async (id, updates) => {
                try {
                    const res = await fetch(`${API_URL}/api/update-sections/${id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(updates)
                    });
                    const saved = await res.json();
                    set(state => ({
                        updateSections: state.updateSections.map(s => s.id === id ? saved : s)
                    }));
                } catch (e) { console.error("Failed to update update section", e); }
            },
            deleteUpdateSection: async (id) => {
                try {
                    await fetch(`${API_URL}/api/update-sections/${id}`, { method: 'DELETE' });
                    set(state => ({
                        updateSections: state.updateSections.filter(s => s.id !== id),
                        updatePosts: state.updatePosts.filter(p => p.sectionId !== id)
                    }));
                } catch (e) { console.error("Failed to delete update section", e); }
            },
            addUpdatePost: async (post) => {
                try {
                    const res = await fetch(`${API_URL}/api/update-posts`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(post)
                    });
                    const saved = await res.json();
                    set(state => ({ updatePosts: [...state.updatePosts, saved] }));
                } catch (e) { console.error("Failed to add update post", e); }
            },
            updateUpdatePost: async (id, updates) => {
                try {
                    const res = await fetch(`${API_URL}/api/update-posts`, {
                        method: 'POST', // Backend handles upsert/update
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id, ...updates })
                    });
                    const saved = await res.json();
                    set(state => ({
                        updatePosts: state.updatePosts.map(p => p.id === id ? saved : p)
                    }));
                } catch (e) { console.error("Failed to update update post", e); }
            },
            deleteUpdatePost: async (id) => {
                try {
                    await fetch(`${API_URL}/api/update-posts/${id}`, { method: 'DELETE' });
                    set(state => ({
                        updatePosts: state.updatePosts.filter(p => p.id !== id)
                    }));
                } catch (e) { console.error("Failed to delete update post", e); }
            },
            saveUpdateCornerBulk: async (sections: UpdateSection[], posts: UpdatePost[], title?: string) => {
                try {
                    const res = await fetch(`${API_URL}/api/update-corner/bulk-save`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            sections,
                            posts,
                            config: title ? { title } : undefined
                        })
                    });
                    if (res.ok) {
                        set({
                            updateSections: sections,
                            updatePosts: posts,
                            ...(title ? { updateCornerTitle: title } : {})
                        });
                    }
                } catch (e) {
                    console.error("Failed to bulk save update corner", e);
                }
            },

            // Smart Content (V4.1) Implementation
            smartContentHierarchy: [],
            fetchSmartContent: async () => {
                try {
                    const res = await fetch(`${API_URL}/api/smart-content`);
                    const data = await res.json();
                    if (Array.isArray(data)) {
                        set({ smartContentHierarchy: data });
                    }
                } catch (e) { console.error("Failed to fetch smart content", e); }
            },
            saveSmartContentHierarchy: async (hierarchy) => {
                set({ smartContentHierarchy: hierarchy }); // Optimistic update
                try {
                    await fetch(`${API_URL}/api/smart-content`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(hierarchy)
                    });
                } catch (e) { console.error("Failed to save smart content hierarchy", e); }
            },

            // Landing Page Manager (V5.0) Implementation
            landingConfig: DEFAULT_LANDING_CONFIG,
            fetchLandingConfig: async () => {
                try {
                    const res = await fetch(`${API_URL}/api/landing-config`);
                    const data = await res.json();
                    if (data && data.branding) {
                        set({ landingConfig: { ...DEFAULT_LANDING_CONFIG, ...data } });
                    }
                } catch (e) { console.error("Failed to fetch landing config", e); }
            },
            saveLandingConfig: async (config) => {
                set({ landingConfig: config }); // Optimistic update
                try {
                    await fetch(`${API_URL}/api/landing-config`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(config)
                    });
                } catch (e) { console.error("Failed to save landing config", e); }
            },

            // Custom Pages (V5.1) Implementation
            customPages: [],
            fetchCustomPages: async () => {
                try {
                    const res = await fetch(`${API_URL}/api/custom-pages`);
                    const data = await res.json();
                    set({ customPages: Array.isArray(data) ? data : [] });
                } catch (e) { console.error("Failed to fetch custom pages", e); }
            },
            addCustomPage: async (page) => {
                try {
                    const res = await fetch(`${API_URL}/api/custom-pages`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(page)
                    });
                    const newPage = await res.json();
                    set(state => ({ customPages: [...state.customPages, newPage] }));
                } catch (e) { console.error("Failed to add custom page", e); }
            },
            updateCustomPage: async (id, updates) => {
                try {
                    await fetch(`${API_URL}/api/custom-pages/${id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(updates)
                    });
                    set(state => ({
                        customPages: state.customPages.map(p => p.id === id ? { ...p, ...updates } : p)
                    }));
                } catch (e) { console.error("Failed to update custom page", e); }
            },
            deleteCustomPage: async (id) => {
                try {
                    await fetch(`${API_URL}/api/custom-pages/${id}`, { method: 'DELETE' });
                    set(state => ({
                        customPages: state.customPages.filter(p => p.id !== id)
                    }));
                } catch (e) { console.error("Failed to delete custom page", e); }
            },

            dashboardConfig: DEFAULT_DASHBOARD_CONFIG,
            fetchDashboardConfig: async () => {
                try {
                    const res = await fetch(`${API_URL}/api/dashboard-config`);
                    const data = await res.json();
                    if (data && data.title) {
                        set({ dashboardConfig: data });
                    }
                } catch (e) { console.error("Failed to fetch dashboard config", e); }
            },
            saveDashboardConfig: async (config) => {
                try {
                    const res = await fetch(`${API_URL}/api/dashboard-config`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(config)
                    });
                    const data = await res.json();
                    set({ dashboardConfig: data });
                } catch (e) { console.error("Failed to save dashboard config", e); }
            },
        }),
        {
            name: 'radiology-app-storage',
            partialize: (state) => ({
                apiKeys: state.apiKeys, // Keep generic API keys local incase user wants overrides
                selectedModality: state.selectedModality,
                // transcription: state.transcription, // REMOVED: Don't persist draft
                // report: state.report, // REMOVED: Don't persist report
                userProfile: state.userProfile, // User profile local for now
                recistInfo: state.recistInfo,
                selectedGenderFilter: state.selectedGenderFilter,
                selectedContrastFilter: state.selectedContrastFilter,
                followedTagIds: state.followedTagIds,
                notifications: state.notifications
                // REMOVED: templates, macros, stagingModules, calculatorModules (Now synced with DB)
            }),
        }
    )
);

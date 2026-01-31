'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    Upload, Download, Plus, Trash2, Moon, Sun,
    MousePointer2, Move, Type, X, Save, Check
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface Point {
    x: number;
    y: number;
}

interface Annotation {
    id: string;
    structurePos: Point; // Arrowhead
    labelPos: Point;     // Tail + Label
    text: string;
    isEditingLabel?: boolean;
}

interface Project {
    id: string;
    name: string;
    image: string;
    imageSize: { width: number, height: number };
    annotations: Annotation[];
    labelBank: string[];
    theme: Theme;
    fontSize: number;
    categoryId?: string;
    savedAt: string;
}

interface Category {
    id: string;
    name: string;
    labelBank: string[];
}

type Theme = 'light' | 'dark';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ImageAnnotator() {
    // --- State ---
    const [image, setImage] = useState<string | null>(null);
    const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
    const [annotations, setAnnotations] = useState<Annotation[]>([]);
    const [labelBank, setLabelBank] = useState<string[]>(['Tongue Base', 'Vallecula', 'Epiglottis', 'Palatine Tonsil']);
    const [newLabelText, setNewLabelText] = useState('');
    const [theme, setTheme] = useState<Theme>('dark');
    const [fontSize, setFontSize] = useState(16);

    // Persistence state
    const [savedProjects, setSavedProjects] = useState<Project[]>([]);
    const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
    const [projectName, setProjectName] = useState('New Project');
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Categorization State
    const [categories, setCategories] = useState<Category[]>([]);
    const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
    const [isAddingCategory, setIsAddingCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');

    // Interaction state
    const [isDrawing, setIsDrawing] = useState(false);
    const [activeAnnotationId, setActiveAnnotationId] = useState<string | null>(null);
    const [dragType, setDragType] = useState<'label' | 'structure' | null>(null);
    const [mousePos, setMousePos] = useState<Point>({ x: 0, y: 0 });
    const [showLabelSelector, setShowLabelSelector] = useState<Point | null>(null);
    const [pendingAnnotation, setPendingAnnotation] = useState<{ structurePos: Point; labelPos: Point } | null>(null);

    // Refs
    const workspaceRef = useRef<HTMLDivElement>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // --- Helpers ---
    const getSvgPos = (e: React.MouseEvent | MouseEvent): Point => {
        if (!svgRef.current) return { x: 0, y: 0 };
        const rect = svgRef.current.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    };

    // --- Image Handling ---
    const handleImageUpload = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result as string;
            setImage(result);

            // Get original dimensions
            const img = new Image();
            img.onload = () => {
                setImageSize({ width: img.width, height: img.height });
            };
            img.src = result;
        };
        reader.readAsDataURL(file);
    };

    const onDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleImageUpload(file);
        }
    };

    // --- Persistence Handlers ---
    const fetchProjects = useCallback(async () => {
        try {
            const res = await fetch(`${API_URL}/api/annotations`);
            if (res.ok) {
                const data = await res.json();
                setSavedProjects(data);
            }
        } catch (err) {
            console.error('Failed to fetch projects:', err);
        }
    }, []);

    const fetchCategories = useCallback(async () => {
        try {
            const res = await fetch(`${API_URL}/api/annotation-categories`);
            if (res.ok) {
                const data = await res.json();
                setCategories(data);
                // Removed auto-select to ensure users land in 'Uncategorized' first and can find prior images
            }
        } catch (err) {
            console.error('Failed to fetch categories:', err);
        }
    }, [activeCategoryId]);

    useEffect(() => {
        fetchProjects();
        fetchCategories();
    }, [fetchProjects, fetchCategories]);

    const saveProject = async () => {
        if (!image) return;
        setIsSaving(true);
        try {
            // 1. If image is a local blob/base64, we might want to upload it first 
            // (but for simplicity in this MVP we'll post it; server handles URL if it's already a URL)
            let imageUrl = image;
            if (image.startsWith('data:')) {
                const formData = new FormData();
                const blob = await (await fetch(image)).blob();
                formData.append('file', blob, 'annotation_image.png');
                const uploadRes = await fetch(`${API_URL}/api/upload-image`, { method: 'POST', body: formData });
                if (uploadRes.ok) {
                    const uploadData = await uploadRes.json();
                    imageUrl = `${API_URL}${uploadData.url}`;
                    setImage(imageUrl); // Update local state to the permanent URL
                }
            }

            const projectData = {
                id: currentProjectId || uuidv4(),
                name: projectName,
                image: imageUrl,
                imageSize,
                annotations,
                labelBank,
                theme,
                fontSize,
                categoryId: activeCategoryId || undefined
            };

            const res = await fetch(`${API_URL}/api/annotations`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(projectData)
            });

            if (res.ok) {
                const saved = await res.json();
                setCurrentProjectId(saved.id);
                fetchProjects();
                alert('Project Saved Successfully!');
            }
        } catch (err) {
            console.error('Save failed:', err);
            alert('Failed to save project');
        } finally {
            setIsSaving(false);
        }
    };

    const loadProject = (p: Project) => {
        setIsLoading(true);
        setCurrentProjectId(p.id);
        setProjectName(p.name);
        setImage(p.image);
        setImageSize(p.imageSize);
        setAnnotations(p.annotations);
        setLabelBank(p.labelBank);
        setTheme(p.theme);
        setFontSize(p.fontSize);
        setIsLoading(false);
    };

    const deleteProject = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (!confirm('Are you sure you want to delete this saved project?')) return;
        try {
            const res = await fetch(`${API_URL}/api/annotations/${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchProjects();
                if (currentProjectId === id) {
                    setImage(null);
                    setCurrentProjectId(null);
                    setAnnotations([]);
                }
            }
        } catch (err) {
            console.error('Delete failed:', err);
        }
    };

    const startNewProject = () => {
        setImage(null);
        setCurrentProjectId(null);
        setProjectName('New Project');
        setAnnotations([]);
    };

    // --- Annotation Interaction ---
    const handleMouseDown = (e: React.MouseEvent) => {
        if (!image || showLabelSelector) return;

        // Prevent default browser behavior (e.g. dragging the image)
        e.preventDefault();

        const pos = getSvgPos(e);

        if (e.button === 0) { // Left click
            setIsDrawing(true);
            setPendingAnnotation({ structurePos: pos, labelPos: pos });
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        const pos = getSvgPos(e);
        setMousePos(pos);

        if (isDrawing && pendingAnnotation) {
            setPendingAnnotation({ ...pendingAnnotation, labelPos: pos });
        }

        if (activeAnnotationId && dragType) {
            setAnnotations(prev => prev.map(ann => {
                if (ann.id === activeAnnotationId) {
                    return dragType === 'label'
                        ? { ...ann, labelPos: pos }
                        : { ...ann, structurePos: pos };
                }
                return ann;
            }));
        }
    };

    const handleMouseUp = () => {
        if (isDrawing && pendingAnnotation) {
            setIsDrawing(false);
            // Show label selector at the release point
            setShowLabelSelector(pendingAnnotation.labelPos);
        }

        setActiveAnnotationId(null);
        setDragType(null);
    };

    const addAnnotationWithLabel = (label: string) => {
        if (pendingAnnotation) {
            const newAnnotation: Annotation = {
                id: uuidv4(),
                structurePos: pendingAnnotation.structurePos,
                labelPos: pendingAnnotation.labelPos,
                text: label
            };
            setAnnotations([...annotations, newAnnotation]);
            setPendingAnnotation(null);
            setShowLabelSelector(null);
        }
    };


    // --- Category Handlers ---
    const addCategory = async () => {
        if (!newCategoryName.trim()) return;
        try {
            const res = await fetch(`${API_URL}/api/annotation-categories`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newCategoryName, labelBank: [] })
            });
            if (res.ok) {
                const newCat = await res.json();
                setCategories(prev => [...prev, newCat]);
                setActiveCategoryId(newCat.id);
                setNewCategoryName('');
                setIsAddingCategory(false);
            }
        } catch (err) {
            console.error('Failed to add category:', err);
        }
    };

    const deleteCategory = async (id: string) => {
        if (!confirm('Are you sure you want to delete this folder? Sub-images will not be deleted but will be uncategorized.')) return;
        try {
            const res = await fetch(`${API_URL}/api/annotation-categories/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setCategories(prev => prev.filter(c => c.id !== id));
                if (activeCategoryId === id) {
                    setActiveCategoryId(categories[0]?.id || null);
                }
            }
        } catch (err) {
            console.error('Failed to delete category:', err);
        }
    };

    // Sync label bank to category in backend
    const syncLabelBank = async (updatedLabels: string[]) => {
        if (!activeCategoryId) return;
        const activeCat = categories.find(c => c.id === activeCategoryId);
        if (!activeCat) return;

        try {
            // Update local categoris state first
            setCategories(prev => prev.map(c => c.id === activeCategoryId ? { ...c, labelBank: updatedLabels } : c));

            // Sync to server
            await fetch(`${API_URL}/api/annotation-categories`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...activeCat, labelBank: updatedLabels })
            });
        } catch (err) {
            console.error('Failed to sync label bank:', err);
        }
    };

    // Update label bank when active category changes
    useEffect(() => {
        let isMounted = true; // Flag to prevent state updates on unmounted component
        if (activeCategoryId) {
            const activeCat = categories.find(c => c.id === activeCategoryId);
            if (activeCat && isMounted) {
                setLabelBank(activeCat.labelBank);
            }
        } else if (isMounted) {
            setLabelBank(['Tongue Base', 'Vallecula', 'Epiglottis', 'Palatine Tonsil']);
        }
        return () => {
            isMounted = false; // Cleanup
        };
    }, [activeCategoryId, categories]);

    // Use explicit sync in handlers
    const addToLabelBank = () => {
        if (newLabelText.trim() && !labelBank.includes(newLabelText.trim())) {
            const updated = [...labelBank, newLabelText.trim()];
            setLabelBank(updated);
            syncLabelBank(updated);
            setNewLabelText('');
        }
    };

    const removeFromLabelBank = (idx: number) => {
        const updated = labelBank.filter((_, i) => i !== idx);
        setLabelBank(updated);
        syncLabelBank(updated);
    };

    // Filter projects by category
    const filteredProjects = activeCategoryId
        ? savedProjects.filter(p => p.categoryId === activeCategoryId)
        : savedProjects.filter(p => !p.categoryId);

    const moveProjectToCategory = async (projectId: string, newCatId: string | null) => {
        const project = savedProjects.find(p => p.id === projectId);
        if (!project) return;

        try {
            const updatedProject = { ...project, categoryId: newCatId || undefined };
            const res = await fetch(`${API_URL}/api/annotations`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedProject)
            });
            if (res.ok) {
                fetchProjects();
            }
        } catch (err) {
            console.error('Failed to move project:', err);
        }
    };

    // --- High-Res Export (Dynamic Bounding Box) ---
    const downloadAnnotatedImage = () => {
        if (!image || !imageSize.width || !imgRef.current || !workspaceRef.current) return;

        // 1. Get positions relative to workspace
        const workspaceRect = workspaceRef.current.getBoundingClientRect();
        const imgRect = imgRef.current.getBoundingClientRect();

        const imgX = imgRect.left - workspaceRect.left;
        const imgY = imgRect.top - workspaceRect.top;
        const renderedImgWidth = imgRect.width;
        const renderedImgHeight = imgRect.height;
        const exportScale = imageSize.width / renderedImgWidth;

        // 2. Find bounding box of everything (Image + Annotations)
        let minX = imgX;
        let minY = imgY;
        let maxX = imgX + renderedImgWidth;
        let maxY = imgY + renderedImgHeight;

        annotations.forEach(ann => {
            // Include label positions (estimating label box size briefly)
            const labelWidth = ann.text.length * 8 + 20;
            minX = Math.min(minX, ann.labelPos.x - 10, ann.structurePos.x);
            minY = Math.min(minY, ann.labelPos.y - 30, ann.structurePos.y);
            maxX = Math.max(maxX, ann.labelPos.x + labelWidth, ann.structurePos.x);
            maxY = Math.max(maxY, ann.labelPos.y + 20, ann.structurePos.y);
        });

        // Add padding
        const padding = 60;
        minX -= padding;
        minY -= padding;
        maxX += padding;
        maxY += padding;

        const finalWidth = (maxX - minX) * exportScale;
        const finalHeight = (maxY - minY) * exportScale;

        const canvas = document.createElement('canvas');
        canvas.width = finalWidth;
        canvas.height = finalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const img = new Image();
        img.crossOrigin = "anonymous"; // Fix for "Tainted Canvas" error
        img.onload = () => {
            // Background fill
            ctx.fillStyle = theme === 'light' ? '#F6F8FA' : '#0A0C10';
            ctx.fillRect(0, 0, finalWidth, finalHeight);

            // Draw original image at its offset
            ctx.drawImage(
                img,
                (imgX - minX) * exportScale,
                (imgY - minY) * exportScale,
                imageSize.width,
                imageSize.height
            );

            // Draw annotations
            annotations.forEach(ann => {
                const sX = (ann.structurePos.x - minX) * exportScale;
                const sY = (ann.structurePos.y - minY) * exportScale;
                const lX = (ann.labelPos.x - minX) * exportScale;
                const lY = (ann.labelPos.y - minY) * exportScale;

                const color = theme === 'light' ? 'black' : 'white';

                // Draw Arrow
                ctx.strokeStyle = color;
                ctx.lineWidth = 2 * exportScale;
                ctx.beginPath();
                ctx.moveTo(lX, lY);
                ctx.lineTo(sX, sY);
                ctx.stroke();

                // Arrow head
                const angle = Math.atan2(sY - lY, sX - lX);
                const headLen = 10 * exportScale; // Reduced from 15
                ctx.beginPath();
                ctx.moveTo(sX, sY);
                ctx.lineTo(sX - headLen * Math.cos(angle - Math.PI / 6), sY - headLen * Math.sin(angle - Math.PI / 6));
                ctx.moveTo(sX, sY);
                ctx.lineTo(sX - headLen * Math.cos(angle + Math.PI / 6), sY - headLen * Math.sin(angle + Math.PI / 6));
                ctx.stroke();

                // Draw Label
                ctx.font = `bold ${fontSize * exportScale}px sans-serif`;
                ctx.fillStyle = color;

                // Dynamic alignment based on side
                const isLeft = lX < sX;
                ctx.textAlign = isLeft ? 'end' : 'start';
                const xOffset = isLeft ? -10 * exportScale : 10 * exportScale;

                ctx.fillText(ann.text, lX + xOffset, lY);
            });

            // Download
            const link = document.createElement('a');
            link.download = `annotated_${Date.now()}.png`;
            link.href = canvas.toDataURL('image/png', 1.0);
            link.click();
        };
        img.src = image;
    };

    // --- Rendering Logic ---
    const colors = {
        bg: theme === 'light' ? 'bg-[#F6F8FA]' : 'bg-[#0A0C10]',
        text: theme === 'light' ? 'text-slate-900 font-medium' : 'text-slate-100',
        subText: theme === 'light' ? 'text-slate-500' : 'text-slate-400',
        border: theme === 'light' ? 'border-slate-200' : 'border-white/10',
        card: theme === 'light' ? 'bg-white shadow-sm' : 'bg-[#181C22]',
        input: theme === 'light' ? 'bg-slate-100 text-slate-900 placeholder-slate-400' : 'bg-white/5 text-slate-100 placeholder-white/20',
        stroke: theme === 'light' ? '#000000' : '#FFFFFF'
    };

    return (
        <div className={`flex h-full overflow-hidden ${colors.bg}`}>
            {/* Left Sidebar: Control Panes */}
            <div className={`w-80 border-r ${colors.border} flex flex-col shrink-0`}>
                <div className="p-6 border-b border-white/5 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className={`font-bold uppercase tracking-widest text-xs ${colors.text} opacity-60`}>Annotator Tools</h2>
                        <button
                            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-tighter transition-all ${theme === 'light' ? 'bg-dark-bg text-white' : 'bg-white text-black'}`}
                        >
                            {theme === 'light' ? <><Moon size={14} /> Dark</> : <><Sun size={14} /> Light</>}
                        </button>
                    </div>

                    {!image ? (
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={e => e.preventDefault()}
                            onDrop={onDrop}
                            className="border-2 border-dashed border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-purple-500/50 hover:bg-purple-500/5 transition-all"
                        >
                            <Upload className="text-text-secondary mb-3" />
                            <span className="text-xs font-medium text-text-secondary text-center">Drag or Click to upload study image</span>
                            <input type="file" ref={fileInputRef} className="hidden" onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0])} />
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div className="flex flex-col sm:flex-row gap-3">
                                <div className="flex-1 space-y-2">
                                    <label className={`text-[10px] font-bold uppercase tracking-widest ${colors.text} opacity-50`}>Project Name</label>
                                    <input
                                        type="text"
                                        value={projectName}
                                        onChange={e => setProjectName(e.target.value)}
                                        className={`w-full ${colors.input} border border-transparent rounded-xl px-4 py-2.5 text-sm font-bold focus:border-purple-500 outline-none transition-all`}
                                        placeholder="Project Name..."
                                    />
                                </div>
                                <div className="w-32 space-y-2">
                                    <label className={`text-[10px] font-bold uppercase tracking-widest ${colors.text} opacity-50`}>Folder</label>
                                    <select
                                        onChange={(e) => moveProjectToCategory(currentProjectId || 'new', e.target.value === 'none' ? null : e.target.value)}
                                        value={activeCategoryId || 'none'}
                                        className={`w-full h-[41px] text-xs ${theme === 'light' ? 'bg-slate-100 text-slate-900 border-slate-200' : 'bg-white/10 text-white border-white/5'} border rounded-xl px-3 outline-none hover:border-purple-500/50 transition-all cursor-pointer`}
                                    >
                                        <option value="none" className={theme === 'light' ? 'bg-white text-slate-900' : 'bg-[#181C22] text-white'}>Uncategorized</option>
                                        {categories.map(c => (
                                            <option key={c.id} value={c.id} className={theme === 'light' ? 'bg-white text-slate-900' : 'bg-[#181C22] text-white'}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <button
                                onClick={saveProject}
                                disabled={isSaving}
                                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition-all"
                            >
                                <Save size={18} /> {isSaving ? 'Saving...' : 'Save Project'}
                            </button>
                            <button
                                onClick={downloadAnnotatedImage}
                                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-600/20 transition-all"
                            >
                                <Download size={18} /> Download High-Res
                            </button>
                            <button
                                onClick={startNewProject}
                                className="w-full bg-dark-bg hover:bg-red-500/10 border border-white/5 text-text-secondary hover:text-red-500 py-3 rounded-xl font-bold text-sm transition-all"
                            >
                                Clear & New
                            </button>
                        </div>
                    )}
                </div>

                <div className="px-6 py-4 border-b border-white/5 space-y-3">
                    <div className="flex items-center justify-between">
                        <label className={`text-[10px] font-bold uppercase tracking-widest ${colors.text} opacity-50`}>Font Size</label>
                        <span className={`text-xs font-bold ${colors.text}`}>{fontSize}px</span>
                    </div>
                    <input
                        type="range"
                        min="10"
                        max="40"
                        value={fontSize}
                        onChange={(e) => setFontSize(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                </div>

                {/* Label Bank */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    <h3 className={`font-bold uppercase tracking-widest text-[10px] ${colors.text} opacity-50`}>Label Bank</h3>

                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newLabelText}
                            onChange={e => setNewLabelText(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && addToLabelBank()}
                            placeholder="Add structure..."
                            className={`flex-1 ${colors.input} border border-transparent rounded-lg px-3 py-2 text-xs focus:border-purple-500 outline-none transition-all`}
                        />
                        <button
                            onClick={addToLabelBank}
                            className="bg-purple-600 text-white p-2 rounded-lg hover:bg-purple-700 transition-colors"
                        >
                            <Plus size={16} />
                        </button>
                    </div>

                    <div className="space-y-2">
                        {labelBank.map((lbl, i) => (
                            <div key={i} className="group relative">
                                <div className={`px-4 py-2.5 rounded-xl border ${colors.border} ${colors.card} text-xs font-medium ${colors.text} shadow-sm group-hover:border-purple-500/30 transition-all`}>
                                    {lbl}
                                </div>
                                <button
                                    onClick={() => removeFromLabelBank(i)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Workspace */}
            <div className={`flex-1 flex flex-col relative`} ref={workspaceRef}>
                {/* Horizontal Category Bar */}
                <div className={`h-14 border-b ${colors.border} flex items-center px-6 gap-2 overflow-x-auto no-scrollbar shrink-0`}>
                    <button
                        onClick={() => setActiveCategoryId(null)}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${!activeCategoryId ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20' : 'bg-white/5 text-text-secondary hover:bg-white/10'}`}
                    >
                        Uncategorized
                    </button>

                    {categories.map(cat => (
                        <div key={cat.id} className="relative group/cat shrink-0">
                            <button
                                onClick={() => setActiveCategoryId(cat.id)}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${activeCategoryId === cat.id ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20' : 'bg-white/5 text-text-secondary hover:bg-white/10'}`}
                            >
                                {cat.name}
                            </button>
                            <button
                                onClick={() => deleteCategory(cat.id)}
                                className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover/cat:opacity-100 transition-opacity hover:bg-red-600 shadow-lg"
                            >
                                <X size={10} />
                            </button>
                        </div>
                    ))}

                    <div className="flex items-center gap-2 shrink-0">
                        {isAddingCategory ? (
                            <div className="flex items-center gap-2 animate-in slide-in-from-left-2">
                                <input
                                    type="text"
                                    autoFocus
                                    value={newCategoryName}
                                    onChange={e => setNewCategoryName(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && addCategory()}
                                    className={`w-32 py-1 px-3 rounded-full text-xs ${colors.input} border border-purple-500/50 outline-none`}
                                    placeholder="Folder name..."
                                />
                                <button onClick={addCategory} className="p-1 text-green-500 hover:bg-green-500/10 rounded-full"><Check size={14} /></button>
                                <button onClick={() => setIsAddingCategory(false)} className="p-1 text-red-500 hover:bg-red-500/10 rounded-full"><X size={14} /></button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsAddingCategory(true)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-600/10 text-blue-500 hover:bg-blue-600/20 transition-all text-xs font-bold shrink-0"
                            >
                                <Plus size={14} /> Add Folder
                            </button>
                        )}
                    </div>
                </div>

                {/* Thumbnail Bar */}
                <div className={`h-32 border-b ${colors.border} flex items-center px-6 gap-4 overflow-x-auto no-scrollbar shrink-0 bg-black/5`}>
                    {filteredProjects.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center text-[10px] text-text-secondary italic">
                            No projects in this folder...
                        </div>
                    ) : (
                        filteredProjects.map(p => (
                            <div
                                key={p.id}
                                onClick={() => loadProject(p)}
                                className={`h-24 min-w-[120px] max-w-[120px] rounded-xl border-2 overflow-hidden transition-all cursor-pointer group/thumb relative shrink-0 ${currentProjectId === p.id ? 'border-purple-500 shadow-lg shadow-purple-500/20' : 'border-white/5 hover:border-white/20'}`}
                            >
                                <img
                                    src={p.image}
                                    alt={p.name}
                                    className="w-full h-full object-cover opacity-60 group-hover/thumb:opacity-100 transition-opacity"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-black/80 backdrop-blur-sm p-1.5 border-t border-white/10">
                                    <div className="text-[9px] font-bold text-white truncate text-center">{p.name}</div>
                                </div>
                                <button
                                    onClick={(e) => deleteProject(e, p.id)}
                                    className="absolute top-1 right-1 w-5 h-5 bg-red-500/80 text-white rounded-full flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity hover:bg-red-600"
                                >
                                    <Trash2 size={10} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {!image ? (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-30">
                        <MousePointer2 size={64} className="mb-6 mb-8 text-purple-500" />
                        <h2 className={`text-2xl font-bold mb-2 ${colors.text}`}>Ready to Annotate</h2>
                        <p className="text-sm text-text-secondary">Upload an image from the sidebar to start marking structures</p>
                    </div>
                ) : (
                    <div
                        className="flex-1 overflow-hidden flex items-center justify-center p-20 relative"
                    >
                        <div className="relative shadow-2xl rounded-lg bg-black/40">
                            <img
                                ref={imgRef}
                                src={image}
                                alt="Study"
                                className="max-w-full max-h-full pointer-events-none select-none block"
                            />
                        </div>

                        {/* Interaction Layer - Covering whole workspace */}
                        <svg
                            ref={svgRef}
                            className="absolute inset-0 w-full h-full cursor-crosshair overflow-visible"
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            style={{ pointerEvents: 'auto', touchAction: 'none' }}
                        >
                            <defs>
                                <marker
                                    id="arrowhead"
                                    markerWidth="10"
                                    markerHeight="7"
                                    refX="8"
                                    refY="3.5"
                                    orient="auto"
                                >
                                    <polygon points="0 0, 10 3.5, 0 7" fill={colors.stroke} />
                                </marker>
                            </defs>

                            {/* Pending Arrow */}
                            {pendingAnnotation && (
                                <line
                                    x1={pendingAnnotation.labelPos.x}
                                    y1={pendingAnnotation.labelPos.y}
                                    x2={pendingAnnotation.structurePos.x}
                                    y2={pendingAnnotation.structurePos.y}
                                    stroke={colors.stroke}
                                    strokeWidth="2"
                                    markerEnd="url(#arrowhead)"
                                />
                            )}

                            {/* Fixed Annotations */}
                            {annotations.map(ann => (
                                <g key={ann.id}>
                                    <line
                                        x1={ann.labelPos.x}
                                        y1={ann.labelPos.y}
                                        x2={ann.structurePos.x}
                                        y2={ann.structurePos.y}
                                        stroke={colors.stroke}
                                        strokeWidth="2"
                                        markerEnd="url(#arrowhead)"
                                        className="cursor-move"
                                        onMouseDown={(e) => {
                                            e.stopPropagation();
                                            setActiveAnnotationId(ann.id);
                                            setDragType('structure');
                                        }}
                                    />

                                    {/* Label Handle */}
                                    <g
                                        transform={`translate(${ann.labelPos.x}, ${ann.labelPos.y})`}
                                        className="cursor-move"
                                        onMouseDown={(e) => {
                                            e.stopPropagation();
                                            setActiveAnnotationId(ann.id);
                                            setDragType('label');
                                        }}
                                    >
                                        <text
                                            y="5"
                                            className="font-bold select-none"
                                            style={{
                                                fontSize: `${fontSize}px`,
                                                fill: colors.stroke,
                                                textAnchor: ann.labelPos.x < ann.structurePos.x ? 'end' : 'start',
                                                transform: `translateX(${ann.labelPos.x < ann.structurePos.x ? -10 : 10}px)`,
                                                filter: theme === 'dark' ? 'drop-shadow(0 0 2px rgba(0,0,0,0.8))' : 'none'
                                            }}
                                        >
                                            {ann.text}
                                        </text>
                                    </g>
                                </g>
                            ))}
                        </svg>

                        {/* Label Selection Popup */}
                        {showLabelSelector && (
                            <div
                                className="absolute z-50 bg-[#181C22] border border-white/10 rounded-2xl p-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
                                style={{ left: showLabelSelector.x + 10, top: showLabelSelector.y }}
                            >
                                <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Select structure</span>
                                    <button onClick={() => { setShowLabelSelector(null); setPendingAnnotation(null); }} className="text-gray-500 hover:text-white"><X size={14} /></button>
                                </div>
                                <div className="grid grid-cols-2 gap-2 min-w-[240px]">
                                    {labelBank.map(lbl => (
                                        <button
                                            key={lbl}
                                            onClick={() => addAnnotationWithLabel(lbl)}
                                            className="px-3 py-2 text-left bg-white/5 hover:bg-purple-600 rounded-xl text-xs text-white transition-all overflow-hidden truncate"
                                        >
                                            {lbl}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Status Help */}
                {image && (
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-6 px-6 py-3 bg-black/40 backdrop-blur-md rounded-2xl border border-white/10 opacity-70">
                        <div className="flex items-center gap-2 text-xs font-medium text-white">
                            <div className="w-2 h-2 rounded-full bg-purple-500" /> Click + Drag structure to place label
                        </div>
                        <div className="flex items-center gap-2 text-xs font-medium text-white">
                            <div className="w-2 h-2 rounded-full bg-blue-500" /> Drag label box to adjust
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

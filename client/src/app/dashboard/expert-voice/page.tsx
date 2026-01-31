'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import {
    Search,
    Bookmark,
    ChevronDown,
    Check,
    BookOpen,
    Trash2,
    X,
    Calendar,
    Clock
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface ExpertPost {
    id: string;
    title: string;
    content: string; // HTML or text
    keyTakeaways?: string[];
    tags?: {
        anatomy?: string[];
        modality?: string[];
        clinicalContext?: string[];
        // caseType removed
        customTags?: string[]; // IDs or Labels
    };
    author?: {
        name: string;
        subspecialty: string;
        institution: string;
        photo?: string;
    };
    createdAt: string;
    isBookmarked?: boolean;
}

// Multi-Select Dropdown Component
interface MultiSelectDropdownProps {
    options: Array<{ id: string; label: string }>;
    selectedIds: string[];
    onChange: (selectedIds: string[]) => void;
    placeholder?: string;
    categoryName?: string;
}

function MultiSelectDropdown({ options, selectedIds, onChange, placeholder = 'Select...', categoryName }: MultiSelectDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleOption = (id: string) => {
        if (selectedIds.includes(id)) {
            onChange(selectedIds.filter(sid => sid !== id));
        } else {
            onChange([...selectedIds, id]);
        }
    };

    const selectedLabels = options.filter(opt => selectedIds.includes(opt.id)).map(opt => opt.label);

    return (
        <div className="w-full" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-[#0E1115] border border-white/5 text-[#CBD5E1] text-sm rounded-lg p-2.5 outline-none focus:border-[#3A6EA5]/50 flex items-center justify-between hover:bg-[#181C22] transition-all"
            >
                <div className="flex items-center gap-2 truncate">
                    {categoryName && (
                        <span className="text-[13px] font-medium text-[#F1F5F9] uppercase tracking-wider">{categoryName}</span>
                    )}
                    {selectedLabels.length > 0 && (
                        <span className="truncate text-left text-[#3A6EA5] font-bold text-[11px] uppercase tracking-wider">
                            : {selectedLabels.length} Active
                        </span>
                    )}
                </div>
                <ChevronDown size={14} className={`flex-shrink-0 ml-2 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="w-full mt-1 bg-[#0E1115] border border-white/10 rounded-lg shadow-2xl max-h-64 overflow-y-auto custom-scrollbar z-30">
                    {options.map(option => {
                        const isSelected = selectedIds.includes(option.id);
                        return (
                            <div
                                key={option.id}
                                onClick={() => toggleOption(option.id)}
                                className={`px-4 py-2.5 cursor-pointer flex items-center justify-between hover:bg-[#181C22] transition-colors ${isSelected ? 'bg-[#3A6EA5]/10 text-[#F1F5F9]' : 'text-[#94A3B8]'
                                    }`}
                            >
                                <span className="text-sm font-medium">{option.label}</span>
                                {isSelected && <Check size={14} className="flex-shrink-0 ml-2 text-[#3A6EA5]" />}
                            </div>
                        );
                    })}
                    {options.length === 0 && (
                        <div className="px-4 py-3 text-xs text-[#7D7D7D] italic">No options available</div>
                    )}
                </div>
            )}

            {selectedLabels.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                    {selectedLabels.map((label, idx) => (
                        <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#3A6EA5]/10 border border-[#3A6EA5]/20 rounded text-[10px] font-bold text-[#3A6EA5] uppercase tracking-wider"
                        >
                            {label}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const option = options.find(opt => opt.label === label);
                                    if (option) toggleOption(option.id);
                                }}
                                className="hover:text-[#F0F0F0] transition-colors ml-1"
                            >
                                <X size={10} strokeWidth={3} />
                            </button>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function ExpertVoicePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const query = searchParams.get('q') || '';
    const showBookmarksOnly = searchParams.get('bookmarks') === 'true';

    const {
        expertCategories,
        expertTags,
        fetchExpertConfig,
        isBookmarkModalOpen,
        setBookmarkModalOpen,
        followedTagIds,
        setFollowedTags,
        addNotification
    } = useStore();

    const [posts, setPosts] = useState<ExpertPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchInput, setSearchInput] = useState('');

    // Filters
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

    useEffect(() => {
        fetchExpertConfig();
        fetchPosts();
    }, []);

    // Notification Logic (V2.9)
    useEffect(() => {
        if (posts.length > 0 && followedTagIds.length > 0) {
            posts.forEach(post => {
                const postTags = [
                    ...(post.tags?.anatomy || []),
                    ...(post.tags?.modality || []),
                    ...(post.tags?.clinicalContext || []),
                    ...(post.tags?.customTags || [])
                ];

                // Resolve followedTagIds to labels for comparison
                const followedLabels = expertTags
                    .filter(t => followedTagIds.includes(t.id))
                    .map(t => t.label);

                const hasMatch = postTags.some(pt => followedLabels.includes(pt) || followedTagIds.includes(pt));

                if (hasMatch) {
                    addNotification({
                        postId: post.id,
                        message: `New insight matching your bookmarks: ${post.title.substring(0, 30)}...`
                    });
                }
            });
        }
    }, [posts, followedTagIds, expertTags]);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/api/expert-posts`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setPosts(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
            }
        } catch (error) {
            console.error("Failed to fetch posts", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleBookmark = async (id: string, e?: React.MouseEvent) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        try {
            setPosts(posts.map(p => p.id === id ? { ...p, isBookmarked: !p.isBookmarked } : p));
            await fetch(`${API_URL}/api/expert-posts/${id}/bookmark`, { method: 'PUT' });
        } catch (err) {
            console.error("Bookmark failed", err);
            fetchPosts();
        }
    };

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to archive/delete this insight?")) return;

        try {
            const res = await fetch(`${API_URL}/api/expert-posts/${id}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                setPosts(posts.filter(p => p.id !== id));
            } else {
                throw new Error('Failed to delete');
            }
        } catch (err) {
            console.error("Delete failed", err);
            alert("Could not delete post.");
        }
    };

    // Filter Logic
    const filteredPosts = posts.filter(post => {
        // Search (Title or Content)
        if (query) {
            const lowerQ = query.toLowerCase();
            const matchesTitle = post.title.toLowerCase().includes(lowerQ);
            // Simple content check (strip HTML)
            const contentText = post.content.replace(/<[^>]+>/g, '').toLowerCase();
            const matchesContent = contentText.includes(lowerQ);
            if (!matchesTitle && !matchesContent) return false;
        }

        // Bookmarks Filter
        if (showBookmarksOnly && !post.isBookmarked) return false;

        // Dynamic Tags Filter
        if (selectedTagIds.length > 0) {
            const postTags = [
                ...(post.tags?.anatomy || []),
                ...(post.tags?.modality || []),
                ...(post.tags?.clinicalContext || []),
                ...(post.tags?.customTags || [])
            ];
            // Resolve selectedTagIds to Labels for matching against label-based storage
            const selectedLabels = expertTags.filter(t => selectedTagIds.includes(t.id)).map(t => t.label);
            const hasMatch = postTags.some(pt => selectedLabels.includes(pt) || selectedTagIds.includes(pt));
            if (!hasMatch) return false;
        }

        return true;
    });

    const savedPosts = posts.filter(p => p.isBookmarked);

    return (
        <div className="flex h-[calc(100vh-80px)] overflow-hidden bg-[#0A0C10]">
            {/* LEFT COLUMN: FILTERS - Matte Deep Grey */}
            <aside className="w-72 flex-shrink-0 h-full overflow-y-auto custom-scrollbar bg-[#111418] border-r border-white/5 p-6 space-y-8 z-20">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-[#F1F5F9] uppercase tracking-[0.15em]">Filters</h2>
                    <button
                        onClick={() => setSelectedTagIds([])}
                        className="text-[10px] font-bold text-[#64748B] hover:text-[#3A6EA5] transition-colors uppercase tracking-wider"
                    >
                        Clear All
                    </button>
                </div>

                <div className="space-y-6">
                    {expertCategories.sort((a, b) => a.order - b.order).map(cat => (
                        <div key={cat.id} className="space-y-3">
                            <MultiSelectDropdown
                                categoryName={cat.name}
                                options={expertTags.filter(t => t.categoryId === cat.id).map(t => ({ id: t.id, label: t.label }))}
                                selectedIds={selectedTagIds}
                                onChange={(newIds) => {
                                    // Filter out existing IDs that belong to this category first
                                    const otherCatIds = selectedTagIds.filter(id => !expertTags.find(t => t.id === id && t.categoryId === cat.id));
                                    setSelectedTagIds([...otherCatIds, ...newIds]);
                                }}
                            />
                        </div>
                    ))}
                </div>
            </aside>

            {/* MIDDLE COLUMN: CONTENT FEED - Paper floating on dark desk */}
            <section className="flex-1 h-full overflow-y-auto custom-scrollbar px-12 py-10">
                {/* Search Bar - Editorial Design */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.push(`/dashboard/expert-voice?q=${encodeURIComponent(searchInput)}`);
                    }}
                    className="relative mb-10"
                >
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#3A6EA5] w-5 h-5" />
                    <input
                        value={searchInput}
                        onChange={e => setSearchInput(e.target.value)}
                        placeholder="Search journal insights by title, tags, or author..."
                        className="w-full bg-[#111418] border border-white/10 rounded-xl pl-12 pr-4 py-4 text-sm text-[#F1F5F9] focus:ring-4 focus:ring-[#3A6EA5]/10 focus:border-[#3A6EA5]/50 outline-none transition-all placeholder:text-[#64748B] shadow-2xl"
                    />
                </form>

                {query && (
                    <div className="bg-[#111418] border border-white/5 rounded-lg p-3 mb-6 flex items-center justify-between">
                        <span className="text-[#94A3B8] text-sm font-medium">Results for <span className="text-[#F1F5F9]">"{query}"</span></span>
                        <button onClick={() => router.push('/dashboard/expert-voice')} className="text-[#3A6EA5] text-xs font-bold hover:underline uppercase tracking-wider">Clear Search</button>
                    </div>
                )}

                {loading ? (
                    <div className="flex flex-col items-center justify-center h-64 text-[#64748B]">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3A6EA5] mb-4"></div>
                        <p className="text-sm font-medium uppercase tracking-widest">Loading archives...</p>
                    </div>
                ) : filteredPosts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-96 bg-[#111418]/30 rounded-2xl border border-dashed border-white/10">
                        <div className="w-16 h-16 bg-[#111418] rounded-full flex items-center justify-center mb-4 text-[#64748B]">
                            <BookOpen size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-[#CBD5E1]">No insights found</h3>
                        <p className="text-[#64748B] mt-2 text-center max-w-xs mb-6 text-sm">
                            {showBookmarksOnly
                                ? "You haven't bookmarked any insights yet."
                                : "Try adjusting your filters or search terms to explore more content."}
                        </p>
                        <button
                            onClick={() => router.push('/dashboard/expert-voice')}
                            className="px-6 py-2.5 rounded-full bg-[#3A6EA5] hover:bg-[#4A7EB5] text-white font-bold text-sm transition-all shadow-lg"
                        >
                            View All Insights
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredPosts.map((post, index) => {
                            const isBookmarked = post.isBookmarked;
                            return (
                                <Link key={post.id} href={`/dashboard/expert-voice/${post.id}`} className="block">
                                    <article className="group bg-[#181C22] hover:bg-[#20252D] border border-white/5 rounded-2xl p-6 h-full flex flex-col transition-all shadow-xl hover:-translate-y-1 duration-300 relative overflow-hidden">

                                        <div className="flex justify-between items-start mb-4">
                                            <h2 className="text-xl font-bold text-[#F1F5F9] group-hover:text-white transition-colors leading-[1.3] line-clamp-2">
                                                {post.title}
                                            </h2>
                                            <div className="flex items-center gap-1 ml-4 flex-shrink-0">
                                                <button
                                                    onClick={(e) => toggleBookmark(post.id, e)}
                                                    className={`transition-colors p-1.5 rounded-lg ${isBookmarked
                                                        ? 'text-[#3A6EA5] bg-[#3A6EA5]/10'
                                                        : 'text-[#64748B] hover:text-[#F1F5F9] hover:bg-white/10'
                                                        }`}
                                                >
                                                    <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                                                </button>
                                                <button
                                                    onClick={(e) => handleDelete(post.id, e)}
                                                    className="p-1.5 text-[#64748B] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mb-6">
                                            {[
                                                ...(post.tags?.anatomy || []),
                                                ...(post.tags?.modality || []),
                                                ...(post.tags?.clinicalContext || []),
                                                ...(post.tags?.customTags || [])
                                            ].slice(0, 3).map((tag, i) => (
                                                <span key={i} className="px-2.5 py-1 rounded bg-[#3A6EA5]/10 text-[#3A6EA5] text-[10px] font-bold border border-[#3A6EA5]/20 uppercase tracking-widest">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>

                                        <p className="text-[#CBD5E1] text-sm line-clamp-3 mb-8 leading-relaxed">
                                            {post.content.replace(/<[^>]+>/g, '').substring(0, 160)}...
                                        </p>

                                        <div className="flex items-center justify-between mt-auto pt-6 border-t border-white/5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-[#0E1115] flex items-center justify-center text-sm font-bold text-[#F1F5F9] border border-white/10 overflow-hidden shadow-inner">
                                                    {post.author?.photo ? (
                                                        <img src={post.author.photo} alt={post.author.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        post.author?.name?.charAt(0) || 'E'
                                                    )}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-[#F1F5F9] leading-tight">{post.author?.name}</span>
                                                    <span className="text-[11px] text-[#94A3B8] uppercase tracking-widest font-bold mt-0.5">{post.author?.subspecialty}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4 text-[11px] font-bold text-[#64748B] uppercase tracking-widest">
                                                <span className="flex items-center gap-1.5">
                                                    <Calendar size={13} className="text-[#3A6EA5] opacity-70" />
                                                    {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'Recent'}
                                                </span>
                                            </div>
                                        </div>
                                    </article>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* RIGHT COLUMN: SAVED INSIGHTS - Flush to Right Edge */}
            <aside className="w-80 flex-shrink-0 h-full overflow-y-auto custom-scrollbar bg-[#111418] rounded-l-2xl p-6 border-l border-white/5 flex flex-col">
                <div className="sticky top-0 bg-[#111418]/80 backdrop-blur-md pb-6 z-10 pt-1">
                    <h3 className="text-sm font-bold text-[#F1F5F9] flex items-center gap-2 mb-2 uppercase tracking-widest">
                        <Bookmark size={16} className="text-[#3A6EA5]" />
                        Reading List
                    </h3>
                    <p className="text-[10px] text-[#64748B] font-medium uppercase tracking-wider">Your saved archives</p>
                </div>

                <div className="space-y-4">
                    {savedPosts.length === 0 ? (
                        <div className="text-center py-12 px-4 rounded-xl border border-dashed border-white/10 bg-white/5">
                            <Bookmark size={24} className="mx-auto text-[#64748B] mb-3 opacity-20" />
                            <p className="text-[10px] text-[#64748B] uppercase tracking-wider leading-relaxed">Insights you bookmark will appear here for archival reference.</p>
                        </div>
                    ) : (
                        savedPosts.map(post => (
                            <Link key={post.id} href={`/dashboard/expert-voice/${post.id}`}>
                                <article className="p-4 rounded-xl bg-[#181C22] hover:bg-[#20252D] border border-white/5 transition-all group cursor-pointer shadow-lg hover:border-[#3A6EA5]/30">
                                    <h4 className="text-sm font-bold text-[#CBD5E1] group-hover:text-[#F1F5F9] transition-colors line-clamp-2 mb-4 leading-snug">
                                        {post.title}
                                    </h4>
                                    <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                                        <div className="w-6 h-6 rounded-full bg-[#0E1115] flex items-center justify-center text-[10px] font-bold text-[#94A3B8] border border-white/10">
                                            {post.author?.name?.charAt(0) || 'E'}
                                        </div>
                                        <span className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider">{post.author?.name}</span>
                                    </div>
                                </article>
                            </Link>
                        ))
                    )}
                </div>
            </aside>

            {/* Bookmark Subscriptions Modal (V2.9) */}
            {isBookmarkModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <div className="bg-[#0E1115] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-8 border-b border-white/5 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-[#F1F5F9] flex items-center gap-3">
                                    <Bookmark className="text-[#3A6EA5]" size={24} />
                                    Journal Subscriptions
                                </h2>
                                <p className="text-sm text-[#64748B] mt-1 font-medium italic">Configure notifications for specific specialty archives.</p>
                            </div>
                            <button
                                onClick={() => setBookmarkModalOpen(false)}
                                className="p-2 text-[#64748B] hover:text-[#F1F5F9] hover:bg-white/5 rounded-full transition-all"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                {expertCategories.sort((a, b) => a.order - b.order).map(cat => (
                                    <div key={cat.id} className="space-y-4">
                                        <h3 className="text-[13px] font-medium text-[#F1F5F9] uppercase tracking-wider mb-6">{cat.name}</h3>
                                        <div className="grid grid-cols-1 gap-2.5">
                                            {expertTags.filter(t => t.categoryId === cat.id).map(tag => {
                                                const isFollowed = followedTagIds.includes(tag.id);
                                                return (
                                                    <label
                                                        key={tag.id}
                                                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border ${isFollowed
                                                            ? 'bg-[#3A6EA5]/10 border-[#3A6EA5]/40 text-[#F1F5F9]'
                                                            : 'bg-[#111418] border-transparent text-[#64748B] hover:bg-[#181C22] hover:text-[#CBD5E1]'
                                                            }`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            className="hidden"
                                                            checked={isFollowed}
                                                            onChange={() => {
                                                                if (isFollowed) {
                                                                    setFollowedTags(followedTagIds.filter(id => id !== tag.id));
                                                                } else {
                                                                    setFollowedTags([...followedTagIds, tag.id]);
                                                                }
                                                            }}
                                                        />
                                                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${isFollowed ? 'bg-[#335C85] border-[#3A6EA5]' : 'border-[#404040] bg-[#0E1115]'}`}>
                                                            {isFollowed && <Check size={14} className="text-[#F1F5F9]" strokeWidth={3} />}
                                                        </div>
                                                        <span className="text-sm font-semibold tracking-tight">{tag.label}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="p-8 border-t border-white/5 flex justify-end">
                            <button
                                onClick={() => setBookmarkModalOpen(false)}
                                className="px-10 py-3 bg-[#3A6EA5] hover:bg-[#4A7EB5] text-white rounded-xl font-bold transition-all shadow-xl shadow-black/40"
                            >
                                Update Subscriptions
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

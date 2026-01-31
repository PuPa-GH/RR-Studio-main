'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { ArrowLeft, Bookmark, Share2, Calendar, User, Tag } from 'lucide-react';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface ExpertPost {
    id: string;
    title: string;
    content: string;
    keyTakeaways?: string[];
    tags?: {
        anatomy?: string[]; // Legacy
        modality?: string[]; // Legacy
        clinicalContext?: string[]; // Legacy
        caseType?: string;
        customTags?: string[];
    };
    author?: {
        name: string;
        subspecialty: string;
        institution: string;
        photo?: string;
        bio?: string;
    };
    createdAt: string;
    isBookmarked?: boolean;
}

export default function ExpertPostDetailPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const [post, setPost] = useState<ExpertPost | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) fetchPost();
    }, [id]);

    const fetchPost = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/api/expert-posts/${id}`);
            if (!res.ok) throw new Error('Post not found');
            const data = await res.json();
            setPost(data);
        } catch (error) {
            console.error("Failed to fetch post", error);
        } finally {
            setLoading(false);
        }
    };

    <div className="flex items-center justify-center min-h-[50vh] bg-[#0A0C10]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3A6EA5]"></div>
    </div>

    if (!post) return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#0A0C10] text-[#64748B] gap-4">
            <h2 className="text-xl font-bold uppercase tracking-widest">Insight not found</h2>
            <button onClick={() => router.push('/dashboard/expert-voice')} className="text-[#3A6EA5] hover:underline font-bold text-sm uppercase">Return to feed</button>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0A0C10]">
            <article className="max-w-7xl mx-auto p-8 lg:p-16 font-sans animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Navigation / Actions Bar */}
                <div className="flex items-center justify-between mb-16">
                    <button onClick={() => router.back()} className="flex items-center text-[#64748B] hover:text-[#F1F5F9] transition-colors group uppercase text-[10px] font-bold tracking-[0.2em]">
                        <ArrowLeft size={18} className="mr-3 group-hover:-translate-x-1 transition-transform text-[#3A6EA5]" />
                        Back to Archives
                    </button>
                    <div className="flex gap-6">
                        <button className="text-[#64748B] hover:text-[#3A6EA5] transition-all transform hover:scale-110" title={post.isBookmarked ? "Unsave" : "Save Insight"}>
                            <Bookmark size={22} className={post.isBookmarked ? 'fill-[#3A6EA5] text-[#3A6EA5]' : ''} />
                        </button>
                    </div>
                </div>

                {/* Author / Metadata Strip - Academic Design */}
                <div className="bg-[#111418] rounded-2xl p-8 mb-12 border border-white/5 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#3A6EA5]/5 blur-3xl -mr-16 -mt-16"></div>
                    <div className="flex items-center gap-6 relative z-10">
                        <div className="w-20 h-20 rounded-full bg-[#0E1115] flex items-center justify-center text-[#F1F5F9] font-bold text-3xl border border-white/10 overflow-hidden shadow-inner">
                            {post.author?.photo ? (
                                <img src={post.author.photo} alt={post.author.name} className="w-full h-full object-cover" />
                            ) : (
                                post.author?.name?.charAt(0) || 'E'
                            )}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-[#F1F5F9] text-3xl leading-none mb-3 tracking-tight">{post.author?.name}</h3>
                            <p className="text-[#3A6EA5] text-sm font-bold uppercase tracking-[0.15em] mb-3">{post.author?.subspecialty}</p>
                            <p className="text-[#94A3B8] text-xs font-medium uppercase tracking-widest">{post.author?.institution}</p>
                        </div>
                        <div className="hidden md:flex flex-col items-end gap-2 border-l border-white/5 pl-8">
                            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-[0.2em]">Published In</span>
                            <span className="text-[#CBD5E1] font-bold text-base tracking-tight">{new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                    </div>
                </div>

                {/* Main Title */}
                <h1 className="text-5xl lg:text-7xl font-bold text-[#F1F5F9] tracking-tight mb-8 leading-[1.05]">
                    {post.title}
                </h1>

                {/* Tags */}
                <div className="flex flex-wrap gap-3 mb-16">
                    {post.tags?.customTags?.map(tag => (
                        <span key={tag} className="px-3 py-1 rounded bg-[#3A6EA5]/10 text-[#3A6EA5] text-[10px] font-bold border border-[#3A6EA5]/20 uppercase tracking-[0.2em] shadow-sm">
                            {tag}
                        </span>
                    ))}
                </div>

                {/* Content Body - Paper Design */}
                <div className="bg-[#181C22] rounded-2xl p-10 lg:p-16 mb-16 border border-white/5 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-[#3A6EA5]/40"></div>
                    <div className="prose prose-invert prose-lg max-w-none">
                        <div className="whitespace-pre-wrap font-serif text-lg lg:text-xl text-[#CBD5E1] leading-[1.8] tracking-normal">
                            {post.content}
                        </div>
                    </div>
                </div>

                {/* Key Takeaways Card */}
                {post.keyTakeaways && post.keyTakeaways.length > 0 && (
                    <div className="relative overflow-hidden rounded-3xl bg-[#111418] border border-[#3A6EA5]/20 p-10 lg:p-16 mb-20 shadow-2xl">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-[#3A6EA5]/5 blur-3xl rounded-full pointer-events-none -mr-32 -mt-32"></div>

                        <h3 className="text-[10px] font-bold text-[#3A6EA5] mb-10 flex items-center gap-4 relative z-10 uppercase tracking-[0.3em]">
                            <span className="w-12 h-[1px] bg-[#3A6EA5]/50"></span>
                            Essential Findings
                        </h3>

                        <div className="relative z-10 space-y-8">
                            {post.keyTakeaways.map((takeaway, idx) => (
                                <div key={idx} className="flex gap-8 group">
                                    <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#0E1115] border border-white/5 flex items-center justify-center text-[#3A6EA5] font-bold text-sm shadow-xl group-hover:border-[#3A6EA5]/30 transition-colors">
                                        {idx + 1}
                                    </span>
                                    <p className="text-xl text-[#F1F5F9] leading-relaxed font-semibold tracking-tight">
                                        {takeaway}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Author Bio Section */}
                {post.author?.bio && (
                    <div className="mt-20 pt-16 border-t border-white/5">
                        <h3 className="text-[#F1F5F9] font-bold text-xs uppercase tracking-[0.2em] mb-8">About the Contributor</h3>
                        <div className="flex flex-col md:flex-row gap-8 items-start bg-[#111418] p-10 rounded-2xl border border-white/5 shadow-xl">
                            <div className="w-20 h-20 rounded-full bg-[#0E1115] flex items-center justify-center text-[#F1F5F9] font-bold text-2xl border border-white/10 flex-shrink-0 overflow-hidden shadow-inner">
                                {post.author?.photo ? (
                                    <img src={post.author.photo} alt={post.author.name} className="w-full h-full object-cover" />
                                ) : (
                                    post.author?.name?.charAt(0) || 'E'
                                )}
                            </div>
                            <div>
                                <p className="text-[#F1F5F9] font-bold text-xl mb-3 tracking-tight">{post.author?.name}</p>
                                <p className="text-[#CBD5E1] text-lg leading-relaxed font-medium italic opacity-80">{post.author.bio}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="mt-24 pt-10 border-t border-white/5 text-center flex flex-col items-center gap-4">
                    <div className="text-[#3A6EA5] font-bold text-[10px] uppercase tracking-[0.4em]">Expert Voice</div>
                    <div className="text-[#64748B] text-[10px] uppercase tracking-[0.2em] font-medium italic">Radiology Reporting Studio • Academic Archive</div>
                </div>
            </article>
        </div>
    );
}

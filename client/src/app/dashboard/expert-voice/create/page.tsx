'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { ArrowLeft, Save, X, ChevronDown } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function CreateExpertPostPage() {
    const router = useRouter();
    const { userProfile, expertCategories, expertTags, fetchExpertConfig } = useStore();

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [keyTakeaways, setKeyTakeaways] = useState(''); // simplified to single string
    const [selectedTags, setSelectedTags] = useState<string[]>([]); // Array of Tag IDs
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchExpertConfig();
    }, []);

    const toggleTag = (tagId: string) => {
        if (selectedTags.includes(tagId)) setSelectedTags(selectedTags.filter(t => t !== tagId));
        else setSelectedTags([...selectedTags, tagId]);
    };

    const handlePublish = async () => {
        if (!title.trim() || !content.trim()) {
            alert("Title and content are required.");
            return;
        }

        setIsSubmitting(true);
        try {
            const selectedTagLabels = expertTags
                .filter(t => selectedTags.includes(t.id))
                .map(t => t.label);

            const newPost = {
                id: uuidv4(),
                title,
                content,
                keyTakeaways: keyTakeaways.trim() ? [keyTakeaways.trim()] : [], // Store as simple array for backward compat
                tags: {
                    // caseType removed
                    customTags: selectedTagLabels
                },
                author: {
                    name: userProfile.name,
                    subspecialty: userProfile.expertSubspecialty || userProfile.designation,
                    institution: userProfile.institution,
                    photo: userProfile.profilePhoto,
                    bio: userProfile.expertBio
                },
                status: 'PUBLISHED'
            };

            const res = await fetch(`${API_URL}/api/expert-posts`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newPost)
            });

            if (res.ok) {
                router.push('/dashboard/expert-voice');
            } else {
                throw new Error('Failed to publish');
            }
        } catch (error) {
            console.error(error);
            alert("Failed to publish post.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-8 font-sans bg-[#0A0C10] min-h-screen">
            {/* Action Bar */}
            <div className="flex items-center justify-between mb-8">
                <button onClick={() => router.back()} className="flex items-center text-[#64748B] hover:text-[#F1F5F9] transition-colors">
                    <ArrowLeft size={20} className="mr-2" />
                    Back to Feed
                </button>

                <div className="flex items-center gap-4">
                    <span className="text-[#64748B] text-sm font-medium uppercase tracking-widest">Authored by <span className="text-[#F1F5F9] font-bold underline decoration-[#3A6EA5]/30 underline-offset-4">{userProfile.name}</span></span>
                    <button
                        onClick={handlePublish}
                        disabled={isSubmitting}
                        className="bg-[#3A6EA5] hover:bg-[#4A7EB5] text-white px-8 py-3 rounded-xl text-sm font-bold shadow-xl shadow-black/20 flex items-center gap-2 disabled:opacity-50 transition-all hover:-translate-y-0.5"
                    >
                        {isSubmitting ? 'Publishing...' : (
                            <>
                                <Save size={18} /> Publish Insight
                            </>
                        )}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

                {/* LEFT: Editor */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Title */}
                    <div className="space-y-2">
                        <input
                            type="text"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="Type your insight title..."
                            className="w-full bg-transparent border-b border-white/10 py-6 text-5xl font-bold text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#3A6EA5] outline-none transition-colors tracking-tight"
                        />
                    </div>

                    {/* Content */}
                    <div className="relative">
                        <textarea
                            value={content}
                            onChange={e => setContent(e.target.value)}
                            placeholder="Start writing your clinical observation, guideline summary, or expert tip..."
                            className="w-full min-h-[450px] bg-[#111418] border border-white/5 rounded-2xl p-10 text-lg leading-relaxed text-[#CBD5E1] resize-none focus:border-[#3A6EA5]/30 transition-all outline-none shadow-2xl"
                        />
                        <div className="absolute bottom-4 right-4 text-xs text-gray-500 pointer-events-none">Markdown supported</div>
                    </div>

                    {/* Key Takeaways (Moved here) */}
                    <div className="bg-[#181C22] border border-white/5 rounded-2xl p-8 shadow-xl">
                        <h3 className="text-[13px] font-medium text-[#F1F5F9] uppercase tracking-wider mb-4">Key Takeaway</h3>
                        <textarea
                            value={keyTakeaways}
                            onChange={(e) => setKeyTakeaways(e.target.value)}
                            className="w-full bg-[#0E1115] border border-white/5 rounded-xl p-5 text-sm text-[#CBD5E1] h-28 resize-none focus:border-[#3A6EA5]/50 outline-none transition-all placeholder:text-[#64748B]"
                            placeholder="Summarize the most important point of this insight..."
                        />
                    </div>
                </div>

                {/* RIGHT: Metadata Panel */}
                <div className="space-y-8">

                    {/* Dynamic Tags */}
                    {expertCategories.length > 0 ? (
                        expertCategories.sort((a, b) => a.order - b.order).map(cat => {
                            const catTags = expertTags.filter(t => t.categoryId === cat.id);
                            if (catTags.length === 0) return null;

                            return (
                                <div key={cat.id} className="bg-[#181C22] border border-white/5 rounded-2xl p-8 shadow-xl">
                                    <h3 className="text-[13px] font-medium text-[#F1F5F9] uppercase tracking-wider mb-6">{cat.name}</h3>

                                    <div className="flex flex-wrap gap-2.5">
                                        {catTags.map(tag => (
                                            <button
                                                key={tag.id}
                                                onClick={() => toggleTag(tag.id)}
                                                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${selectedTags.includes(tag.id)
                                                    ? 'bg-[#3A6EA5]/15 text-[#3A6EA5] border-[#3A6EA5]/50 shadow-lg shadow-[#3A6EA5]/10'
                                                    : 'bg-[#0E1115] text-[#64748B] border-white/5 hover:border-[#3A6EA5]/30 hover:text-[#CBD5E1]'
                                                    }`}
                                            >
                                                {tag.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="bg-[#181C22] border border-white/5 rounded-2xl p-8 text-center text-[#64748B] italic text-xs uppercase tracking-widest leading-relaxed shadow-xl">
                            No tag categories configured. Go to Admin &rarr; Expert Voice Control to setup tags.
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}

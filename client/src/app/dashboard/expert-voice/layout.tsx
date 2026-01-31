'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { Search, Plus, Home } from 'lucide-react';

export default function ExpertVoiceLayout({ children }: { children: React.ReactNode }) {
    const { userProfile, setBookmarkModalOpen, notifications } = useStore();
    const router = useRouter();
    const [search, setSearch] = useState('');

    const unreadNotifications = notifications.filter(n => !n.read);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.push(`/dashboard/expert-voice?q=${encodeURIComponent(search)}`);
    };

    return (
        <div className="min-h-screen bg-[#0A0C10] text-[#CBD5E1] flex flex-col font-sans">
            {/* HEADER - Matte Near-Black */}
            <header className="h-20 border-b border-white/5 bg-[#050709] sticky top-0 z-50 flex items-center justify-between px-6">
                {/* Left - Home button repositioned */}
                <div className="flex-1 flex items-center">
                    <Link href="/" className="text-[#7D7D7D] hover:text-[#F0F0F0] transition-colors bg-white/5 p-2 rounded-full border border-white/10 hover:border-[#3A6EA5]/50 group" title="Back to Landing Page">
                        <Home size={20} className="group-hover:scale-110 transition-transform" />
                    </Link>
                </div>

                {/* Center - Editorial Title */}
                <div className="flex items-center justify-center">
                    <div className="text-center">
                        <h1 className="text-3xl font-bold tracking-tight text-[#F1F5F9] mb-0.5">EXPERT VOICE</h1>
                        <p className="text-sm font-medium tracking-[0.2em] text-[#64748B] uppercase">How Experts Think, Interpret, and Report!!</p>
                    </div>
                </div>

                {/* Right Actions */}
                <div className="flex-1 flex items-center justify-end gap-6 text-[#64748B]">
                    <button className="text-sm font-medium hover:text-[#F1F5F9] transition-colors relative">
                        Notifications
                        {unreadNotifications.length > 0 && (
                            <span className="absolute -top-2 -right-3 min-w-[18px] h-[18px] flex items-center justify-center bg-[#3A6EA5] text-[10px] font-bold text-white rounded-full border border-[#050709] px-1">
                                {unreadNotifications.length}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setBookmarkModalOpen(true)}
                        className="text-sm font-medium hover:text-[#F1F5F9] transition-colors"
                    >
                        Bookmarks
                    </button>

                    {/* Create Button */}
                    <Link href="/dashboard/expert-voice/create" className="bg-[#3A6EA5] hover:bg-[#4A7EB5] text-white rounded-full p-2 transition-colors shadow-lg shadow-black/40" title="Create New Post">
                        <Plus size={20} />
                    </Link>

                    {/* Profile */}
                    <div className="flex items-center gap-3 border-l border-white/10 pl-5">
                        <div className="w-8 h-8 rounded-full bg-[#111418] flex items-center justify-center text-sm font-bold border border-white/10 overflow-hidden text-[#CBD5E1]">
                            {userProfile.profilePhoto ? (
                                <img src={userProfile.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                userProfile.name?.charAt(0) || 'U'
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* MAIN CONTENT */}
            <main className="flex-1 overflow-x-hidden">
                {children}
            </main>
        </div>
    );
}

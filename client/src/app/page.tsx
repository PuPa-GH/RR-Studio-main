'use client';

import Link from 'next/link';
import { ArrowRight, Activity, FileText, Zap, Shield, Layout, HelpCircle } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LandingPage() {
    const { landingConfig, fetchLandingConfig } = useStore();
    const router = useRouter();

    useEffect(() => {
        fetchLandingConfig();
    }, [fetchLandingConfig]);

    if (!landingConfig || !landingConfig.branding) return null;

    // Helper to render icon by name
    const IconRenderer = ({ name, className }: { name: string, className?: string }) => {
        const IconComponent = (LucideIcons as any)[name] || HelpCircle;
        return <IconComponent className={className} />;
    };

    return (
        <div className="min-h-screen bg-[#030712] text-white selection:bg-brand-primary selection:text-white overflow-hidden">
            {/* Navbar */}
            <nav className="border-b border-white/5 backdrop-blur-xl fixed w-full z-50 bg-[#030712]/80">
                <div className="max-w-[1600px] mx-auto px-8 sm:px-12 lg:px-16">
                    <div className="flex items-center justify-between h-20">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-brand-primary/10 rounded-xl flex items-center justify-center border border-brand-primary/20 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                                <Layout className="text-brand-primary w-6 h-6" />
                            </div>
                            <span className="font-bold text-2xl tracking-tight text-white">{landingConfig.branding.logoName}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            {landingConfig.headerLinks.map(link => (
                                <Link
                                    key={link.id}
                                    href={link.url}
                                    className="px-4 py-2 rounded-lg text-base font-semibold text-gray-400 hover:text-white hover:bg-white/5 transition-all text-center"
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="relative pt-40 pb-24 lg:pt-56 lg:pb-40 overflow-hidden bg-[#030712]">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-brand-primary/10 blur-[140px] rounded-full pointer-events-none opacity-40"></div>

                <div className="max-w-[1600px] mx-auto px-8 sm:px-12 lg:px-16 relative z-10 text-center">
                    <div className="inline-flex items-center px-4 py-1.5 rounded-full border border-brand-primary/20 bg-brand-primary/5 text-brand-primary text-xs font-bold mb-10 animate-in fade-in slide-in-from-bottom-4 duration-1000 uppercase tracking-widest">
                        <span className="flex w-2 h-2 bg-brand-primary rounded-full mr-3 animate-pulse"></span>
                        {landingConfig.hero.badgeText}
                    </div>

                    <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-8 text-white animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100 max-w-[1200px] mx-auto leading-[1.1]">
                        {landingConfig.hero.title}
                    </h1>

                    <p className="max-w-5xl mx-auto text-xl text-brand-secondary mb-12 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200 font-medium italic opacity-90">
                        {landingConfig.hero.subtitle}
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
                        {landingConfig.hero.actions?.map(action => (
                            action.url.startsWith('#') ? (
                                <button
                                    key={action.id}
                                    onClick={() => {
                                        const element = document.querySelector(action.url);
                                        element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                    }}
                                    className={`px-10 py-4 font-bold rounded-2xl transition-all hover:scale-105 flex items-center group uppercase tracking-widest text-sm ${action.variant === 'primary'
                                        ? 'bg-brand-primary hover:bg-blue-600 text-white shadow-[0_0_30px_rgba(59,130,246,0.3)] border border-brand-primary/50'
                                        : 'bg-white/5 hover:bg-white/10 border border-white/10 text-white backdrop-blur-md'
                                        }`}
                                >
                                    {action.label}
                                    {action.variant === 'primary' && <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                                </button>
                            ) : (
                                <Link
                                    key={action.id}
                                    href={action.url}
                                    className={`px-10 py-4 font-bold rounded-2xl transition-all hover:scale-105 flex items-center group uppercase tracking-widest text-sm ${action.variant === 'primary'
                                        ? 'bg-brand-primary hover:bg-blue-600 text-white shadow-[0_0_30px_rgba(59,130,246,0.3)] border border-brand-primary/50'
                                        : 'bg-white/5 hover:bg-white/10 border border-white/10 text-white backdrop-blur-md'
                                        }`}
                                >
                                    {action.label}
                                    {action.variant === 'primary' && <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                                </Link>
                            )
                        ))}
                    </div>
                </div>
            </div>

            {/* Features Grid */}
            <div className="py-32 bg-[#0B1120] border-y border-white/5 relative">
                <div className="absolute inset-0 bg-brand-primary/[0.02] pointer-events-none"></div>
                <div className="max-w-[1600px] mx-auto px-8 sm:px-12 lg:px-16 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        {landingConfig.features.sort((a, b) => a.order - b.order).map(feature => (
                            <div key={feature.id} className="contents font-sans">
                                {feature.url ? (
                                    <Link href={feature.url} className="block h-full transition-transform hover:-translate-y-2 duration-500">
                                        <FeatureCard
                                            icon={<IconRenderer name={feature.iconName} className="w-7 h-7 text-brand-primary" />}
                                            title={feature.title}
                                            description={feature.description}
                                        />
                                    </Link>
                                ) : (
                                    <FeatureCard
                                        icon={<IconRenderer name={feature.iconName} className="w-7 h-7 text-brand-primary" />}
                                        title={feature.title}
                                        description={feature.description}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Modes Section */}
            {landingConfig.modesSection?.enabled && (
                <div id="modes" className="py-32 bg-[#030712] border-y border-white/5 relative scroll-mt-20">
                    <div className="absolute inset-0 bg-gradient-to-b from-brand-primary/[0.03] to-transparent pointer-events-none"></div>
                    <div className="max-w-[1600px] mx-auto px-8 sm:px-12 lg:px-16 relative z-10">
                        {/* Section Header */}
                        <div className="text-center mb-16">
                            <h2 className="text-4xl md:text-5xl font-black mb-6 text-white tracking-tight">
                                {landingConfig.modesSection.title || 'Choose Your Workflow'}
                            </h2>
                            <p className="max-w-3xl mx-auto text-xl text-brand-secondary font-medium leading-relaxed opacity-90">
                                {landingConfig.modesSection.subtitle || 'Select the specialized mode that best matches your current session'}
                            </p>
                        </div>

                        {/* Mode Cards Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                            {landingConfig.modesSection.cards.sort((a, b) => a.order - b.order).map(card => (
                                <Link
                                    key={card.id}
                                    href={card.url}
                                    className="group relative p-10 rounded-[2.5rem] bg-[#1A2234] border border-white/5 hover:border-brand-primary/40 transition-all duration-500 hover:shadow-[0_0_80px_rgba(59,130,246,0.15)] hover:-translate-y-2 overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                                    <div className="relative z-10 flex flex-col h-full">
                                        <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 shadow-[0_0_25px_rgba(59,130,246,0.3)] border border-brand-primary/10">
                                            <IconRenderer name={card.iconName} className="w-8 h-8 text-brand-primary" />
                                        </div>

                                        <h3 className="text-3xl font-bold text-white mb-4 tracking-tight">{card.title}</h3>
                                        <p className="text-gray-400 mb-10 leading-relaxed text-lg opacity-90">
                                            {card.description}
                                        </p>

                                        <div className="mt-auto flex items-center font-bold text-xs uppercase tracking-widest text-brand-primary group-hover:translate-x-2 transition-transform duration-300">
                                            Launch Module <ArrowRight className="ml-3 w-5 h-5" />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Stats Section */}
            {landingConfig.stats?.enabled && (
                <div className="py-24 bg-[#030712]">
                    <div className="max-w-[1600px] mx-auto px-8 sm:px-12 lg:px-16">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-12">
                            {landingConfig.stats.items.map(stat => (
                                <div key={stat.id} className="text-center group">
                                    <div className="w-14 h-14 bg-brand-primary/5 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:bg-brand-primary/10 transition-all border border-brand-primary/10 group-hover:border-brand-primary/30">
                                        <IconRenderer name={stat.iconName} className="w-7 h-7 text-brand-primary" />
                                    </div>
                                    <div className="text-5xl font-black text-white mb-3 tracking-tighter">{stat.value}</div>
                                    <div className="text-[10px] font-black text-brand-secondary uppercase tracking-[0.3em]">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Testimonials */}
            {landingConfig.testimonials?.enabled && (
                <div className="py-32 bg-[#0B1120] border-y border-white/5 relative overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[500px] bg-brand-primary/5 blur-[120px] rounded-full pointer-events-none"></div>
                    <div className="max-w-[1600px] mx-auto px-8 sm:px-12 lg:px-16 relative z-10 text-center">
                        <div className="max-w-4xl mx-auto">
                            <h2 className="text-3xl md:text-4xl font-medium italic text-white/90 mb-12 leading-relaxed tracking-tight">
                                "{landingConfig.testimonials.items[0]?.quote}"
                            </h2>
                            <div className="flex items-center justify-center space-x-5">
                                <div className="w-14 h-14 bg-brand-primary/10 rounded-2xl flex items-center justify-center font-bold text-brand-primary border border-brand-primary/20 text-xl">
                                    {landingConfig.testimonials.items[0]?.name[0]}
                                </div>
                                <div className="text-left">
                                    <div className="font-black text-white tracking-wide">{landingConfig.testimonials.items[0]?.name}</div>
                                    <div className="text-[10px] font-black text-brand-secondary uppercase tracking-[0.2em]">{landingConfig.testimonials.items[0]?.role}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Partners */}
            {landingConfig.partners?.enabled && (
                <div className="py-20 bg-[#030712]">
                    <div className="max-w-[1600px] mx-auto px-8 sm:px-12 lg:px-16 text-center">
                        <p className="text-[10px] font-black text-[#64748b] uppercase tracking-[0.4em] mb-16 opacity-60">Trusted Clinical Partners</p>
                        <div className="flex flex-wrap justify-center gap-16 md:gap-24 opacity-20 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-700">
                            {landingConfig.partners.items.map(partner => (
                                <div key={partner.id} className="text-3xl font-black text-white tracking-tighter transition-all hover:scale-110 cursor-default hover:text-brand-primary">
                                    {partner.name}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            {/* Footer */}
            <footer className="py-20 border-t border-white/5 bg-[#030712]">
                <div className="max-w-[1600px] mx-auto px-8 sm:px-12 lg:px-16 flex flex-col items-center gap-12">
                    <div className="flex flex-wrap justify-center gap-10">
                        {landingConfig.footer.legalLinks.map(link => (
                            <Link key={link.id} href={link.url} className="text-xs font-bold text-gray-500 hover:text-white hover:underline underline-offset-4 transition-all uppercase tracking-widest">
                                {link.label}
                            </Link>
                        ))}
                    </div>
                    <div className="text-[10px] font-black text-gray-600 uppercase tracking-[0.2em] opacity-50">
                        {landingConfig.footer.copyrightText}
                    </div>
                </div>
            </footer>
        </div>
    );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
    return (
        <div className="p-10 rounded-[2.5rem] bg-[#1A2234] border border-white/5 hover:border-brand-primary/40 transition-all duration-500 group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10 h-full">
                <div className="w-14 h-14 bg-brand-primary/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 shadow-[0_0_20px_rgba(59,130,246,0.1)] border border-brand-primary/10">
                    {icon}
                </div>
                <h3 className="text-2xl font-bold text-white mb-4 tracking-tight">{title}</h3>
                <p className="text-gray-400 leading-relaxed font-medium opacity-80 mb-4">
                    {description}
                </p>
            </div>
        </div>
    );
}

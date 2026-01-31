import React, { useState } from 'react';
import { X, User, Save, Calendar, Mail, MapPin, Briefcase, CreditCard } from 'lucide-react';
import { useStore } from '../store/useStore';

interface UserProfileModalProps {
    onClose: () => void;
}

export default function UserProfileModal({ onClose }: UserProfileModalProps) {
    const { userProfile, setUserProfile } = useStore();
    const [formData, setFormData] = useState(userProfile);

    const checkChange = (field: keyof typeof formData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        setUserProfile(formData);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-dark-surface border border-dark-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-4 border-b border-dark-border flex items-center justify-between bg-dark-bg/50">
                    <h2 className="text-xl font-bold text-white flex items-center">
                        <User className="mr-2 text-brand-primary" size={24} />
                        Physician Profile
                    </h2>
                    <button onClick={onClose} className="p-1 hover:bg-dark-border rounded text-text-secondary hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto space-y-5">

                    {/* Name */}
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider flex items-center">
                            <User size={12} className="mr-1.5" /> Full Name
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => checkChange('name', e.target.value)}
                            className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/50 transition-colors"
                            placeholder="Dr. John Doe"
                        />
                    </div>

                    {/* Designation */}
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider flex items-center">
                            <Briefcase size={12} className="mr-1.5" /> Designation / Degrees
                        </label>
                        <input
                            type="text"
                            value={formData.designation}
                            onChange={(e) => checkChange('designation', e.target.value)}
                            className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/50 transition-colors"
                            placeholder="MD, FRCR..."
                        />
                    </div>

                    {/* Institution */}
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider flex items-center">
                            <MapPin size={12} className="mr-1.5" /> Institution
                        </label>
                        <input
                            type="text"
                            value={formData.institution}
                            onChange={(e) => checkChange('institution', e.target.value)}
                            className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/50 transition-colors"
                            placeholder="Hospital Name"
                        />
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider flex items-center">
                                <Calendar size={12} className="mr-1.5" /> Date of Birth
                            </label>
                            <input
                                type="date"
                                value={formData.dob}
                                onChange={(e) => checkChange('dob', e.target.value)}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-primary transition-colors"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider flex items-center">
                                <Mail size={12} className="mr-1.5" /> Email
                            </label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => checkChange('email', e.target.value)}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-primary transition-colors"
                                placeholder="email@example.com"
                            />
                        </div>
                    </div>

                    {/* Plan Details */}
                    <div className="bg-brand-primary/5 border border-brand-primary/20 rounded-lg p-4 relative">
                        <div className="absolute top-0 right-0 p-2 opacity-10">
                            <CreditCard size={48} />
                        </div>
                        <label className="text-xs font-semibold text-brand-primary/80 uppercase tracking-wider flex items-center mb-2">
                            <CreditCard size={12} className="mr-1.5" /> Subscription Plan
                        </label>
                        <textarea
                            value={formData.planDetails}
                            onChange={(e) => checkChange('planDetails', e.target.value)}
                            className="w-full bg-dark-bg/50 border border-brand-primary/30 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/50 transition-colors text-sm min-h-[80px] resize-none"
                            placeholder="Plan details..."
                        />
                    </div>

                </div>

                {/* Footer */}
                <div className="p-4 border-t border-dark-border bg-dark-bg/50 flex justify-end">
                    <button
                        onClick={onClose}
                        className="mr-3 px-4 py-2 text-sm text-text-secondary hover:text-white transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-6 py-2 bg-brand-primary hover:bg-blue-600 text-white rounded-lg font-medium shadow-lg hover:shadow-brand-primary/20 transition-all flex items-center"
                    >
                        <Save size={16} className="mr-2" />
                        Save Profile
                    </button>
                </div>
            </div>
        </div>
    );
}

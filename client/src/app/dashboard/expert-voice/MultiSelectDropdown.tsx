import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';

// Multi-Select Dropdown Component for Expert Voice Filters
interface MultiSelectDropdownProps {
    options: Array<{ id: string; label: string }>;
    selectedIds: string[];
    onChange: (selectedIds: string[]) => void;
    placeholder?: string;
}

export default function MultiSelectDropdown({ options, selectedIds, onChange, placeholder = 'Select...' }: MultiSelectDropdownProps) {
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
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-[#0E1115] border border-white/5 text-[#CBD5E1] text-sm rounded-lg p-2.5 outline-none focus:border-[#3A6EA5]/50 flex items-center justify-between hover:bg-[#181C22] transition-colors"
            >
                <span className="truncate text-left">
                    {selectedLabels.length > 0 ? `${selectedLabels.length} selected` : placeholder}
                </span>
                <ChevronDown size={14} className={`flex-shrink-0 ml-2 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-[#0E1115] border border-white/10 rounded-lg shadow-xl max-h-64 overflow-y-auto custom-scrollbar">
                    {options.map(option => {
                        const isSelected = selectedIds.includes(option.id);
                        return (
                            <div
                                key={option.id}
                                onClick={() => toggleOption(option.id)}
                                className={`px-3 py-2 cursor-pointer flex items-center justify-between hover:bg-[#181C22] transition-colors ${isSelected ? 'bg-[#3A6EA5]/10 text-[#F1F5F9]' : 'text-[#94A3B8]'
                                    }`}
                            >
                                <span className="text-sm truncate">{option.label}</span>
                                {isSelected && <Check size={14} className="flex-shrink-0 ml-2 text-[#3A6EA5]" />}
                            </div>
                        );
                    })}
                    {options.length === 0 && (
                        <div className="px-3 py-2 text-sm text-[#64748B] italic">No options available</div>
                    )}
                </div>
            )}

            {/* Selected Pills */}
            {selectedLabels.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                    {selectedLabels.map((label, idx) => (
                        <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#3A6EA5]/10 border border-[#3A6EA5]/20 rounded text-[10px] text-[#3A6EA5]"
                        >
                            {label}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const option = options.find(opt => opt.label === label);
                                    if (option) toggleOption(option.id);
                                }}
                                className="hover:text-[#F1F5F9] transition-colors"
                            >
                                <X size={10} />
                            </button>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

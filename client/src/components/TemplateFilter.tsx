'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Filter } from 'lucide-react';

interface TemplateFilterProps {
    selectedFilters: string[];
    onFilterChange: (filters: string[]) => void;
    allowedModalities?: string[]; // Optional: restrict which modalities are shown
}

const FILTER_OPTIONS = [
    { id: 'CT', label: 'CT', category: 'Modality' },
    { id: 'MRI', label: 'MRI', category: 'Modality' },
    { id: 'USG', label: 'USG', category: 'Modality' },
    { id: 'X-ray', label: 'X-ray', category: 'Modality' },
    { id: 'Plain', label: 'Plain', category: 'Contrast' },
    { id: 'Contrast', label: 'Contrast', category: 'Contrast' },
    { id: 'Male', label: 'Male', category: 'Gender' },
    { id: 'Female', label: 'Female', category: 'Gender' },
];

export default function TemplateFilter({ selectedFilters, onFilterChange, allowedModalities }: TemplateFilterProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    // Filter the options based on allowedModalities if provided
    const visibleOptions = FILTER_OPTIONS.filter(option => {
        if (option.category === 'Modality' && allowedModalities) {
            return allowedModalities.includes(option.id);
        }
        return true;
    });

    const handleToggle = (filterId: string) => {
        if (selectedFilters.includes(filterId)) {
            onFilterChange(selectedFilters.filter(f => f !== filterId));
        } else {
            onFilterChange([...selectedFilters, filterId]);
        }
    };

    const handleSelectAll = () => {
        onFilterChange(visibleOptions.map(f => f.id));
    };

    const handleClearAll = () => {
        onFilterChange([]);
    };

    const activeCount = selectedFilters.length;

    return (
        <div className="border border-dark-border rounded-lg bg-dark-surface">
            {/* Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-dark-bg/50 transition-colors rounded-t-lg"
            >
                <div className="flex items-center space-x-2">
                    <Filter size={16} className="text-brand-primary" />
                    <span className="text-sm font-medium text-white">Filter Templates</span>
                    {activeCount > 0 && (
                        <span className="px-2 py-0.5 text-xs bg-brand-primary/20 text-brand-primary rounded-full">
                            {activeCount}
                        </span>
                    )}
                </div>
                {isExpanded ? <ChevronUp size={16} className="text-text-secondary" /> : <ChevronDown size={16} className="text-text-secondary" />}
            </button>

            {/* Filter Options */}
            {isExpanded && (
                <div className="border-t border-dark-border p-3 space-y-3">
                    {/* Modality */}
                    <div>
                        <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Modality</p>
                        <div className="flex gap-4">
                            {visibleOptions.filter(f => f.category === 'Modality').map(filter => (
                                <label key={filter.id} className="flex items-center space-x-2 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={selectedFilters.includes(filter.id)}
                                        onChange={() => handleToggle(filter.id)}
                                        className="w-4 h-4 rounded border-dark-border bg-dark-bg text-brand-primary focus:ring-brand-primary focus:ring-offset-0 focus:ring-2 cursor-pointer"
                                    />
                                    <span className="text-sm text-text-secondary group-hover:text-white transition-colors">
                                        {filter.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Contrast */}
                    <div>
                        <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Contrast</p>
                        <div className="flex gap-4">
                            {FILTER_OPTIONS.filter(f => f.category === 'Contrast').map(filter => (
                                <label key={filter.id} className="flex items-center space-x-2 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={selectedFilters.includes(filter.id)}
                                        onChange={() => handleToggle(filter.id)}
                                        className="w-4 h-4 rounded border-dark-border bg-dark-bg text-brand-primary focus:ring-brand-primary focus:ring-offset-0 focus:ring-2 cursor-pointer"
                                    />
                                    <span className="text-sm text-text-secondary group-hover:text-white transition-colors">
                                        {filter.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Gender */}
                    <div>
                        <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Gender</p>
                        <div className="flex gap-4">
                            {FILTER_OPTIONS.filter(f => f.category === 'Gender').map(filter => (
                                <label key={filter.id} className="flex items-center space-x-2 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={selectedFilters.includes(filter.id)}
                                        onChange={() => handleToggle(filter.id)}
                                        className="w-4 h-4 rounded border-dark-border bg-dark-bg text-brand-primary focus:ring-brand-primary focus:ring-offset-0 focus:ring-2 cursor-pointer"
                                    />
                                    <span className="text-sm text-text-secondary group-hover:text-white transition-colors">
                                        {filter.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-dark-border">
                        <button
                            onClick={handleClearAll}
                            className="text-xs text-text-secondary hover:text-white transition-colors"
                        >
                            Clear All
                        </button>
                        <button
                            onClick={handleSelectAll}
                            className="text-xs text-brand-primary hover:text-brand-secondary transition-colors"
                        >
                            Select All
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

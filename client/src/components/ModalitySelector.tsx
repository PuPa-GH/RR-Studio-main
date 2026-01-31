'use client';

import { useStore } from '@/store/useStore';

import { usePathname } from 'next/navigation';

export default function ModalitySelector() {
    const { modalities, selectedModality, setModality } = useStore();
    const pathname = usePathname();
    const isOncology = pathname?.includes('oncology');

    const filteredModalities = isOncology
        ? modalities.filter(m => m !== 'Xray' && m !== 'USG')
        : modalities;

    return (
        <div className="flex flex-row space-x-1 w-full">
            {filteredModalities.map((mod) => (
                <button
                    key={mod}
                    onClick={() => setModality(mod)}
                    className={`flex-1 py-1 px-1 text-sm font-bold tracking-wide rounded-lg transition-all border text-center whitespace-nowrap overflow-hidden text-ellipsis ${selectedModality === mod
                        ? 'bg-brand-primary border-brand-primary text-white shadow-md'
                        : 'bg-dark-bg border-dark-border text-text-secondary hover:border-brand-secondary hover:text-text-primary'
                        }`}
                >
                    {mod}
                </button>
            ))}
        </div>
    );
}

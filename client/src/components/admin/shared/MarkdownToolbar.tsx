'use client';

import React, { useState } from 'react';
import { Bold, Italic, Underline, List, ListOrdered, Table as TableIcon, Activity, Plus } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Helper for image uploads
function ImageUploadButton({ onUpload }: { onUpload: (url: string) => void }) {
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(`${API_URL}/api/upload-image`, {
                method: 'POST',
                body: formData,
            });
            const data = await response.json();
            if (data.url) {
                // Use a proper Markdown image tag
                onUpload(`\n![Image](${API_URL}${data.url})\n`);
            }
        } catch (error) {
            console.error('Upload failed:', error);
            alert('Image upload failed');
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <div className="inline-block">
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleUpload}
            />
            <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="p-1.5 text-text-secondary hover:text-brand-primary hover:bg-brand-primary/10 rounded transition-colors"
                title="Upload Image"
            >
                {isUploading ? <Activity size={16} className="animate-spin" /> : <Plus size={16} />}
            </button>
        </div>
    );
}

// Markdown Toolbar Component
export default function MarkdownToolbar({
    textareaRef,
    onUpdate
}: {
    textareaRef: React.RefObject<HTMLTextAreaElement>,
    onUpdate: (val: string) => void
}) {
    const applyFormat = (prefix: string, suffix: string = '') => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const value = textarea.value;
        const selected = value.substring(start, end);

        // If nothing selected, just insert placeholder inside tags
        const textToWrap = selected || 'text';
        const newText = prefix + textToWrap + suffix;
        const newValue = value.substring(0, start) + newText + value.substring(end);

        onUpdate(newValue);

        setTimeout(() => {
            textarea.focus();
            // Select the text inside the formatting
            textarea.setSelectionRange(start + prefix.length, start + prefix.length + textToWrap.length);
        }, 0);
    };

    const insertBlock = (template: string) => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const value = textarea.value;
        const newValue = value.substring(0, start) + '\n' + template + '\n' + value.substring(end);

        onUpdate(newValue);

        setTimeout(() => {
            textarea.focus();
            const newCursor = start + template.length + 2;
            textarea.setSelectionRange(newCursor, newCursor);
        }, 0);
    };

    return (
        <div className="flex items-center space-x-1 p-1 bg-dark-bg/50 border-b border-dark-border rounded-t-lg">
            <button onClick={() => applyFormat('**', '**')} className="p-1.5 text-text-secondary hover:text-white hover:bg-dark-border rounded transition-colors" title="Bold">
                <Bold size={16} />
            </button>
            <button onClick={() => applyFormat('*', '*')} className="p-1.5 text-text-secondary hover:text-white hover:bg-dark-border rounded transition-colors" title="Italic">
                <Italic size={16} />
            </button>
            <button onClick={() => applyFormat('<u>', '</u>')} className="p-1.5 text-text-secondary hover:text-white hover:bg-dark-border rounded transition-colors" title="Underline">
                <Underline size={16} />
            </button>
            <div className="w-px h-4 bg-dark-border mx-1" />
            <button onClick={() => insertBlock('- Item 1\n- Item 2')} className="p-1.5 text-text-secondary hover:text-white hover:bg-dark-border rounded transition-colors" title="Bullet List">
                <List size={16} />
            </button>
            <button onClick={() => insertBlock('1. Item 1\n2. Item 2')} className="p-1.5 text-text-secondary hover:text-white hover:bg-dark-border rounded transition-colors" title="Numbered List">
                <ListOrdered size={16} />
            </button>
            <button onClick={() => insertBlock('| Header 1 | Header 2 |\n| -------- | -------- |\n| Cell 1   | Cell 2   |')} className="p-1.5 text-text-secondary hover:text-white hover:bg-dark-border rounded transition-colors" title="Table">
                <TableIcon size={16} />
            </button>
            <div className="w-px h-4 bg-dark-border mx-1" />
            <ImageUploadButton onUpload={(tag) => {
                const textarea = textareaRef.current;
                if (textarea) {
                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    const val = textarea.value;
                    onUpdate(val.substring(0, start) + tag + val.substring(end));
                }
            }} />
        </div>
    );
}

'use client';

import React, { useCallback, useState, useMemo } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import { Underline } from '@tiptap/extension-underline';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { Image } from '@tiptap/extension-image';
import { TextAlign } from '@tiptap/extension-text-align';
import { Color } from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import { Link } from '@tiptap/extension-link';
import { BubbleMenu as BubbleMenuExtension } from '@tiptap/extension-bubble-menu';
import { FloatingMenu as FloatingMenuExtension } from '@tiptap/extension-floating-menu';
import { Extension } from '@tiptap/core';
import {
    Bold, Italic, Underline as UnderlineIcon, List, ListOrdered,
    AlignLeft, AlignCenter, AlignRight, AlignJustify,
    Table as TableIcon, Image as ImageIcon, Link as LinkIcon,
    Undo, Redo, Type, Palette, Hash, Trash2,
    PlusSquare, Plus, Minus, Columns, Rows,
    ChevronDown, Sigma, MoreHorizontal, Square,
    Combine, Split
} from 'lucide-react';
import axios from 'axios';

// Custom Table extension to support alignment
const CustomTable = Table.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            textAlign: {
                default: 'left',
                parseHTML: element => element.style.textAlign || 'left',
                renderHTML: attributes => {
                    if (!attributes.textAlign) return {};
                    return { style: `text-align: ${attributes.textAlign}` };
                },
            },
        };
    },
});

// Custom Image extension to support alignment
const CustomImage = Image.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            textAlign: {
                default: 'left',
                parseHTML: element => element.style.textAlign || 'left',
                renderHTML: attributes => {
                    if (!attributes.textAlign) return {};
                    return { style: `text-align: ${attributes.textAlign}` };
                },
            },
        };
    },
});

// Custom Font Size extension
const FontSize = Extension.create({
    name: 'fontSize',
    addOptions() {
        return {
            types: ['textStyle'],
        };
    },
    addGlobalAttributes() {
        return [
            {
                types: this.options.types,
                attributes: {
                    fontSize: {
                        default: null,
                        parseHTML: element => element.style.fontSize,
                        renderHTML: attributes => {
                            if (!attributes.fontSize) return {};
                            return { style: `font-size: ${attributes.fontSize}` };
                        },
                    },
                },
            },
        ];
    },
    addCommands() {
        return {
            setFontSize: fontSize => ({ chain }) => {
                return chain().setMark('textStyle', { fontSize }).run();
            },
            unsetFontSize: () => ({ chain }) => {
                return chain().setMark('textStyle', { fontSize: null }).run();
            },
        };
    },
});

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    height?: string;
    backgroundColor?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const SYMBOLS = [
    '±', '≥', '≤', '≈', '≠', 'α', 'β', 'γ', 'Δ', 'θ', 'μ', 'π', 'Σ', 'λ', 'φ', 'ω', '‰', '°', '℃', '²', '³', '√', '∞', 'ø', '→', '←', '↑', '↓'
];

const COLORS = [
    { name: 'Default', color: 'inherit' },
    { name: 'Dark Gray', color: '#374151' },
    { name: 'Brand Blue', color: '#2F6FDB' },
    { name: 'Red', color: '#EF4444' },
    { name: 'Green', color: '#10B981' },
    { name: 'Yellow', color: '#F59E0B' },
    { name: 'Indigo', color: '#6366F1' },
    { name: 'Purple', color: '#8B5CF6' },
];

const FONT_SIZES = ['12px', '14px', '16px', '18px', '20px', '24px', '30px', '36px'];

const MenuBar = ({ editor, onImageUpload }: { editor: any, onImageUpload: () => void }) => {
    const [showSymbols, setShowSymbols] = useState(false);
    const [showColors, setShowColors] = useState(false);
    const [showSizes, setShowSizes] = useState(false);
    const [showTableMenu, setShowTableMenu] = useState(false);

    if (!editor) return null;

    const addSymbol = (symbol: string) => {
        editor.chain().focus().insertContent(symbol).run();
        setShowSymbols(false);
    };

    return (
        <div className="border-b border-dark-border bg-[#1e293b] backdrop-blur p-2 flex flex-wrap items-center gap-1 shrink-0 sticky top-0 z-30">
            {/* History */}
            <div className="flex items-center gap-0.5 mr-2">
                <button onClick={() => editor.chain().focus().undo().run()} className="p-1.5 hover:bg-white/10 rounded text-slate-200 transition-colors" title="Undo"><Undo size={16} /></button>
                <button onClick={() => editor.chain().focus().redo().run()} className="p-1.5 hover:bg-white/10 rounded text-slate-200 transition-colors" title="Redo"><Redo size={16} /></button>
            </div>

            <div className="h-4 w-px bg-dark-border mx-1" />

            {/* Font Size */}
            <div className="relative">
                <button
                    onClick={() => setShowSizes(!showSizes)}
                    className={`p-1.5 rounded text-text-secondary hover:bg-dark-border transition-colors flex items-center gap-1 ${showSizes ? 'bg-dark-border' : ''}`}
                    title="Font Size"
                >
                    <Type size={16} />
                    <ChevronDown size={10} />
                </button>
                {showSizes && (
                    <div className="absolute top-full left-0 mt-1 bg-[#1e293b] border border-dark-border rounded-lg shadow-xl p-1 z-50 flex flex-col w-24 animate-in fade-in zoom-in duration-150">
                        {FONT_SIZES.map(size => (
                            <button
                                key={size}
                                onClick={() => {
                                    editor.chain().focus().setFontSize(size).run();
                                    setShowSizes(false);
                                }}
                                className="px-3 py-1.5 text-xs text-left text-slate-200 hover:bg-white/10 rounded"
                            >
                                {size}
                            </button>
                        ))}
                        <button
                            onClick={() => {
                                editor.chain().focus().unsetFontSize().run();
                                setShowSizes(false);
                            }}
                            className="px-3 py-1.5 text-[10px] text-left text-red-400 hover:bg-red-500/10 rounded border-t border-dark-border mt-1"
                        >
                            Reset
                        </button>
                    </div>
                )}
            </div>

            <div className="h-4 w-px bg-dark-border mx-1" />

            {/* Basic Formatting */}
            <div className="flex items-center gap-0.5">
                <button
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('bold') ? 'bg-brand-primary text-white' : 'text-slate-200 hover:bg-white/10'}`}
                    title="Bold"
                >
                    <Bold size={16} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('italic') ? 'bg-brand-primary text-white' : 'text-slate-200 hover:bg-white/10'}`}
                    title="Italic"
                >
                    <Italic size={16} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('underline') ? 'bg-brand-primary text-white' : 'text-slate-200 hover:bg-white/10'}`}
                    title="Underline"
                >
                    <UnderlineIcon size={16} />
                </button>
            </div>

            <div className="h-4 w-px bg-dark-border mx-1" />

            {/* Text Color */}
            <div className="relative">
                <button
                    onClick={() => setShowColors(!showColors)}
                    className={`p-1.5 rounded text-slate-200 hover:bg-white/10 transition-colors flex items-center gap-1 ${showColors ? 'bg-white/10' : ''}`}
                    title="Text Color"
                >
                    <Palette size={16} />
                    <ChevronDown size={10} />
                </button>
                {showColors && (
                    <div className="absolute top-full left-0 mt-1 bg-[#1e293b] border border-dark-border rounded-lg shadow-xl p-2 z-50 grid grid-cols-4 gap-1 w-40 animate-in fade-in zoom-in duration-150">
                        {COLORS.map(c => (
                            <button
                                key={c.name}
                                onClick={() => {
                                    if (c.color === 'inherit') editor.chain().focus().unsetColor().run();
                                    else editor.chain().focus().setColor(c.color).run();
                                    setShowColors(false);
                                }}
                                className="w-8 h-8 rounded border border-dark-border flex items-center justify-center hover:scale-110 transition-transform"
                                style={{ backgroundColor: c.color === 'inherit' ? 'transparent' : c.color }}
                                title={c.name}
                            >
                                {c.color === 'inherit' && <span className="text-[10px] text-slate-200">X</span>}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="h-4 w-px bg-dark-border mx-1" />

            {/* Alignment */}
            <div className="flex items-center gap-0.5">
                <button
                    onClick={() => editor.chain().focus().setTextAlign('left').run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive({ textAlign: 'left' }) ? 'bg-brand-primary text-white' : 'text-slate-200 hover:bg-white/10'}`}
                    title="Align Left"
                >
                    <AlignLeft size={16} />
                </button>
                <button
                    onClick={() => editor.chain().focus().setTextAlign('center').run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive({ textAlign: 'center' }) ? 'bg-brand-primary text-white' : 'text-slate-200 hover:bg-white/10'}`}
                    title="Align Center"
                >
                    <AlignCenter size={16} />
                </button>
                <button
                    onClick={() => editor.chain().focus().setTextAlign('right').run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive({ textAlign: 'right' }) ? 'bg-brand-primary text-white' : 'text-slate-200 hover:bg-white/10'}`}
                    title="Align Right"
                >
                    <AlignRight size={16} />
                </button>
                <button
                    onClick={() => editor.chain().focus().setTextAlign('justify').run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive({ textAlign: 'justify' }) ? 'bg-brand-primary text-white' : 'text-slate-200 hover:bg-white/10'}`}
                    title="Justify"
                >
                    <AlignJustify size={16} />
                </button>
            </div>

            <div className="h-4 w-px bg-dark-border mx-1" />

            {/* Lists */}
            <div className="flex items-center gap-0.5">
                <button
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('bulletList') ? 'bg-brand-primary text-white' : 'text-slate-200 hover:bg-white/10'}`}
                    title="Bullet List"
                >
                    <List size={16} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('orderedList') ? 'bg-brand-primary text-white' : 'text-slate-200 hover:bg-white/10'}`}
                    title="Numbered List"
                >
                    <ListOrdered size={16} />
                </button>
            </div>

            <div className="h-4 w-px bg-dark-border mx-1" />

            {/* Tables Area */}
            <div className="relative">
                <button
                    onClick={() => setShowTableMenu(!showTableMenu)}
                    className={`p-1.5 rounded text-slate-200 hover:bg-white/10 transition-colors flex items-center gap-1 ${showTableMenu ? 'bg-white/10' : ''}`}
                    title="Tables"
                >
                    <TableIcon size={16} />
                    <ChevronDown size={10} />
                </button>
                {showTableMenu && (
                    <div className="absolute top-full left-0 mt-1 bg-[#1e293b] border border-dark-border rounded-lg shadow-xl p-1 z-50 flex flex-col w-48 animate-in fade-in zoom-in duration-150">
                        <button onClick={() => { editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(); setShowTableMenu(false); }} className="px-3 py-2 text-xs text-left text-slate-200 hover:bg-white/10 rounded flex items-center gap-2">
                            <PlusSquare size={14} /> Insert Table (3x3)
                        </button>
                        <div className="h-px bg-dark-border my-1" />
                        <button onClick={() => { editor.chain().focus().addColumnBefore().run(); setShowTableMenu(false); }} className="px-3 py-2 text-xs text-left text-slate-200 hover:bg-white/10 rounded flex items-center gap-2">
                            <Plus size={14} className="rotate-90" /> Add Column Before
                        </button>
                        <button onClick={() => { editor.chain().focus().addColumnAfter().run(); setShowTableMenu(false); }} className="px-3 py-2 text-xs text-left text-slate-200 hover:bg-white/10 rounded flex items-center gap-2">
                            <Plus size={14} className="rotate-180" /> Add Column After
                        </button>
                        <button onClick={() => { editor.chain().focus().deleteColumn().run(); setShowTableMenu(false); }} className="px-3 py-2 text-xs text-left text-red-400 hover:bg-red-500/10 rounded flex items-center gap-2">
                            <Minus size={14} className="rotate-90" /> Delete Column
                        </button>
                        <div className="h-px bg-dark-border my-1" />
                        <button onClick={() => { editor.chain().focus().addRowBefore().run(); setShowTableMenu(false); }} className="px-3 py-2 text-xs text-left text-slate-200 hover:bg-white/10 rounded flex items-center gap-2">
                            <Plus size={14} /> Add Row Before
                        </button>
                        <button onClick={() => { editor.chain().focus().addRowAfter().run(); setShowTableMenu(false); }} className="px-3 py-2 text-xs text-left text-slate-200 hover:bg-white/10 rounded flex items-center gap-2">
                            <Plus size={14} /> Add Row After
                        </button>
                        <button onClick={() => { editor.chain().focus().deleteRow().run(); setShowTableMenu(false); }} className="px-3 py-2 text-xs text-left text-red-400 hover:bg-red-500/10 rounded flex items-center gap-2">
                            <Minus size={14} /> Delete Row
                        </button>
                        <div className="h-px bg-dark-border my-1" />
                        <button onClick={() => { editor.chain().focus().deleteTable().run(); setShowTableMenu(false); }} className="px-3 py-2 text-xs text-left text-red-600 font-bold hover:bg-red-600/10 rounded flex items-center gap-2">
                            <Trash2 size={14} /> Delete Entire Table
                        </button>
                        <div className="h-px bg-dark-border my-1" />
                        <button onClick={() => { editor.chain().focus().mergeCells().run(); setShowTableMenu(false); }} className="px-3 py-2 text-xs text-left text-slate-200 hover:bg-white/10 rounded flex items-center gap-2">
                            <Combine size={14} /> Merge Cells
                        </button>
                        <button onClick={() => { editor.chain().focus().splitCell().run(); setShowTableMenu(false); }} className="px-3 py-2 text-xs text-left text-slate-200 hover:bg-white/10 rounded flex items-center gap-2">
                            <Split size={14} /> Split Cell
                        </button>
                        <div className="h-px bg-dark-border my-1" />
                        <div className="px-3 py-1 text-[10px] text-text-secondary uppercase font-bold">Align Table</div>
                        <div className="flex p-1 gap-1">
                            <button onClick={() => { editor.chain().focus().updateAttributes('table', { textAlign: 'left' }).run(); setShowTableMenu(false); }} className="flex-1 p-1.5 hover:bg-white/10 rounded flex justify-center text-slate-200" title="Align Table Left"><AlignLeft size={14} /></button>
                            <button onClick={() => { editor.chain().focus().updateAttributes('table', { textAlign: 'center' }).run(); setShowTableMenu(false); }} className="flex-1 p-1.5 hover:bg-white/10 rounded flex justify-center text-slate-200" title="Align Table Center"><AlignCenter size={14} /></button>
                            <button onClick={() => { editor.chain().focus().updateAttributes('table', { textAlign: 'right' }).run(); setShowTableMenu(false); }} className="flex-1 p-1.5 hover:bg-white/10 rounded flex justify-center text-slate-200" title="Align Table Right"><AlignRight size={14} /></button>
                        </div>
                    </div>
                )}
            </div>

            {/* Media & Others */}
            <div className="flex items-center gap-0.5">
                <button onClick={onImageUpload} className="p-1.5 rounded text-slate-200 hover:bg-white/10 transition-colors" title="Insert Image">
                    <ImageIcon size={16} />
                </button>
                <div className="relative">
                    <button
                        onClick={() => setShowSymbols(!showSymbols)}
                        className={`p-1.5 rounded text-slate-200 hover:bg-white/10 transition-colors flex items-center gap-1 ${showSymbols ? 'bg-white/10' : ''}`}
                        title="Symbols"
                    >
                        <Sigma size={16} />
                        <ChevronDown size={10} />
                    </button>
                    {showSymbols && (
                        <div className="absolute top-full left-0 mt-1 bg-[#1e293b] border border-dark-border rounded-lg shadow-xl p-2 z-50 grid grid-cols-6 gap-1 w-48 animate-in fade-in zoom-in duration-150 max-h-60 overflow-y-auto custom-scrollbar">
                            {SYMBOLS.map(symbol => (
                                <button
                                    key={symbol}
                                    onClick={() => addSymbol(symbol)}
                                    className="w-7 h-7 flex items-center justify-center hover:bg-brand-primary hover:text-white text-slate-200 rounded text-sm transition-all"
                                >
                                    {symbol}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex-1" />

            {/* Clean Page / Clear Formatting */}
            <button
                onClick={() => editor.chain().focus().unsetAllMarks().run()}
                className="p-1.5 hover:bg-red-500/10 rounded text-slate-200 hover:text-red-400 transition-colors"
                title="Clear Formatting"
            >
                <Trash2 size={16} />
            </button>
        </div>
    );
};

export default function RichTextEditor({ value, onChange, placeholder, height = '400px', backgroundColor = 'white' }: RichTextEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            FontSize,
            BubbleMenuExtension,
            FloatingMenuExtension,
            CustomTable.configure({ resizable: true }),
            TableRow,
            TableHeader,
            TableCell,
            CustomImage,
            TextAlign.configure({
                types: ['heading', 'paragraph', 'image'],
                alignments: ['left', 'center', 'right', 'justify'],
                defaultAlignment: 'left',
            }),
            TextStyle,
            Color,
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'text-brand-primary underline cursor-pointer',
                },
            }),
        ],
        content: value,
        immediatelyRender: false,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
        editorProps: {
            attributes: {
                class: 'prose prose-sm md:prose-base focus:outline-none max-w-none min-h-full p-6 text-inherit tiptap-editor',
                style: `white-space: pre-wrap; font-family: inherit;`,
            },
        },
    });

    // Handle initial value update if it comes later
    React.useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value);
        }
    }, [value, editor]);

    const handleImageUpload = useCallback(() => {
        const input = document.createElement('input');
        input.setAttribute('type', 'file');
        input.setAttribute('accept', 'image/*');
        input.click();

        input.onchange = async () => {
            if (input.files && input.files[0] && editor) {
                const file = input.files[0];
                const formData = new FormData();
                formData.append('file', file);

                try {
                    const res = await axios.post(`${API_URL}/api/upload-image`, formData);
                    const url = `${API_URL}${res.data.url}`;
                    editor.chain().focus().setImage({ src: url }).run();
                } catch (err) {
                    console.error("Image upload failed", err);
                    alert("Image upload failed");
                }
            }
        };
    }, [editor]);

    const isLight = ['white', '#f8fafc', '#f1f5f9', '#F9FAFB'].includes(backgroundColor);

    return (
        <div
            className={`rounded-xl overflow-hidden flex flex-col border border-dark-border min-h-[400px] transition-all duration-300 ${isLight ? 'bg-white text-black' : 'bg-dark-surface text-slate-300'}`}
            style={{
                height: height,
                backgroundColor: backgroundColor,
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
            }}
        >
            <MenuBar editor={editor} onImageUpload={handleImageUpload} />

            <div className="flex-1 overflow-y-auto relative custom-scrollbar">
                <EditorContent editor={editor} className="h-full" />

                {editor && (
                    <BubbleMenu editor={editor}>
                        <div className="bg-[#1e293b] border border-dark-border rounded-full shadow-2xl p-1 flex items-center gap-1 overflow-hidden scale-90 md:scale-100">
                            <button
                                onClick={() => editor.chain().focus().toggleBold().run()}
                                className={`p-1.5 rounded-full transition-colors ${editor.isActive('bold') ? 'bg-brand-primary text-white' : 'text-text-secondary hover:bg-dark-border'}`}
                            >
                                <Bold size={14} />
                            </button>
                            <button
                                onClick={() => editor.chain().focus().toggleItalic().run()}
                                className={`p-1.5 rounded-full transition-colors ${editor.isActive('italic') ? 'bg-brand-primary text-white' : 'text-text-secondary hover:bg-dark-border'}`}
                            >
                                <Italic size={14} />
                            </button>
                            <button
                                onClick={() => editor.chain().focus().toggleUnderline().run()}
                                className={`p-1.5 rounded-full transition-colors ${editor.isActive('underline') ? 'bg-brand-primary text-white' : 'text-text-secondary hover:bg-dark-border'}`}
                            >
                                <UnderlineIcon size={14} />
                            </button>
                        </div>
                    </BubbleMenu>
                )}
            </div>

            <style jsx global>{`
                .tiptap-editor {
                    min-height: 200px;
                }
                .tiptap p {
                    margin: 0.5em 0;
                }
                .tiptap ul, .tiptap ol {
                    padding: 0 1rem;
                    margin: 0.5rem 0;
                }
                .tiptap blockquote {
                    border-left: 3px solid #cbd5e1;
                    padding-left: 1rem;
                    margin: 0.5rem 0;
                    font-style: italic;
                }
                .tiptap {
                    overflow-x: auto !important;
                }
                .tiptap table {
                    border-collapse: collapse;
                    table-layout: fixed;
                    width: auto !important;
                    min-width: 1px !important;
                    max-width: none !important;
                    margin: 1rem 0;
                    overflow: hidden;
                }
                .tiptap table[style*="text-align: center"] {
                    margin-left: auto;
                    margin-right: auto;
                }
                .tiptap table[style*="text-align: right"] {
                    margin-left: auto;
                    margin-right: 0;
                }
                .tiptap table colgroup {
                    display: table-column-group;
                }
                .tiptap table col {
                    display: table-column;
                    min-width: 40px;
                }
                .tiptap table td, .tiptap table th {
                    min-width: 40px;
                    border: 1px solid ${isLight ? '#E2E8F0' : '#475569'};
                    padding: 8px 12px;
                    vertical-align: top;
                    box-sizing: border-box;
                    position: relative;
                    word-break: normal !important;
                }
                .tiptap table td > *, .tiptap table th > * {
                    margin-bottom: 0;
                }
                .tiptap table th {
                    font-weight: bold;
                    text-align: left;
                    background-color: ${isLight ? '#F8FAFC' : '#1e293b'};
                }
                .tiptap table .selectedCell:after {
                    z-index: 2;
                    position: absolute;
                    content: "";
                    left: 0; right: 0; top: 0; bottom: 0;
                    background: rgba(47, 111, 219, 0.1);
                    pointer-events: none;
                }
                .tiptap table .column-resize-handle {
                    position: absolute;
                    right: -2px; top: 0; bottom: 0;
                    width: 4px;
                    z-index: 20;
                    background-color: #2F6FDB;
                    pointer-events: none;
                }
                .tiptap img {
                    max-width: 100%;
                    height: auto;
                    display: inline-block;
                    margin: 1rem 0;
                    border-radius: 0.5rem;
                }
                .tiptap img[style*="text-align: center"] {
                    display: block;
                    margin-left: auto;
                    margin-right: auto;
                }
                .tiptap img[style*="text-align: right"] {
                    display: block;
                    margin-left: auto;
                    margin-right: 0;
                }
                .tiptap-editor:focus {
                    outline: none;
                }
                
                /* Typography enhancements */
                .tiptap h1 { font-size: 1.8rem; font-weight: 800; margin-bottom: 1rem; }
                .tiptap h2 { font-size: 1.5rem; font-weight: 700; margin-top: 1.5rem; margin-bottom: 0.75rem; }
                .tiptap h3 { font-size: 1.25rem; font-weight: 600; margin-top: 1rem; }
            `}</style>
        </div>
    );
}

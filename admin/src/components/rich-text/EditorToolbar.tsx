"use client";

import React from "react";
import {
  Bold,
  Italic,
  Underline,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Link as LinkIcon,
  RotateCcw,
  RotateCw,
  RemoveFormatting,
} from "lucide-react";
import { EditorColorPickers } from "./EditorColorPickers";

export interface EditorActiveStates {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  h1: boolean;
  h2: boolean;
  h3: boolean;
  bullet: boolean;
  number: boolean;
  quote: boolean;
  code: boolean;
  link: boolean;
}

interface EditorToolbarProps {
  activeStates: EditorActiveStates;
  execFormat: (e: React.MouseEvent, command: string, arg?: string) => void;
  toggleUnderline: (e: React.MouseEvent) => void;
  toggleHeading: (e: React.MouseEvent, tag: "h1" | "h2" | "h3") => void;
  toggleBlockquote: (e: React.MouseEvent) => void;
  toggleCode: (e: React.MouseEvent) => void;
  toggleLink: (e: React.MouseEvent) => void;
  clearFormatting: (e: React.MouseEvent) => void;
  editorRef: React.RefObject<HTMLDivElement | null>;
  textColorRef: React.RefObject<HTMLDivElement>;
  highlightColorRef: React.RefObject<HTMLDivElement>;
  showTextColorPicker: boolean;
  setShowTextColorPicker: React.Dispatch<React.SetStateAction<boolean>>;
  showHighlightPicker: boolean;
  setShowHighlightPicker: React.Dispatch<React.SetStateAction<boolean>>;
  customTextHex: string;
  setCustomTextHex: React.Dispatch<React.SetStateAction<string>>;
  customHighlightHex: string;
  setCustomHighlightHex: React.Dispatch<React.SetStateAction<string>>;
  isColorPickerOpenRef: React.MutableRefObject<boolean>;
  saveSelection: () => void;
  applyTextColor: (color: string, closeDropdown?: boolean, skipFocus?: boolean) => void;
  applyHighlightColor: (color: string, closeDropdown?: boolean, skipFocus?: boolean) => void;
}

export function EditorToolbar({
  activeStates,
  execFormat,
  toggleUnderline,
  toggleHeading,
  toggleBlockquote,
  toggleCode,
  toggleLink,
  clearFormatting,
  editorRef,
  textColorRef,
  highlightColorRef,
  showTextColorPicker,
  setShowTextColorPicker,
  showHighlightPicker,
  setShowHighlightPicker,
  customTextHex,
  setCustomTextHex,
  customHighlightHex,
  setCustomHighlightHex,
  isColorPickerOpenRef,
  saveSelection,
  applyTextColor,
  applyHighlightColor,
}: EditorToolbarProps) {
  return (
    <>
        {/* Formatting Toolbar */}
        <div className="rich-text-toolbar flex flex-wrap items-center gap-1 p-1.5 bg-slate-100 dark:bg-[#141518] border-b border-slate-200 dark:border-gray-800 select-none rounded-t-[4px]">
          {/* Undo / Redo */}
          <button
            type="button"
            onMouseDown={(e) => execFormat(e, "undo")}
            className="p-1.5 rounded-[4px] text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition"
            title="Undo (Ctrl+Z)"
          >
            <RotateCcw size={13} />
          </button>
          <button
            type="button"
            onMouseDown={(e) => execFormat(e, "redo")}
            className="p-1.5 rounded-[4px] text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition"
            title="Redo (Ctrl+Y)"
          >
            <RotateCw size={13} />
          </button>

          <span className="w-[1px] h-4 bg-slate-300 dark:bg-gray-800 mx-0.5" />

          {/* Bold */}
          <button
            type="button"
            onMouseDown={(e) => execFormat(e, "bold")}
            className={`p-1.5 rounded-[4px] transition ${activeStates.bold
              ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
              : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            title="Bold (Ctrl+B) - Click again to remove"
          >
            <Bold size={13} />
          </button>

          {/* Italic */}
          <button
            type="button"
            onMouseDown={(e) => execFormat(e, "italic")}
            className={`p-1.5 rounded-[4px] transition ${activeStates.italic
              ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
              : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            title="Italic (Ctrl+I) - Click again to remove"
          >
            <Italic size={13} />
          </button>

          {/* Underline */}
          <button
            type="button"
            onMouseDown={toggleUnderline}
            className={`p-1.5 rounded-[4px] transition ${activeStates.underline
              ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
              : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            title="Underline (Ctrl+U) - Click again to remove"
          >
            <Underline size={13} />
          </button>

          <span className="w-[1px] h-4 bg-slate-300 dark:bg-gray-800 mx-0.5" />
      <EditorColorPickers
        editorRef={editorRef}
        textColorRef={textColorRef}
        highlightColorRef={highlightColorRef}
        showTextColorPicker={showTextColorPicker}
        setShowTextColorPicker={setShowTextColorPicker}
        showHighlightPicker={showHighlightPicker}
        setShowHighlightPicker={setShowHighlightPicker}
        customTextHex={customTextHex}
        setCustomTextHex={setCustomTextHex}
        customHighlightHex={customHighlightHex}
        setCustomHighlightHex={setCustomHighlightHex}
        isColorPickerOpenRef={isColorPickerOpenRef}
        saveSelection={saveSelection}
        applyTextColor={applyTextColor}
        applyHighlightColor={applyHighlightColor}
      />
          <span className="w-[1px] h-4 bg-slate-300 dark:bg-gray-800 mx-0.5" />

          {/* Heading 1 */}
          <button
            type="button"
            onMouseDown={(e) => toggleHeading(e, "h1")}
            className={`p-1.5 rounded-[4px] transition ${activeStates.h1
              ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
              : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            title="Heading 1 - Click again to revert"
          >
            <Heading1 size={13} />
          </button>

          {/* Heading 2 */}
          <button
            type="button"
            onMouseDown={(e) => toggleHeading(e, "h2")}
            className={`p-1.5 rounded-[4px] transition ${activeStates.h2
              ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
              : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            title="Heading 2 - Click again to revert"
          >
            <Heading2 size={13} />
          </button>

          {/* Heading 3 */}
          <button
            type="button"
            onMouseDown={(e) => toggleHeading(e, "h3")}
            className={`p-1.5 rounded-[4px] transition ${activeStates.h3
              ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
              : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            title="Heading 3 - Click again to revert"
          >
            <Heading3 size={13} />
          </button>

          <span className="w-[1px] h-4 bg-slate-300 dark:bg-gray-800 mx-0.5" />

          {/* Bullet List */}
          <button
            type="button"
            onMouseDown={(e) => execFormat(e, "insertUnorderedList")}
            className={`p-1.5 rounded-[4px] transition ${activeStates.bullet
              ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
              : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            title="Bullet List - Click again to remove"
          >
            <List size={13} />
          </button>

          {/* Numbered List */}
          <button
            type="button"
            onMouseDown={(e) => execFormat(e, "insertOrderedList")}
            className={`p-1.5 rounded-[4px] transition ${activeStates.number
              ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
              : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            title="Numbered List - Click again to remove"
          >
            <ListOrdered size={13} />
          </button>

          {/* Quote */}
          <button
            type="button"
            onMouseDown={toggleBlockquote}
            className={`p-1.5 rounded-[4px] transition ${activeStates.quote
              ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
              : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            title="Blockquote - Click again to revert"
          >
            <Quote size={13} />
          </button>

          {/* Inline Code */}
          <button
            type="button"
            onMouseDown={toggleCode}
            className={`p-1.5 rounded-[4px] transition ${activeStates.code
              ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
              : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            title="Inline Code - Click again to remove"
          >
            <Code size={13} />
          </button>

          {/* Link */}
          <button
            type="button"
            onMouseDown={toggleLink}
            className={`p-1.5 rounded-[4px] transition ${activeStates.link
              ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
              : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            title={activeStates.link ? "Remove Link" : "Insert Link"}
          >
            <LinkIcon size={13} />
          </button>

          <span className="w-[1px] h-4 bg-slate-300 dark:bg-gray-800 mx-0.5" />

          {/* Clear Formatting */}
          <button
            type="button"
            onMouseDown={clearFormatting}
            className="p-1.5 rounded-[4px] text-slate-700 dark:text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
            title="Remove All Formatting"
          >
            <RemoveFormatting size={13} />
          </button>
        </div>
    </>
  );
}

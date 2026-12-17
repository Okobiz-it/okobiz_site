"use client";

import React from "react";
import { ChevronDown, Palette, Highlighter, X } from "lucide-react";
import { TEXT_COLORS, HIGHLIGHT_COLORS } from "./richTextEditorHelpers";

interface EditorColorPickersProps {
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

export function EditorColorPickers({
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
}: EditorColorPickersProps) {
  return (
    <>
          {/* Text Color Picker */}
          <div className="relative" ref={textColorRef}>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                saveSelection();
                setShowTextColorPicker(prev => !prev);
                setShowHighlightPicker(false);
              }}
              className={`flex items-center gap-1 px-1.5 py-1 rounded-[4px] transition ${showTextColorPicker
                ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
                : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
                }`}
              title="Change Text Color"
            >
              <div className="flex flex-col items-center">
                <span className="font-bold text-xs leading-none">A</span>
                <span className="w-3.5 h-[2px] mt-0.5 rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-blue-500" />
              </div>
              <ChevronDown size={10} className="text-slate-500 dark:text-gray-400" />
            </button>

            {showTextColorPicker && (
              <div
                onMouseDown={(e) => {
                  if ((e.target as HTMLElement).tagName !== "INPUT") {
                    e.preventDefault();
                  }
                }}
                className="absolute top-full left-0 mt-1 z-50 p-3 bg-white dark:bg-[#141518] border border-slate-300 dark:border-gray-700 rounded-[4px] shadow-2xl w-64 space-y-2.5 select-none"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-gray-400 font-semibold border-b border-slate-200 dark:border-gray-800 pb-1.5">
                  <span className="flex items-center gap-1.5 text-slate-900 dark:text-white font-bold">
                    <Palette size={12} className="text-[#0167D6]" />
                    <span>Text Color</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applyTextColor("#0F172A", false);
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        applyTextColor("#0F172A", false);
                      }}
                      className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setShowTextColorPicker(false);
                        editorRef.current?.focus();
                      }}
                      className="text-slate-400 hover:text-slate-700 dark:text-gray-400 dark:hover:text-white p-0.5 rounded-[4px]"
                      title="Close"
                    >
                      <X size={12} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {TEXT_COLORS.map(c => (
                    <button
                      key={c.value}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applyTextColor(c.value, false);
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        applyTextColor(c.value, false);
                      }}
                      className="w-8 h-7 rounded-[4px] border border-slate-300 dark:border-gray-700/80 hover:scale-110 hover:border-blue-500 transition flex items-center justify-center relative group"
                      style={{ backgroundColor: c.value }}
                      title={c.label}
                    />
                  ))}
                </div>

                {/* Custom Color Selector & Hex Input */}
                <div className="pt-2 border-t border-slate-200 dark:border-gray-800 space-y-1.5">
                  <div className="text-[10px] uppercase font-bold text-slate-600 dark:text-gray-400 flex items-center justify-between">
                    <span>Custom Text Color</span>
                    <span className="font-mono text-slate-500 text-[10px]">{customTextHex}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <label
                      className="relative w-8 h-8 rounded-[4px] border border-slate-300 dark:border-gray-700 overflow-hidden shrink-0 cursor-pointer shadow-inner block"
                      style={{ backgroundColor: customTextHex }}
                      title="Click to open color picker"
                    >
                      <input
                        type="color"
                        value={customTextHex.startsWith("#") ? customTextHex : "#38bdf8"}
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          saveSelection();
                          isColorPickerOpenRef.current = true;
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          saveSelection();
                          isColorPickerOpenRef.current = true;
                        }}
                        onInput={(e) => {
                          isColorPickerOpenRef.current = true;
                          const hex = (e.target as HTMLInputElement).value;
                          setCustomTextHex(hex);
                          applyTextColor(hex, false, true);
                        }}
                        onChange={(e) => {
                          const hex = (e.target as HTMLInputElement).value;
                          setCustomTextHex(hex);
                          applyTextColor(hex, false, true);
                          setTimeout(() => {
                            isColorPickerOpenRef.current = false;
                          }, 1000);
                        }}
                        onBlur={() => {
                          setTimeout(() => {
                            isColorPickerOpenRef.current = false;
                          }, 1000);
                        }}
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                      />
                    </label>
                    <input
                      type="text"
                      value={customTextHex}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        saveSelection();
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomTextHex(val);
                        if (/^#[0-9A-Fa-f]{6}$/.test(val) || /^#[0-9A-Fa-f]{3}$/.test(val)) {
                          applyTextColor(val, false);
                        }
                      }}
                      placeholder="#38BDF8"
                      className="w-full px-2 py-1 bg-white dark:bg-[#181A1D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs font-mono text-slate-900 dark:text-white uppercase focus:outline-none focus:border-[#0167D6]"
                    />
                  </div>
                </div>

                {/* Done Button */}
                <div className="pt-1 border-t border-slate-200 dark:border-gray-800/80">
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      applyTextColor(customTextHex, true);
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      applyTextColor(customTextHex, true);
                    }}
                    className="w-full py-1.5 bg-[#0167D6] hover:bg-blue-600 text-white text-white-always rounded-[4px] text-xs font-bold transition shadow-xs"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Highlight Color Picker */}
          <div className="relative" ref={highlightColorRef}>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                saveSelection();
                setShowHighlightPicker(prev => !prev);
                setShowTextColorPicker(false);
              }}
              className={`flex items-center gap-1 px-1.5 py-1 rounded-[4px] transition ${showHighlightPicker
                ? "editor-btn-active bg-[#0167D6] text-white text-white-always shadow-xs"
                : "text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10"
                }`}
              title="Text Highlight Marker"
            >
              <Highlighter size={13} />
              <ChevronDown size={10} className="text-slate-500 dark:text-gray-400" />
            </button>

            {showHighlightPicker && (
              <div
                onMouseDown={(e) => {
                  if ((e.target as HTMLElement).tagName !== "INPUT") {
                    e.preventDefault();
                  }
                }}
                className="absolute top-full left-0 mt-1 z-50 p-3 bg-white dark:bg-[#141518] border border-slate-300 dark:border-gray-700 rounded-[4px] shadow-2xl w-64 space-y-2.5 select-none"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-gray-400 font-semibold border-b border-slate-200 dark:border-gray-800 pb-1.5">
                  <span className="flex items-center gap-1.5 text-slate-900 dark:text-white font-bold">
                    <Highlighter size={12} className="text-amber-500" />
                    <span>Highlight Color</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applyHighlightColor("transparent", false);
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        applyHighlightColor("transparent", false);
                      }}
                      className="text-[10px] text-red-500 hover:underline font-semibold"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setShowHighlightPicker(false);
                        editorRef.current?.focus();
                      }}
                      className="text-slate-400 hover:text-slate-700 dark:text-gray-400 dark:hover:text-white p-0.5 rounded-[4px]"
                      title="Close"
                    >
                      <X size={12} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {HIGHLIGHT_COLORS.map(c => (
                    <button
                      key={c.value}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applyHighlightColor(c.value, false);
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        applyHighlightColor(c.value, false);
                      }}
                      className="w-12 h-7 rounded-[4px] border border-slate-300 dark:border-gray-700/80 hover:scale-105 hover:border-blue-500 transition flex items-center justify-center text-[10px] font-bold"
                      style={{ backgroundColor: c.preview, color: c.text }}
                      title={c.label}
                    >
                      ab
                    </button>
                  ))}
                </div>

                {/* Custom Highlight Selector & Hex Input */}
                <div className="pt-2 border-t border-slate-200 dark:border-gray-800 space-y-1.5">
                  <div className="text-[10px] uppercase font-bold text-slate-600 dark:text-gray-400 flex items-center justify-between">
                    <span>Custom Highlight</span>
                    <span className="font-mono text-slate-500 text-[10px]">{customHighlightHex}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <label
                      className="relative w-8 h-8 rounded-[4px] border border-slate-300 dark:border-gray-700 overflow-hidden shrink-0 cursor-pointer shadow-inner block"
                      style={{ backgroundColor: customHighlightHex }}
                      title="Click to open color picker"
                    >
                      <input
                        type="color"
                        value={customHighlightHex.startsWith("#") ? customHighlightHex : "#facc15"}
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          saveSelection();
                          isColorPickerOpenRef.current = true;
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          saveSelection();
                          isColorPickerOpenRef.current = true;
                        }}
                        onInput={(e) => {
                          isColorPickerOpenRef.current = true;
                          const hex = (e.target as HTMLInputElement).value;
                          setCustomHighlightHex(hex);
                          applyHighlightColor(hex, false, true);
                        }}
                        onChange={(e) => {
                          const hex = (e.target as HTMLInputElement).value;
                          setCustomHighlightHex(hex);
                          applyHighlightColor(hex, false, true);
                          setTimeout(() => {
                            isColorPickerOpenRef.current = false;
                          }, 1000);
                        }}
                        onBlur={() => {
                          setTimeout(() => {
                            isColorPickerOpenRef.current = false;
                          }, 1000);
                        }}
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                      />
                    </label>
                    <input
                      type="text"
                      value={customHighlightHex}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        saveSelection();
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomHighlightHex(val);
                        if (/^#[0-9A-Fa-f]{6}$/.test(val) || /^#[0-9A-Fa-f]{3}$/.test(val)) {
                          applyHighlightColor(val, false);
                        }
                      }}
                      placeholder="#FACC15"
                      className="w-full px-2 py-1 bg-white dark:bg-[#181A1D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs font-mono text-slate-900 dark:text-white uppercase focus:outline-none focus:border-[#0167D6]"
                    />
                  </div>
                </div>

                {/* Done Button */}
                <div className="pt-1 border-t border-slate-200 dark:border-gray-800/80">
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      applyHighlightColor(customHighlightHex, true);
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      applyHighlightColor(customHighlightHex, true);
                    }}
                    className="w-full py-1.5 bg-[#0167D6] hover:bg-blue-600 text-white text-white-always rounded-[4px] text-xs font-bold transition shadow-xs"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
    </>
  );
}

"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { convertMarkdownToHtml, cleanPastedHtml } from "./rich-text/richTextEditorHelpers";
import { useRichTextColors } from "./rich-text/useRichTextColors";
import { EditorToolbar } from "./rich-text/EditorToolbar";
import { EditorFooterBar } from "./rich-text/EditorFooterBar";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  minHeight?: string;
  onSaveText?: () => void;
  isSavingText?: boolean;
  isSaveDisabled?: boolean;
  saveButtonText?: string;
  saveButtonTitle?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Start typing... Use the toolbar above for headings, lists, and styling.",
  label,
  minHeight = "min-h-[440px]",
  onSaveText,
  isSavingText = false,
  isSaveDisabled = false,
  saveButtonText = "Save Text",
  saveButtonTitle = "Save text",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const isInternalChangeRef = useRef(false);
  const lastEmittedValueRef = useRef<string | null>(null);
  const savedRangeRef = useRef<Range | null>(null);

  // Dynamic user height resizing
  const [customHeight, setCustomHeight] = useState<number | null>(null);
  const isDraggingResizeRef = useRef(false);
  const startYRef = useRef(0);
  const startHeightRef = useRef(0);

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingResizeRef.current = true;
    startYRef.current = e.clientY;
    const currentH = editorRef.current ? editorRef.current.offsetHeight : 440;
    startHeightRef.current = currentH;
    document.body.style.cursor = "row-resize";
    document.body.style.userSelect = "none";

    const handleMouseMove = (ev: MouseEvent) => {
      if (!isDraggingResizeRef.current) return;
      const delta = ev.clientY - startYRef.current;
      const newHeight = Math.max(180, Math.min(1600, startHeightRef.current + delta));
      setCustomHeight(newHeight);
    };

    const handleMouseUp = () => {
      isDraggingResizeRef.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };
  // Active state indicator for toolbar buttons (like MS Word ribbon)
  const [activeStates, setActiveStates] = useState({
    bold: false,
    italic: false,
    underline: false,
    h1: false,
    h2: false,
    h3: false,
    bullet: false,
    number: false,
    quote: false,
    code: false,
    link: false
  });
  const triggerChangeRef = useRef<() => void>(() => {});
  const {
    isColorPickerOpenRef,
    showTextColorPicker,
    setShowTextColorPicker,
    showHighlightPicker,
    setShowHighlightPicker,
    customTextHex,
    setCustomTextHex,
    customHighlightHex,
    setCustomHighlightHex,
    textColorRef,
    highlightColorRef,
    saveSelection,
    restoreSelection,
    applyTextColor,
    applyHighlightColor,
  } = useRichTextColors({
    editorRef,
    savedRangeRef,
    triggerChange: () => triggerChangeRef.current(),
  });

  const checkInsideTag = (tagName: string): boolean => {
    if (typeof window === "undefined") return false;
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return false;
    let node: Node | null = selection.anchorNode;
    const target = tagName.toLowerCase();
    while (node && node !== editorRef.current) {
      if (node.nodeType === Node.ELEMENT_NODE && (node as HTMLElement).tagName.toLowerCase() === target) {
        return true;
      }
      node = node.parentNode;
    }
    return false;
  };

  const updateActiveStates = useCallback(() => {
    if (typeof document === "undefined") return;
    try {
      saveSelection();
      setActiveStates({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        h1: checkInsideTag("h1"),
        h2: checkInsideTag("h2"),
        h3: checkInsideTag("h3"),
        bullet: document.queryCommandState("insertUnorderedList"),
        number: document.queryCommandState("insertOrderedList"),
        quote: checkInsideTag("blockquote"),
        code: checkInsideTag("code"),
        link: checkInsideTag("a")
      });
    } catch (e) { }
  }, []);

  // Sync value from props into editor only when external change occurs
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    if (isInternalChangeRef.current) {
      isInternalChangeRef.current = false;
      return;
    }

    const htmlContent = convertMarkdownToHtml(value || "");

    // If DOM already matches the HTML content and was already populated, do nothing
    if (editor.innerHTML === htmlContent && lastEmittedValueRef.current !== null) {
      return;
    }

    // Populate editor whenever DOM doesn't match htmlContent or on initial mount
    if (editor.innerHTML !== htmlContent || !editor.innerHTML || lastEmittedValueRef.current === null) {
      editor.innerHTML = htmlContent;
      lastEmittedValueRef.current = value || "";
    }
  }, [value]);

  // Listen to selection changes to update toolbar active states in real time
  useEffect(() => {
    const handleSelectionChange = () => {
      if (document.activeElement === editorRef.current || editorRef.current?.contains(document.activeElement)) {
        updateActiveStates();
      }
    };
    document.addEventListener("selectionchange", handleSelectionChange);
    return () => {
      document.removeEventListener("selectionchange", handleSelectionChange);
    };
  }, [updateActiveStates]);

  const triggerChange = () => {
    if (!editorRef.current) return;
    const currentHtml = editorRef.current.innerHTML;
    lastEmittedValueRef.current = currentHtml;
    isInternalChangeRef.current = true;
    onChange(currentHtml);
    updateActiveStates();
  };
  triggerChangeRef.current = triggerChange;

  const handleInput = () => {
    saveSelection();
    triggerChange();
  };

  // Execute standard formatting commands (toggles on/off)
  const execFormat = (e: React.MouseEvent, command: string, arg: string | undefined = undefined) => {
    e.preventDefault();
    restoreSelection();
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    saveSelection();
    triggerChange();
  };

  // Toggle Underline specifically
  const toggleUnderline = (e: React.MouseEvent) => {
    e.preventDefault();
    restoreSelection();
    editorRef.current?.focus();
    document.execCommand("underline", false);
    saveSelection();
    triggerChange();
  };

  // Toggle Headings (H1 / H2 / H3)
  const toggleHeading = (e: React.MouseEvent, tag: "h1" | "h2" | "h3") => {
    e.preventDefault();
    restoreSelection();
    editorRef.current?.focus();
    const isCurrent = checkInsideTag(tag);
    if (isCurrent) {
      document.execCommand("formatBlock", false, "<p>");
    } else {
      document.execCommand("formatBlock", false, `<${tag}>`);
    }
    saveSelection();
    triggerChange();
  };

  // Toggle Blockquote
  const toggleBlockquote = (e: React.MouseEvent) => {
    e.preventDefault();
    restoreSelection();
    editorRef.current?.focus();
    const isQuote = checkInsideTag("blockquote");
    if (isQuote) {
      document.execCommand("formatBlock", false, "<p>");
    } else {
      document.execCommand("formatBlock", false, "<blockquote>");
    }
    saveSelection();
    triggerChange();
  };

  // Toggle Inline Code
  const toggleCode = (e: React.MouseEvent) => {
    e.preventDefault();
    restoreSelection();
    editorRef.current?.focus();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    let node: Node | null = selection.anchorNode;
    let codeElement: HTMLElement | null = null;
    while (node && node !== editorRef.current) {
      if (node.nodeType === Node.ELEMENT_NODE && (node as HTMLElement).tagName.toLowerCase() === "code") {
        codeElement = node as HTMLElement;
        break;
      }
      node = node.parentNode;
    }

    if (codeElement) {
      // Remove code styling (unwrap)
      const parent = codeElement.parentNode;
      while (codeElement.firstChild) {
        parent?.insertBefore(codeElement.firstChild, codeElement);
      }
      parent?.removeChild(codeElement);
    } else {
      // Apply code styling
      const range = selection.getRangeAt(0);
      const selectedContent = range.extractContents();
      const codeNode = document.createElement("code");
      if (selectedContent.textContent) {
        codeNode.appendChild(selectedContent);
      } else {
        codeNode.textContent = "code";
      }
      range.insertNode(codeNode);
      // Select the code content
      selection.removeAllRanges();
      const newRange = document.createRange();
      newRange.selectNodeContents(codeNode);
      selection.addRange(newRange);
    }
    triggerChange();
  };

  // Toggle Link
  const toggleLink = (e: React.MouseEvent) => {
    e.preventDefault();
    editorRef.current?.focus();
    const isLink = checkInsideTag("a");
    if (isLink) {
      document.execCommand("unlink", false);
      triggerChange();
    } else {
      const url = window.prompt("Enter link URL (e.g. https://example.com):", "https://");
      if (url && url.trim() && url !== "https://") {
        document.execCommand("createLink", false, url.trim());
        // Ensure links open safely in a new tab
        const selection = window.getSelection();
        if (selection && selection.anchorNode) {
          let node: Node | null = selection.anchorNode;
          while (node && node !== editorRef.current) {
            if (node.nodeType === Node.ELEMENT_NODE && (node as HTMLElement).tagName.toLowerCase() === "a") {
              (node as HTMLElement).setAttribute("target", "_blank");
              (node as HTMLElement).setAttribute("rel", "noopener noreferrer");
              break;
            }
            node = node.parentNode;
          }
        }
        triggerChange();
      }
    }
  };

  // Remove Formatting
  const clearFormatting = (e: React.MouseEvent) => {
    e.preventDefault();
    restoreSelection();
    editorRef.current?.focus();
    document.execCommand("removeFormat", false);
    document.execCommand("formatBlock", false, "<p>");
    saveSelection();
    triggerChange();
  };

  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-slate-800 dark:text-gray-300">{label}</label>
        </div>
      )}

      <div className="border border-slate-300 dark:border-gray-800 rounded-[4px] bg-white dark:bg-[#181A1F] relative focus-within:border-[#0167D6] dark:focus-within:border-[#3368B2] transition shadow-xs">
        <EditorToolbar
          activeStates={activeStates}
          execFormat={execFormat}
          toggleUnderline={toggleUnderline}
          toggleHeading={toggleHeading}
          toggleBlockquote={toggleBlockquote}
          toggleCode={toggleCode}
          toggleLink={toggleLink}
          clearFormatting={clearFormatting}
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
          editorRef={editorRef}
          applyTextColor={applyTextColor}
          applyHighlightColor={applyHighlightColor}
        />

        {/* Real-time WYSIWYG Document Canvas (Single editing surface, exactly like MS Word) */}
        <div
          ref={editorRef}
          contentEditable={true}
          onInput={handleInput}
          onKeyUp={() => {
            updateActiveStates();
            saveSelection();
          }}
          onMouseUp={() => {
            updateActiveStates();
            saveSelection();
          }}
          onKeyDown={(e) => {
            // Tab key: insert tab indent (&emsp;&emsp;) instead of moving focus
            if (e.key === "Tab") {
              e.preventDefault();
              document.execCommand("insertHTML", false, "&emsp;&emsp;");
              saveSelection();
              triggerChange();
              return;
            }

            // Backspace key: ensure empty blocks and containers are deleted cleanly
            if (e.key === "Backspace") {
              const selection = window.getSelection();
              if (selection && selection.isCollapsed && editorRef.current) {
                let node: Node | null = selection.anchorNode;
                let blockEl: HTMLElement | null = null;
                while (node && node !== editorRef.current) {
                  if (node.nodeType === Node.ELEMENT_NODE && /^(P|DIV|H[1-6]|LI|BLOCKQUOTE)$/i.test((node as HTMLElement).tagName)) {
                    blockEl = node as HTMLElement;
                    break;
                  }
                  node = node.parentNode;
                }
                if (blockEl && blockEl !== editorRef.current) {
                  const rawText = (blockEl.textContent || "").replace(/[\s\u00a0]/g, "");
                  const rawHtml = blockEl.innerHTML.trim().toLowerCase();
                  if (!rawText && (rawHtml === "<br>" || rawHtml === "<br/>" || rawHtml === "&nbsp;" || rawHtml === "")) {
                    const prevEl = blockEl.previousElementSibling as HTMLElement | null;
                    e.preventDefault();
                    blockEl.remove();
                    if (prevEl) {
                      const range = document.createRange();
                      range.selectNodeContents(prevEl);
                      range.collapse(false);
                      selection.removeAllRanges();
                      selection.addRange(range);
                    }
                    saveSelection();
                    triggerChange();
                    return;
                  }
                }
              }
            }
          }}
          onPaste={(e) => {
            e.preventDefault();
            const html = cleanPastedHtml(
              e.clipboardData.getData("text/html"),
              e.clipboardData.getData("text/plain")
            );
            if (html) {
              document.execCommand("insertHTML", false, html);
            }
            saveSelection();
            triggerChange();
          }}
          data-placeholder={placeholder}
          className={`wysiwyg-editor w-full ${minHeight} p-4 text-xs sm:text-sm text-slate-900 dark:text-gray-200 bg-white dark:bg-[#181A1F] focus:outline-none leading-relaxed overflow-y-auto block`}
          style={{
            minHeight: customHeight ? `${customHeight}px` : undefined,
            height: customHeight ? `${customHeight}px` : undefined,
            resize: "vertical"
          }}
        />

        <EditorFooterBar
          onResizeStart={handleResizeStart}
          onSaveText={onSaveText}
          isSaveDisabled={isSaveDisabled}
          isSavingText={isSavingText}
          saveButtonText={saveButtonText}
          saveButtonTitle={saveButtonTitle}
          customHeight={customHeight}
          onToggleExpand={() => setCustomHeight(prev => (!prev || prev < 560 ? 720 : 380))}
          fallbackHeight={editorRef.current ? editorRef.current.offsetHeight : 440}
        />
      </div>
    </div>
  );
}

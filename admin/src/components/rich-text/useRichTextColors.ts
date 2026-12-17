import { useEffect, useRef, useState } from "react";

interface UseRichTextColorsArgs {
  editorRef: React.RefObject<HTMLDivElement | null>;
  savedRangeRef: React.MutableRefObject<Range | null>;
  triggerChange: () => void;
}

export function useRichTextColors({
  editorRef,
  savedRangeRef,
  triggerChange,
}: UseRichTextColorsArgs) {
  const isColorPickerOpenRef = useRef(false);

  const [showTextColorPicker, setShowTextColorPicker] = useState(false);
  const [showHighlightPicker, setShowHighlightPicker] = useState(false);
  const [customTextHex, setCustomTextHex] = useState("#38BDF8");
  const [customHighlightHex, setCustomHighlightHex] = useState("#facc15");

  const customTextHexRef = useRef(customTextHex);
  customTextHexRef.current = customTextHex;

  const customHighlightHexRef = useRef(customHighlightHex);
  customHighlightHexRef.current = customHighlightHex;

  const showTextColorPickerRef = useRef(showTextColorPicker);
  showTextColorPickerRef.current = showTextColorPicker;

  const showHighlightPickerRef = useRef(showHighlightPicker);
  showHighlightPickerRef.current = showHighlightPicker;

  const textColorRef = useRef<HTMLDivElement>(null);
  const highlightColorRef = useRef<HTMLDivElement>(null);

  const saveSelection = () => {
    if (typeof window === "undefined") return;
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && editorRef.current) {
      const node = selection.anchorNode;
      if (node && (editorRef.current === node || editorRef.current.contains(node))) {
        savedRangeRef.current = selection.getRangeAt(0).cloneRange();
      }
    }
  };

  const restoreSelection = () => {
    if (typeof window === "undefined" || !savedRangeRef.current) return;
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
      selection.addRange(savedRangeRef.current);
    }
  };

  const applyTextColor = (color: string, closeDropdown: boolean = false, skipFocus: boolean = false) => {
    if (!editorRef.current) return;

    let targetRange = savedRangeRef.current ? savedRangeRef.current.cloneRange() : null;

    if (!skipFocus) {
      editorRef.current.focus();
    }

    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
      if (targetRange) {
        // If selection was collapsed at a word, expand to the whole word so color is immediately visible!
        if (targetRange.collapsed && targetRange.startContainer.nodeType === Node.TEXT_NODE) {
          const textNode = targetRange.startContainer as Text;
          const text = textNode.textContent || "";
          let start = targetRange.startOffset;
          let end = targetRange.startOffset;
          while (start > 0 && /\S/.test(text[start - 1])) start--;
          while (end < text.length && /\S/.test(text[end])) end++;
          if (end > start) {
            const wordRange = document.createRange();
            wordRange.setStart(textNode, start);
            wordRange.setEnd(textNode, end);
            targetRange = wordRange;
          }
        }
        selection.addRange(targetRange);
      }
    }

    try {
      document.execCommand("styleWithCSS", false, "true");
    } catch (e) { }

    document.execCommand("foreColor", false, color);

    if (selection && selection.rangeCount > 0) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange();
    }

    if (color.startsWith("#")) {
      setCustomTextHex(color);
    }
    triggerChange();
    if (closeDropdown) {
      setShowTextColorPicker(false);
    }
  };

  const applyHighlightColor = (color: string, closeDropdown: boolean = false, skipFocus: boolean = false) => {
    if (!editorRef.current) return;

    let targetRange = savedRangeRef.current ? savedRangeRef.current.cloneRange() : null;

    if (!skipFocus) {
      editorRef.current.focus();
    }

    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
      if (targetRange) {
        // If selection was collapsed at a word, expand to the whole word so highlight is immediately visible!
        if (targetRange.collapsed && targetRange.startContainer.nodeType === Node.TEXT_NODE) {
          const textNode = targetRange.startContainer as Text;
          const text = textNode.textContent || "";
          let start = targetRange.startOffset;
          let end = targetRange.startOffset;
          while (start > 0 && /\S/.test(text[start - 1])) start--;
          while (end < text.length && /\S/.test(text[end])) end++;
          if (end > start) {
            const wordRange = document.createRange();
            wordRange.setStart(textNode, start);
            wordRange.setEnd(textNode, end);
            targetRange = wordRange;
          }
        }
        selection.addRange(targetRange);
      }
    }

    try {
      document.execCommand("styleWithCSS", false, "true");
    } catch (e) { }

    if (!color || color === "transparent") {
      const ok = document.execCommand("hiliteColor", false, "transparent");
      if (!ok) document.execCommand("backColor", false, "transparent");
    } else {
      const ok = document.execCommand("hiliteColor", false, color);
      if (!ok) document.execCommand("backColor", false, color);
    }

    if (selection && selection.rangeCount > 0) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange();
    }

    if (color.startsWith("#")) {
      setCustomHighlightHex(color);
    }
    triggerChange();
    if (closeDropdown) {
      setShowHighlightPicker(false);
    }
  };

  // Close color popovers when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (isColorPickerOpenRef.current) return;
      const target = e.target as Node;

      // If clicked inside the text color popover or highlight color popover, don't close
      if (textColorRef.current?.contains(target) || highlightColorRef.current?.contains(target)) {
        return;
      }

      if (showTextColorPickerRef.current) {
        setShowTextColorPicker(false);
      }

      if (showHighlightPickerRef.current) {
        setShowHighlightPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


  return {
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
  };
}

"use client";

import React, { useEffect, useRef, useCallback } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SoftwareRow } from "./quotation-defaults";

interface SyncedSoftwareRowProps {
  row: SoftwareRow;
  index: number;
  onUpdate: (index: number, field: keyof SoftwareRow, value: any) => void;
  onRemove: (index: number) => void;
}

export function SyncedSoftwareRow({
  row,
  index,
  onUpdate,
  onRemove,
}: SyncedSoftwareRowProps) {
  const scopeRef = useRef<HTMLTextAreaElement>(null);
  const partRef = useRef<HTMLTextAreaElement>(null);
  const isSyncingRef = useRef(false);
  const manualHeightRef = useRef<number>(38);

  const syncHeights = useCallback(() => {
    const scopeEl = scopeRef.current;
    const partEl = partRef.current;
    if (!scopeEl || !partEl) return;

    scopeEl.style.height = "auto";
    partEl.style.height = "auto";

    const targetHeight = Math.max(
      scopeEl.scrollHeight,
      partEl.scrollHeight,
      manualHeightRef.current,
      38
    );

    scopeEl.style.height = `${targetHeight}px`;
    partEl.style.height = `${targetHeight}px`;
  }, []);

  useEffect(() => {
    syncHeights();
  }, [row.scope, row.particulars, syncHeights]);

  useEffect(() => {
    const scopeEl = scopeRef.current;
    const partEl = partRef.current;
    if (!scopeEl || !partEl) return;
    if (typeof ResizeObserver === "undefined") return;

    const ro = new ResizeObserver((entries) => {
      if (isSyncingRef.current) return;
      for (const entry of entries) {
        const target = entry.target as HTMLTextAreaElement;
        const newHeight = target.offsetHeight;
        if (newHeight <= 0) continue;

        manualHeightRef.current = Math.max(manualHeightRef.current, newHeight);

        if (target === scopeEl && Math.abs(partEl.offsetHeight - newHeight) > 1) {
          isSyncingRef.current = true;
          partEl.style.height = `${newHeight}px`;
          requestAnimationFrame(() => {
            isSyncingRef.current = false;
          });
        } else if (target === partEl && Math.abs(scopeEl.offsetHeight - newHeight) > 1) {
          isSyncingRef.current = true;
          scopeEl.style.height = `${newHeight}px`;
          requestAnimationFrame(() => {
            isSyncingRef.current = false;
          });
        }
      }
    });

    ro.observe(scopeEl);
    ro.observe(partEl);

    return () => {
      ro.disconnect();
    };
  }, []);

  return (
    <tr className="hover:bg-slate-50/50 dark:hover:bg-gray-800/20 align-top">
      <td className="py-2 px-3 text-center border-r border-slate-200 dark:border-gray-800 align-top">
        <Input
          value={row.sl}
          onChange={(e) => onUpdate(index, "sl", e.target.value)}
          className="h-9 text-center text-xs font-bold"
        />
      </td>
      <td className="py-2 px-3 border-r border-slate-200 dark:border-gray-800 align-top">
        <Textarea
          ref={scopeRef}
          value={row.scope}
          autoResize={false}
          onChange={(e) => onUpdate(index, "scope", e.target.value)}
          onInput={syncHeights}
          placeholder="e.g. Inventory Management System"
          className="min-h-[38px] text-xs py-2 px-3 resize-y font-semibold leading-snug rounded-[4px] overflow-hidden"
          rows={1}
        />
      </td>
      <td className="py-2 px-3 border-r border-slate-200 dark:border-gray-800 align-top">
        <Textarea
          ref={partRef}
          value={row.particulars}
          autoResize={false}
          onChange={(e) => onUpdate(index, "particulars", e.target.value)}
          onInput={syncHeights}
          placeholder="e.g. Real-time stock alerts, barcode generation, multi-warehouse transfer"
          className="min-h-[38px] text-xs py-2 px-3 resize-y leading-snug rounded-[4px] overflow-hidden"
          rows={1}
        />
      </td>
      <td className="py-2 px-3 text-center align-top pt-2.5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(index)}
          className="h-8 w-8 text-slate-400 hover:text-red-500 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </td>
    </tr>
  );
}

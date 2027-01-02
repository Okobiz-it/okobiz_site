"use client";

import React from "react";
import Link from "next/link";
import type { MenuItem, SubMenuItem } from "./sidebar-menu";

interface SidebarCollapsedFlyoutProps {
  item: MenuItem;
  isRouteActive: (href: string) => boolean;
  hasActiveSubItem: (item: { subItems?: SubMenuItem[] }) => boolean;
  onClose?: () => void;
}

export default function SidebarCollapsedFlyout({
  item,
  isRouteActive,
  hasActiveSubItem,
  onClose,
}: SidebarCollapsedFlyoutProps) {
  const Icon = item.icon;
  const subItems = item.subItems || [];

  const renderNodes = (nodes: SubMenuItem[], parentKey: string, depth: number) =>
    nodes.map((node) => {
      const NodeIcon = node.icon || Icon;
      const nodeKey = `${parentKey}::${node.name}`;
      const hasNested = Boolean(node.subItems && node.subItems.length > 0);
      const isActive = isRouteActive(node.href) || (hasNested && hasActiveSubItem(node));

      if (hasNested && node.subItems) {
        return (
          <div
            key={nodeKey}
            className={`${depth === 0 ? "pt-1.5 mt-1.5 border-t border-slate-100 dark:border-gray-800/80 first:border-t-0 first:mt-0 first:pt-0" : "pt-1"} space-y-0.5`}
          >
            <div
              className={`flex items-center gap-2 px-2.5 py-1 uppercase tracking-wider ${
                depth === 0
                  ? "text-[11px] font-bold text-slate-600 dark:text-gray-300"
                  : "text-[10px] font-semibold text-slate-400 dark:text-gray-500 pl-4"
              }`}
            >
              <NodeIcon
                size={depth === 0 ? 14 : 12}
                className={`shrink-0 ${isActive ? "text-[#0167D6] dark:text-blue-400" : ""}`}
              />
              <span className="truncate">{node.name}</span>
            </div>
            <div className={depth === 0 ? "pl-1.5 space-y-0.5" : "pl-3 space-y-0.5"}>
              {renderNodes(node.subItems, nodeKey, depth + 1)}
            </div>
          </div>
        );
      }

      const isLeafActive = isRouteActive(node.href);
      return (
        <Link
          key={node.href}
          href={node.href}
          onClick={onClose}
          className={`flex items-center gap-2.5 rounded-[4px] font-medium py-1.5 transition duration-150 ${
            depth > 1 ? "text-[12.5px] px-3 pl-5" : "text-[13px] px-2.5"
          } ${
            isLeafActive
              ? "bg-[#0167D6] text-white text-white-always font-semibold shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800/40"
          }`}
        >
          <NodeIcon
            size={depth > 1 ? 14 : 15}
            className={`shrink-0 ${
              isLeafActive ? "text-white text-white-always" : "text-slate-400 dark:text-gray-400"
            }`}
          />
          <span className="truncate">{node.name}</span>
        </Link>
      );
    });

  return (
    <div className="absolute left-full top-0 pl-2.5 -mt-1 z-50 pointer-events-none group-hover:pointer-events-auto opacity-0 invisible -translate-x-2 group-hover:opacity-100 group-hover:visible group-hover:translate-x-0 transition-all duration-150 ease-out">
      <div className="w-64 max-h-[calc(100vh-100px)] overflow-y-auto bg-white dark:bg-[#141518] border border-slate-200 dark:border-gray-800 rounded-lg shadow-xl p-1.5 space-y-0.5">
        <div className="px-2.5 py-1.5 text-[11px] font-bold text-slate-400 dark:text-gray-400 uppercase tracking-wider border-b border-slate-100 dark:border-gray-800/80 mb-1 flex items-center justify-between">
          <span className="truncate">{item.name}</span>
          <span className="text-[10px] font-medium bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 px-1.5 py-0.5 rounded">
            {subItems.length}
          </span>
        </div>
        {renderNodes(subItems, item.name, 0)}
      </div>
    </div>
  );
}

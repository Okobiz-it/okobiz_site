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

  return (
    <div className="absolute left-full top-0 pl-2.5 -mt-1 z-50 pointer-events-none group-hover:pointer-events-auto opacity-0 invisible -translate-x-2 group-hover:opacity-100 group-hover:visible group-hover:translate-x-0 transition-all duration-150 ease-out">
      <div className="w-64 max-h-[calc(100vh-100px)] overflow-y-auto bg-white dark:bg-[#141518] border border-slate-200 dark:border-gray-800 rounded-lg shadow-xl p-1.5 space-y-0.5">
        <div className="px-2.5 py-1.5 text-[11px] font-bold text-slate-400 dark:text-gray-400 uppercase tracking-wider border-b border-slate-100 dark:border-gray-800/80 mb-1 flex items-center justify-between">
          <span className="truncate">{item.name}</span>
          <span className="text-[10px] font-medium bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 px-1.5 py-0.5 rounded">
            {subItems.length}
          </span>
        </div>
        {subItems.map((sub) => {
          const SubIcon = sub.icon || Icon;
          const hasNested = Boolean(sub.subItems && sub.subItems.length > 0);
          const isSubActive = isRouteActive(sub.href) || (hasNested && hasActiveSubItem(sub));

          if (hasNested && sub.subItems) {
            return (
              <div
                key={`${item.name}::${sub.name}`}
                className="pt-1 mt-1 border-t border-slate-100 dark:border-gray-800/80 space-y-0.5"
              >
                <div className="flex items-center gap-2 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-gray-500">
                  <SubIcon size={13} className="shrink-0" />
                  <span className="truncate">{sub.name}</span>
                </div>
                {sub.subItems.map((leaf) => {
                  const LeafIcon = leaf.icon || SubIcon;
                  const isLeafActive = isRouteActive(leaf.href);
                  return (
                    <Link
                      key={leaf.href}
                      href={leaf.href}
                      onClick={onClose}
                      className={`flex items-center gap-2.5 rounded-[4px] text-[13px] font-medium py-1.5 px-3 transition duration-150 ${
                        isLeafActive
                          ? "bg-[#0167D6] text-white text-white-always font-semibold shadow-xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800/40"
                      }`}
                    >
                      <LeafIcon
                        size={15}
                        className={`shrink-0 ${
                          isLeafActive ? "text-white text-white-always" : "text-slate-400 dark:text-gray-400"
                        }`}
                      />
                      <span className="truncate">{leaf.name}</span>
                    </Link>
                  );
                })}
              </div>
            );
          }

          return (
            <Link
              key={sub.href}
              href={sub.href}
              onClick={onClose}
              className={`flex items-center gap-2.5 rounded-[4px] text-[13.4px] font-medium py-1.5 px-2.5 transition duration-150 ${
                isSubActive
                  ? "bg-[#0167D6] text-white text-white-always font-semibold shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800/40"
              }`}
            >
              <SubIcon
                size={16}
                className={`shrink-0 ${
                  isSubActive ? "text-white text-white-always" : "text-slate-400 dark:text-gray-400"
                }`}
              />
              <span className="truncate">{sub.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

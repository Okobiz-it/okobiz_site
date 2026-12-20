"use client";

import React, { useEffect, useRef } from "react";
import { X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export interface SharedTicketReply {
  id?: number | string;
  sender_type?: string;
  message?: string;
  created_at?: string;
  sender?: { name?: string; role?: string } | null;
}

export interface SharedTicketHeader {
  id: number | string;
  ticket_no?: string;
  subject?: string;
  message?: string;
  status?: string;
  priority?: string;
  created_at?: string;
  authorLabel: string;
  tenantLabel: string;
  attachmentUrls: string[];
}

interface SupportTicketThreadModalProps {
  ticket: SharedTicketHeader | null;
  replies: SharedTicketReply[];
  loadingThread: boolean;
  replyText: string;
  sendingReply: boolean;
  getStatusClass: (status?: string) => string;
  getPriorityClass: (priority?: string) => string;
  onReplyTextChange: (val: string) => void;
  onClose: () => void;
  onSendReply: (e: React.FormEvent) => void;
}

export default function SupportTicketThreadModal({
  ticket,
  replies,
  loadingThread,
  replyText,
  sendingReply,
  getStatusClass,
  getPriorityClass,
  onReplyTextChange,
  onClose,
  onSendReply,
}: SupportTicketThreadModalProps) {
  const repliesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (ticket && replies.length > 0) {
      repliesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [ticket?.id, replies.length]);

  if (!ticket) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl shadow-xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#0167D6]">
                {ticket.ticket_no || `TCK-${ticket.id}`}
              </span>
              <Badge className={`text-[10px] ${getStatusClass(ticket.status)}`}>
                {ticket.status || "PENDING"}
              </Badge>
              <Badge className={`text-[10px] ${getPriorityClass(ticket.priority)}`}>
                {ticket.priority || "MEDIUM"}
              </Badge>
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">
              {ticket.subject || "Support Request"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 overflow-y-auto overflow-x-hidden scroll-smooth flex-1 min-h-0 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between text-[10px] text-slate-600 dark:text-slate-400 mb-1">
              <strong className="text-slate-800 dark:text-slate-200">
                {ticket.authorLabel} ({ticket.tenantLabel})
              </strong>
              <span>
                {ticket.created_at ? new Date(ticket.created_at).toLocaleString() : ""}
              </span>
            </div>
            <div className="whitespace-pre-wrap break-words text-slate-800 dark:text-slate-200">
              {ticket.message || "—"}
            </div>
            {ticket.attachmentUrls.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {ticket.attachmentUrls.map((url, idx) => (
                  <a key={idx} href={url} target="_blank" rel="noopener noreferrer">
                    <img
                      src={url}
                      alt={`Attachment ${idx + 1}`}
                      className="h-24 w-32 object-cover rounded-lg border border-slate-200"
                    />
                  </a>
                ))}
              </div>
            )}
          </div>

          {loadingThread ? (
            <div className="py-4 text-center text-slate-500">Loading replies...</div>
          ) : replies.length === 0 ? (
            <div className="py-4 text-center text-slate-500">No replies yet.</div>
          ) : (
            replies.map((r, idx) => {
              const isAdmin =
                String(r.sender_type || "").toUpperCase() === "SUPER_ADMIN" ||
                String(r.sender?.role || "").toUpperCase() === "SUPER_ADMIN";
              return (
                <div
                  key={String(r.id || idx)}
                  className={`p-3.5 rounded-xl border ${
                    isAdmin
                      ? "bg-blue-50/70 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900 ml-6"
                      : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 mr-6"
                  }`}
                >
                  <div className="flex justify-between text-[10px] text-slate-600 dark:text-slate-400 mb-1">
                    <strong className={isAdmin ? "text-[#0167D6]" : "text-slate-800 dark:text-slate-200"}>
                      {r.sender?.name || (isAdmin ? "Super Admin" : ticket.authorLabel || "Customer")}
                    </strong>
                    <span>{r.created_at ? new Date(r.created_at).toLocaleString() : ""}</span>
                  </div>
                  <div className="whitespace-pre-wrap break-words text-slate-900 dark:text-slate-100">
                    {r.message || ""}
                  </div>
                </div>
              );
            })
          )}
          <div ref={repliesEndRef} />
        </div>

        <form
          onSubmit={onSendReply}
          className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 flex gap-2 shrink-0"
        >
          <Input
            value={replyText}
            onChange={(e) => onReplyTextChange(e.target.value)}
            placeholder="Write a reply to this support ticket..."
            className="text-xs bg-white dark:bg-slate-900"
            required
          />
          <Button
            type="submit"
            disabled={sendingReply}
            className="bg-[#0167D6] hover:bg-blue-700 !text-white text-xs cursor-pointer shrink-0"
          >
            <Send className="w-3.5 h-3.5 mr-1.5" />
            {sendingReply ? "Sending..." : "Send Reply"}
          </Button>
        </form>
      </div>
    </div>
  );
}

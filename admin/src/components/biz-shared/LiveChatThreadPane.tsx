"use client";

import React from "react";
import { Mail, Phone, ExternalLink, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CrmAvatar } from "@/components/crm/crm-ui";

export interface SharedChatMessage {
  id?: number | string;
  sender_type?: string;
  sender_name?: string | null;
  message?: string;
  content?: string;
  created_at?: string;
}

export interface SharedChatSession {
  id: number | string;
  visitor_name?: string | null;
  visitor_email?: string | null;
  visitor_phone?: string | null;
  department?: string | null;
  status?: string | null;
  current_url?: string | null;
}

interface LiveChatThreadPaneProps {
  activeSession: SharedChatSession | null;
  messages: SharedChatMessage[];
  loadingThread: boolean;
  quickReplies: string[];
  replyInput: string;
  sending: boolean;
  messagesEndRef: React.Ref<HTMLDivElement>;
  onReplyInputChange: (val: string) => void;
  onStatusChange: (status: string) => void;
  onSendMessage: (e: React.FormEvent) => void;
}

export default function LiveChatThreadPane({
  activeSession,
  messages,
  loadingThread,
  quickReplies,
  replyInput,
  sending,
  messagesEndRef,
  onReplyInputChange,
  onStatusChange,
  onSendMessage,
}: LiveChatThreadPaneProps) {
  return (
    <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-2xs flex flex-col min-h-0 overflow-hidden">
      {!activeSession ? (
        <div className="flex-1 flex items-center justify-center text-xs text-slate-500 p-8">
          Select a live chat session on the left to view and reply.
        </div>
      ) : (
        <>
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <CrmAvatar name={activeSession.visitor_name || "Visitor"} size="md" tone="blue" />
              <div>
                <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <span>{activeSession.visitor_name || `Visitor #${activeSession.id}`}</span>
                  {activeSession.department && (
                    <Badge className="text-[9px] bg-blue-50 text-[#0167D6] border-blue-200 font-semibold">
                      {activeSession.department.replace(/_/g, " ")}
                    </Badge>
                  )}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-2.5 flex-wrap">
                  {activeSession.visitor_email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {activeSession.visitor_email}
                    </span>
                  )}
                  {activeSession.visitor_phone && (
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Phone className="w-3 h-3" /> {activeSession.visitor_phone}
                    </span>
                  )}
                  {activeSession.current_url && /^https?:\/\//i.test(activeSession.current_url) && (
                    <a
                      href={activeSession.current_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#0167D6] font-semibold hover:underline truncate max-w-[200px]"
                    >
                      <ExternalLink className="w-3 h-3" /> Page
                    </a>
                  )}
                </div>
              </div>
            </div>

            <select
              value={String(activeSession.status || "ACTIVE").toUpperCase()}
              onChange={(e) => onStatusChange(e.target.value)}
              className="h-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 text-xs font-semibold cursor-pointer"
            >
              {["WAITING", "ACTIVE", "RESOLVED", "CLOSED"].map((st) => (
                <option key={st} value={st}>
                  Status: {st}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-h-0 p-5 space-y-3 overflow-y-auto overflow-x-hidden scroll-smooth bg-slate-50/40 dark:bg-slate-950/30">
            {loadingThread ? (
              <div className="text-center text-xs text-slate-500 py-8">Loading conversation...</div>
            ) : messages.length === 0 ? (
              <div className="text-center text-xs text-slate-500 py-8">No messages in this session yet.</div>
            ) : (
              messages.map((m, idx) => {
                const sender = String(m.sender_type || "").toUpperCase();
                if (sender === "SYSTEM") {
                  return (
                    <div key={String(m.id || idx)} className="text-center">
                      <span className="inline-block px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-600">
                        {m.message || m.content}
                      </span>
                    </div>
                  );
                }
                const isAgent = sender === "AGENT" || sender === "ADMIN";
                return (
                  <div
                    key={String(m.id || idx)}
                    className={`flex flex-col ${isAgent ? "items-end" : "items-start"}`}
                  >
                    <div className="text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-0.5 px-1">
                      {m.sender_name || (isAgent ? "Super Admin" : activeSession.visitor_name || "Visitor")}
                    </div>
                    <div
                      className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-xs whitespace-pre-wrap break-words ${
                        isAgent
                          ? "bg-[#0167D6] !text-white rounded-br-xs shadow-xs"
                          : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-xs"
                      }`}
                    >
                      {m.message || m.content}
                    </div>
                    {m.created_at && (
                      <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5 px-1">
                        {new Date(m.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {quickReplies.map((qr) => (
                <button
                  key={qr}
                  type="button"
                  onClick={() => onReplyInputChange(qr)}
                  className="px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 text-[11px] text-slate-700 dark:text-slate-300 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                >
                  {qr}
                </button>
              ))}
            </div>
            <form onSubmit={onSendMessage} className="flex gap-2">
              <Input
                value={replyInput}
                onChange={(e) => onReplyInputChange(e.target.value)}
                placeholder="Type a reply to visitor..."
                className="text-xs"
              />
              <Button
                type="submit"
                disabled={sending || !replyInput.trim()}
                className="bg-[#0167D6] hover:bg-blue-700 !text-white text-xs cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5 mr-1.5" />
                {sending ? "Sending..." : "Send"}
              </Button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  RefreshCw,
  Search,
  Send,
  AlertCircle,
  Phone,
  Mail,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/lib/toast";
import { CrmAvatar } from "@/components/crm/crm-ui";

interface LiveChatMessage {
  id?: number | string;
  sender_type?: string; // "VISITOR" | "AGENT" | "SYSTEM"
  sender_name?: string;
  message?: string;
  content?: string;
  is_read?: boolean;
  created_at?: string;
}

interface LiveChatSession {
  id: number | string;
  visitor_name?: string;
  visitor_email?: string;
  visitor_phone?: string;
  department?: string;
  status?: string;
  current_url?: string;
  last_message_at?: string;
  assigned_user?: { id?: number | string; name?: string; email?: string } | null;
  messages?: LiveChatMessage[];
  _count?: { messages?: number };
  created_at?: string;
}

const DEPARTMENTS = [
  { key: "ALL", label: "All Depts" },
  { key: "SALES", label: "SALES" },
  { key: "TECH_SUPPORT", label: "TECH SUPPORT" },
  { key: "BILLING", label: "BILLING" },
  { key: "GENERAL", label: "GENERAL" },
];

const SESSION_STATUSES = ["ALL", "WAITING", "ACTIVE", "RESOLVED", "CLOSED"];

const QUICK_REPLIES = [
  "Hello! Welcome to BizPOS. How can I help you today?",
  "Could you please tell me which package you are looking for?",
  "Let me check that for you right away.",
];

export default function BizPosLiveChatPage() {
  const [sessions, setSessions] = useState<LiveChatSession[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [loadingList, setLoadingList] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [selectedId, setSelectedId] = useState<number | string | null>(null);
  const selectedIdRef = useRef<number | string | null>(null);
  selectedIdRef.current = selectedId;

  const [activeSession, setActiveSession] = useState<LiveChatSession | null>(null);
  const [loadingThread, setLoadingThread] = useState(false);
  const [replyInput, setReplyInput] = useState("");
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const loadSessions = useCallback(
    async (silent = false) => {
      if (!silent) setLoadingList(true);
      try {
        const params = new URLSearchParams();
        params.set("status", statusFilter);
        params.set("department", departmentFilter);
        params.set("limit", "30");
        if (search.trim()) params.set("search", search.trim());

        const res = await fetch(`/api/okobiz/live-chat/sessions?${params.toString()}`);
        const json = await res.json();
        if (!res.ok || !json.success) {
          setApiError(json.message || "Failed to load live chat sessions");
          if (!silent) setSessions([]);
        } else {
          setApiError(null);
          const list: LiveChatSession[] = Array.isArray(json.data) ? json.data : [];
          setSessions(list);
          if (json.counts && typeof json.counts === "object") {
            setCounts(json.counts);
          }
          setUnreadTotal(Number(json.unreadTotal ?? 0));

          if (selectedIdRef.current === null && list.length > 0) {
            setSelectedId(list[0].id);
          }
        }
      } catch (err) {
        setApiError(err instanceof Error ? err.message : "Network error");
      } finally {
        if (!silent) setLoadingList(false);
      }
    },
    [statusFilter, departmentFilter, search]
  );

  const loadSessionDetail = useCallback(
    async (id: number | string, silent = false) => {
      if (!silent) setLoadingThread(true);
      try {
        const res = await fetch(`/api/okobiz/live-chat/sessions/${encodeURIComponent(String(id))}`);
        const json = await res.json();
        if (res.ok && json.success && json.data) {
          setActiveSession(json.data);
          // Reading session marks visitor messages read on backend; refresh counts quietly
          if (!silent) {
            loadSessions(true);
          }
        }
      } finally {
        if (!silent) setLoadingThread(false);
      }
    },
    [loadSessions]
  );

  useEffect(() => {
    loadSessions(false);
  }, [loadSessions]);

  useEffect(() => {
    if (selectedId !== null) {
      loadSessionDetail(selectedId, false);
    }
  }, [selectedId, loadSessionDetail]);

  // Real-time polling every 8 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      loadSessions(true);
      if (selectedIdRef.current !== null) {
        loadSessionDetail(selectedIdRef.current, true);
      }
    }, 8000);
    return () => clearInterval(timer);
  }, [loadSessions, loadSessionDetail]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages?.length]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || !replyInput.trim()) return;
    setSending(true);
    try {
      const res = await fetch(
        `/api/okobiz/live-chat/sessions/${encodeURIComponent(String(activeSession.id))}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: replyInput.trim() }),
        }
      );
      const json = await res.json();
      if (res.ok && json.success) {
        setReplyInput("");
        await loadSessionDetail(activeSession.id, true);
        loadSessions(true);
      } else {
        toast.error(json.message || "Failed to send message");
      }
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!activeSession) return;
    const res = await fetch(
      `/api/okobiz/live-chat/sessions/${encodeURIComponent(String(activeSession.id))}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      }
    );
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success(`Chat status updated to ${newStatus}`);
      setActiveSession({ ...activeSession, status: newStatus });
      loadSessions(true);
    } else {
      toast.error(json.message || "Failed to update session status");
    }
  };

  const allCount = counts.ALL ?? sessions.length;
  const waitingCount =
    counts.WAITING ??
    sessions.filter((s) => String(s.status || "").toUpperCase() === "WAITING").length;

  return (
    <div className="space-y-4 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0167D6] border border-blue-200 flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                Live Chat Support Console
              </h1>
              {unreadTotal > 0 && (
                <Badge className="bg-rose-600 !text-white border-0 text-[10px] font-bold">
                  {unreadTotal} Unread
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Real-time live messaging and customer inquiries across BizPOS.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            loadSessions(false);
            if (selectedIdRef.current !== null) loadSessionDetail(selectedIdRef.current, true);
          }}
          className="h-9 text-xs cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
        </Button>
      </div>

      {apiError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">BizPos Backend Connection Notice</div>
            <div className="mt-0.5">{apiError}</div>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setStatusFilter("ALL")}
          className={`text-left p-4 rounded-xl border transition cursor-pointer bg-white dark:bg-slate-900 ${
            statusFilter === "ALL"
              ? "border-[#0167D6] ring-1 ring-[#0167D6]/30"
              : "border-slate-200/90 dark:border-slate-800"
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            ALL CHATS
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {allCount}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("WAITING")}
          className={`text-left p-4 rounded-xl border transition cursor-pointer bg-white dark:bg-slate-900 ${
            statusFilter === "WAITING"
              ? "border-amber-500 ring-1 ring-amber-500/30"
              : "border-slate-200/90 dark:border-slate-800"
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
            WAITING RESPONSE
          </div>
          <div className="text-2xl font-bold font-mono text-amber-600 mt-1">
            {waitingCount}
          </div>
        </button>
      </div>

      {/* Split-pane Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:h-[calc(100vh-270px)] lg:min-h-[520px] lg:max-h-[680px]">
        {/* Left Inbox */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-2xs flex flex-col min-h-0 overflow-hidden">
          <div className="p-3 border-b border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search visitor, phone, email..."
                className="pl-8 h-8 text-xs"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {DEPARTMENTS.map((dept) => (
                <button
                  key={dept.key}
                  type="button"
                  onClick={() => setDepartmentFilter(dept.key)}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-bold whitespace-nowrap transition cursor-pointer ${
                    departmentFilter === dept.key
                      ? "bg-[#0167D6] !text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                  }`}
                >
                  {dept.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {SESSION_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap transition cursor-pointer ${
                    statusFilter === st
                      ? "bg-slate-800 !text-white"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {loadingList ? (
              <div className="p-6 text-center text-xs text-slate-400">Loading sessions...</div>
            ) : sessions.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">No chat sessions found.</div>
            ) : (
              sessions.map((s) => {
                const isSelected = String(s.id) === String(selectedId);
                const latestMsg = s.messages?.[0];
                const unread = s._count?.messages || 0;
                const displayName = s.visitor_name || s.visitor_email || `Visitor #${s.id}`;
                return (
                  <button
                    key={String(s.id)}
                    type="button"
                    onClick={() => setSelectedId(s.id)}
                    className={`w-full text-left p-3.5 transition flex items-start gap-2.5 cursor-pointer ${
                      isSelected
                        ? "bg-blue-50/80 dark:bg-blue-950/30 border-l-2 border-[#0167D6]"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/30"
                    }`}
                  >
                    <CrmAvatar name={displayName} size="sm" tone="blue" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                          {displayName}
                        </span>
                        <span className="text-[10px] text-slate-600 dark:text-slate-400 shrink-0">
                          {s.last_message_at
                            ? new Date(s.last_message_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {s.department && (
                          <Badge className="text-[9px] px-1.5 py-0 bg-blue-50 text-[#0167D6] border-blue-200 font-semibold">
                            {s.department.replace(/_/g, " ")}
                          </Badge>
                        )}
                        {s.visitor_phone && (
                          <span className="text-[10px] text-slate-600 dark:text-slate-400 truncate font-mono">
                            {s.visitor_phone}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-[11px] text-slate-700 dark:text-slate-300 truncate">
                          {latestMsg?.message || latestMsg?.content || "No messages"}
                        </span>
                        {unread > 0 && (
                          <span className="w-4 h-4 rounded-full bg-rose-600 !text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Conversation Pane */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-2xs flex flex-col min-h-0 overflow-hidden">
          {!activeSession ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-400 p-8">
              Select a live chat session on the left to view and reply.
            </div>
          ) : (
            <>
              {/* Conversation Header */}
              <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CrmAvatar
                    name={activeSession.visitor_name || "Visitor"}
                    size="md"
                    tone="blue"
                  />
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
                      {activeSession.current_url && (
                        <a
                          href={activeSession.current_url}
                          target="_blank"
                          rel="noreferrer"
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
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="h-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 text-xs font-semibold cursor-pointer"
                >
                  {["WAITING", "ACTIVE", "RESOLVED", "CLOSED"].map((st) => (
                    <option key={st} value={st}>
                      Status: {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Messages Thread */}
              <div className="flex-1 min-h-0 p-5 space-y-3 overflow-y-auto bg-slate-50/40 dark:bg-slate-950/30">
                {loadingThread ? (
                  <div className="text-center text-xs text-slate-400 py-8">
                    Loading conversation...
                  </div>
                ) : !activeSession.messages || activeSession.messages.length === 0 ? (
                  <div className="text-center text-xs text-slate-400 py-8">
                    No messages in this session yet.
                  </div>
                ) : (
                  activeSession.messages.map((m, idx) => {
                    const sender = String(m.sender_type || "").toUpperCase();
                    if (sender === "SYSTEM") {
                      return (
                        <div key={String(m.id || idx)} className="text-center">
                          <span className="inline-block px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500">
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
                          {m.sender_name ||
                            (isAgent ? "Super Admin" : activeSession.visitor_name || "Visitor")}
                        </div>
                        <div
                          className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-xs whitespace-pre-wrap ${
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

              {/* Quick Replies + Input */}
              <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => setReplyInput(qr)}
                      className="px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                    >
                      {qr}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <Input
                    value={replyInput}
                    onChange={(e) => setReplyInput(e.target.value)}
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
      </div>
    </div>
  );
}

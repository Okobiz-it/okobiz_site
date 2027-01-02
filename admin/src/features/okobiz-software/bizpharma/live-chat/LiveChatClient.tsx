"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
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
import { toast } from "@/lib/utils/toast";
import { CrmAvatar } from "@/components/crm/crm-ui";
import LiveChatThreadPane from "@/components/platform-shared/LiveChatThreadPane";

interface LiveChatMessage {
  id: number | string;
  sender_type?: string; // "VISITOR" | "AGENT" | "SYSTEM"
  sender_name?: string;
  message: string;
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
  unread_count?: number;
  last_message?: LiveChatMessage | null;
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
  "Hello! Welcome to BizPharma. How can I assist you today?",
  "Could you please share which pharmacy package you need?",
  "Let me check that for you right away.",
];

export default function BizPharmaLiveChatPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [selectedId, setSelectedId] = useState<number | string | null>(null);
  const [replyInput, setReplyInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const filterParams = useMemo(
    () => ({ statusFilter, departmentFilter, search: search.trim() }),
    [statusFilter, departmentFilter, search]
  );

  const sessionsQuery = useQuery({
    queryKey: queryKeys.bizpharma.chatSessions(filterParams),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (departmentFilter !== "ALL") params.set("department", departmentFilter);
      if (search.trim()) params.set("search", search.trim());
      return apiJson<{
        success: boolean;
        data?: {
          sessions?: LiveChatSession[];
          metrics?: { totalChats?: number; waitingChats?: number; unreadTotal?: number };
        };
      }>(`/api/bizpharma/live-chat/sessions?${params.toString()}`);
    },
    refetchInterval: 10000,
    placeholderData: keepPreviousData,
  });

  const sessions = sessionsQuery.data?.data?.sessions ?? [];
  const metrics = sessionsQuery.data?.data?.metrics ?? {};
  const loadingList = sessionsQuery.isLoading || (sessionsQuery.isFetching && !sessionsQuery.data);
  const apiError = sessionsQuery.error instanceof Error ? sessionsQuery.error.message : null;

  useEffect(() => {
    if (selectedId === null && sessions.length > 0) {
      setSelectedId(sessions[0].id);
    }
  }, [selectedId, sessions]);

  const threadQuery = useQuery({
    queryKey: queryKeys.bizpharma.chatThread(selectedId ?? ""),
    queryFn: () =>
      apiJson<{
        success: boolean;
        data?: { session?: LiveChatSession; messages?: LiveChatMessage[] } & LiveChatSession;
      }>(`/api/bizpharma/live-chat/sessions/${encodeURIComponent(String(selectedId!))}`),
    enabled: selectedId !== null,
    refetchInterval: 8000,
  });

  const activeSession: LiveChatSession | null =
    threadQuery.data?.data?.session ??
    (threadQuery.data?.data?.id ? (threadQuery.data.data as LiveChatSession) : null);
  const activeMessages = threadQuery.data?.data?.messages ?? [];
  const loadingThread = threadQuery.isFetching && !threadQuery.data;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length]);

  const sendMessageMutation = useMutation({
    mutationFn: ({ sessionId, message }: { sessionId: number | string; message: string }) =>
      apiJson(`/api/bizpharma/live-chat/sessions/${encodeURIComponent(String(sessionId))}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      }),
    onSuccess: (_data, { sessionId }) => {
      setReplyInput("");
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpharma.chatThread(sessionId) });
      void queryClient.invalidateQueries({ queryKey: ["bizpharma", "live-chat", "sessions"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to send reply");
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ sessionId, status }: { sessionId: number | string; status: string }) =>
      apiJson<{ success: boolean; message?: string }>(
        `/api/bizpharma/live-chat/sessions/${encodeURIComponent(String(sessionId))}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      ),
    onSuccess: (json, { sessionId, status }) => {
      toast.success(json.message || `Status updated to ${status}`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpharma.chatThread(sessionId) });
      void queryClient.invalidateQueries({ queryKey: ["bizpharma", "live-chat", "sessions"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    },
  });

  const sending = sendMessageMutation.isPending;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || !replyInput.trim()) return;
    sendMessageMutation.mutate({ sessionId: activeSession.id, message: replyInput.trim() });
  };

  const handleStatusChange = (newStatus: string) => {
    if (!activeSession) return;
    statusMutation.mutate({ sessionId: activeSession.id, status: newStatus });
  };

  const totalChats = metrics.totalChats ?? sessions.length;
  const waitingChats =
    metrics.waitingChats ??
    sessions.filter((s) => String(s.status || "").toUpperCase() === "WAITING").length;
  const unreadTotal = metrics.unreadTotal ?? 0;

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
                BizPharma Live Chat Console
              </h1>
              {unreadTotal > 0 && (
                <Badge className="bg-rose-600 !text-white border-0 text-[10px] font-bold">
                  {unreadTotal} Unread
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Real-time live messaging and pharmacy inquiries across BizPharma.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void sessionsQuery.refetch();
            if (selectedId !== null) void threadQuery.refetch();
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
            <div className="font-bold">BizPharma Backend Connection Notice</div>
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
            {totalChats}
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
            {waitingChats}
          </div>
        </button>
      </div>

      {/* Bounded Split-pane Console */}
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
              <div className="p-6 text-center text-xs text-slate-500">Loading sessions...</div>
            ) : sessions.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">No chat sessions found.</div>
            ) : (
              sessions.map((s) => {
                const isSelected = String(s.id) === String(selectedId);
                const unread = s.unread_count || 0;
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
                          {s.last_message?.message || "No messages"}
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
        <LiveChatThreadPane
          activeSession={activeSession}
          messages={activeMessages}
          loadingThread={loadingThread}
          quickReplies={QUICK_REPLIES}
          replyInput={replyInput}
          sending={sending}
          messagesEndRef={messagesEndRef}
          onReplyInputChange={setReplyInput}
          onStatusChange={handleStatusChange}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  );
}

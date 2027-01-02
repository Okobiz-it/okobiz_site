"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, RefreshCw, Search, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/utils/toast";
import { CrmAvatar } from "@/components/crm/crm-ui";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import LiveChatThreadPane from "@/components/platform-shared/LiveChatThreadPane";

interface LiveChatMessage {
  _id?: string;
  id?: string;
  sender_type?: string;
  sender_name?: string;
  message?: string;
  created_at?: string;
}

interface LiveChatSession {
  _id: string;
  session_token?: string;
  visitor_name?: string;
  visitor_email?: string;
  visitor_phone?: string;
  department?: string;
  status?: string;
  current_url?: string;
  lastMessagePreview?: string;
  last_message_at?: string;
}

const DEPARTMENTS = ["ALL", "SALES", "TECH_SUPPORT", "BILLING", "GENERAL"] as const;
const STATUSES = ["ALL", "WAITING", "ACTIVE", "RESOLVED", "CLOSED"] as const;

const QUICK_REPLIES = [
  "Hello! Welcome to Restobiz. How can I help you today?",
  "Could you tell us which restaurant plan you are interested in?",
  "Let me check that for you right away.",
];

export default function RestobizLiveChatPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const filterParams = useMemo(
    () => ({ statusFilter, departmentFilter, search: search.trim() }),
    [statusFilter, departmentFilter, search]
  );

  const statsQuery = useQuery({
    queryKey: queryKeys.restobiz.chatStats(),
    queryFn: () =>
      apiJson<{
        success: boolean;
        data?: { allChats?: number; waitingResponse?: number; activeChats?: number; resolvedChats?: number };
      }>("/api/restobiz/live-chat/stats"),
    refetchInterval: 15000,
  });

  const sessionsQuery = useQuery({
    queryKey: queryKeys.restobiz.chatSessions(filterParams),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (departmentFilter !== "ALL") params.set("department", departmentFilter);
      if (search.trim()) params.set("search", search.trim());
      return apiJson<{ success: boolean; data?: LiveChatSession[] }>(
        `/api/restobiz/live-chat/sessions?${params.toString()}`
      );
    },
    refetchInterval: 10000,
    placeholderData: keepPreviousData,
  });

  const sessions = Array.isArray(sessionsQuery.data?.data) ? sessionsQuery.data.data : [];
  const stats = statsQuery.data?.data ?? {};
  const loadingList = sessionsQuery.isLoading || (sessionsQuery.isFetching && !sessionsQuery.data);
  const apiError = sessionsQuery.error instanceof Error ? sessionsQuery.error.message : null;

  useEffect(() => {
    if (selectedId === null && sessions.length > 0) {
      setSelectedId(sessions[0]._id);
    }
  }, [selectedId, sessions]);

  const threadQuery = useQuery({
    queryKey: queryKeys.restobiz.chatThread(selectedId ?? ""),
    queryFn: () =>
      apiJson<{
        success: boolean;
        data?: { session?: LiveChatSession; messages?: LiveChatMessage[] };
      }>(`/api/restobiz/live-chat/sessions/${encodeURIComponent(selectedId!)}`),
    enabled: Boolean(selectedId),
    refetchInterval: 8000,
  });

  const rawSession = threadQuery.data?.data?.session ?? null;
  const activeMessages = (threadQuery.data?.data?.messages ?? []).map((m) => ({
    id: m._id || m.id,
    sender_type: m.sender_type,
    sender_name: m.sender_name,
    message: m.message,
    created_at: m.created_at,
  }));
  const loadingThread = threadQuery.isFetching && !threadQuery.data;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length]);

  const sendMessageMutation = useMutation({
    mutationFn: ({ sessionId, message }: { sessionId: string; message: string }) =>
      apiJson(`/api/restobiz/live-chat/sessions/${encodeURIComponent(sessionId)}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      }),
    onSuccess: (_data, { sessionId }) => {
      setReplyInput("");
      void queryClient.invalidateQueries({ queryKey: queryKeys.restobiz.chatThread(sessionId) });
      void queryClient.invalidateQueries({ queryKey: ["restobiz", "live-chat", "sessions"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.restobiz.chatStats() });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to send message");
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ sessionId, status }: { sessionId: string; status: string }) =>
      apiJson(`/api/restobiz/live-chat/sessions/${encodeURIComponent(sessionId)}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }),
    onSuccess: (_data, { sessionId, status }) => {
      toast.success(`Chat status updated to ${status}`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.restobiz.chatThread(sessionId) });
      void queryClient.invalidateQueries({ queryKey: ["restobiz", "live-chat", "sessions"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.restobiz.chatStats() });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    },
  });

  return (
    <div className="space-y-4 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0167D6] border border-blue-200 flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              Restobiz Live Chat Enquiries
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Real-time website visitor enquiries across Restobiz.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void sessionsQuery.refetch();
            void statsQuery.refetch();
            if (selectedId) void threadQuery.refetch();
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
            <div className="font-bold">Restobiz Backend Connection Notice</div>
            <div className="mt-0.5">{apiError}</div>
          </div>
        </div>
      )}

      {/* Interactive KPI Cards matching BizPos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { key: "ALL", label: "ALL CHATS", value: stats.allChats ?? sessions.length, color: "text-slate-900 dark:text-white", ring: "border-[#0167D6] ring-1 ring-[#0167D6]/30" },
          { key: "WAITING", label: "WAITING RESPONSE", value: stats.waitingResponse ?? 0, color: "text-amber-600", ring: "border-amber-500 ring-1 ring-amber-500/30" },
          { key: "ACTIVE", label: "ACTIVE CHATS", value: stats.activeChats ?? 0, color: "text-[#0167D6]", ring: "border-[#0167D6] ring-1 ring-[#0167D6]/30" },
          { key: "RESOLVED", label: "RESOLVED", value: stats.resolvedChats ?? 0, color: "text-emerald-600", ring: "border-emerald-500 ring-1 ring-emerald-500/30" },
        ].map((k) => (
          <button
            key={k.key}
            type="button"
            onClick={() => setStatusFilter(k.key)}
            className={`text-left p-3.5 rounded-xl border transition cursor-pointer bg-white dark:bg-slate-900 ${
              statusFilter === k.key
                ? k.ring
                : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300"
            }`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              {k.label}
            </div>
            <div className={`text-2xl font-bold font-mono mt-1 ${k.color}`}>
              {k.value}
            </div>
          </button>
        ))}
      </div>

      {/* Fixed-height split-pane console with internal scrollbars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[680px] lg:h-[calc(100vh-300px)] lg:min-h-[480px] lg:max-h-[680px]">
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-2xs flex flex-col min-h-0 overflow-hidden">
          <div className="p-3 border-b border-slate-100 dark:border-slate-800 space-y-2 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search visitor, email, phone..."
                className="pl-8 h-8 text-xs"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {DEPARTMENTS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDepartmentFilter(d)}
                  className={`px-2 py-1 rounded text-[10px] font-bold whitespace-nowrap cursor-pointer transition ${
                    departmentFilter === d
                      ? "bg-[#0167D6] !text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                  }`}
                >
                  {d === "ALL" ? "All Depts" : d.replace("_", " ")}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap cursor-pointer transition ${
                    statusFilter === s
                      ? "bg-slate-800 !text-white"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                  }`}
                >
                  {s}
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
                const isActive = selectedId === s._id;
                return (
                  <button
                    key={s._id}
                    type="button"
                    onClick={() => setSelectedId(s._id)}
                    className={`w-full text-left p-3 flex items-start gap-2.5 transition cursor-pointer ${
                      isActive
                        ? "bg-blue-50/70 dark:bg-blue-950/30 border-l-2 border-l-[#0167D6]"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <CrmAvatar name={s.visitor_name || "Visitor"} size="sm" tone="blue" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                          {s.visitor_name || "Website Visitor"}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {s.last_message_at
                            ? new Date(s.last_message_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-50 text-[#0167D6]">
                          {s.department || "GENERAL"}
                        </span>
                        <span className="text-[10px] text-slate-500 truncate">{s.visitor_phone || ""}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-1">
                        {s.lastMessagePreview || "No messages yet"}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <LiveChatThreadPane
          activeSession={
            rawSession
              ? {
                  id: rawSession._id,
                  visitor_name: rawSession.visitor_name,
                  visitor_email: rawSession.visitor_email,
                  visitor_phone: rawSession.visitor_phone,
                  department: rawSession.department,
                  status: rawSession.status,
                  current_url: rawSession.current_url,
                }
              : null
          }
          messages={activeMessages}
          loadingThread={loadingThread}
          quickReplies={QUICK_REPLIES}
          replyInput={replyInput}
          sending={sendMessageMutation.isPending}
          messagesEndRef={messagesEndRef}
          onReplyInputChange={setReplyInput}
          onStatusChange={(status) => {
            if (rawSession) statusMutation.mutate({ sessionId: rawSession._id, status });
          }}
          onSendMessage={(e) => {
            e.preventDefault();
            if (!rawSession || !replyInput.trim()) return;
            sendMessageMutation.mutate({ sessionId: rawSession._id, message: replyInput.trim() });
          }}
        />
      </div>
    </div>
  );
}

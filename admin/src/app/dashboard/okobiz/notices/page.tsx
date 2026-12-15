"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  Plus,
  RefreshCw,
  Search,
  Edit,
  Trash2,
  Eye,
  Building2,
  X,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/toast";
import { CrmPageHeader, CrmPagination, paginateList } from "@/components/crm/crm-ui";
import { extractOkobizItem, extractOkobizList } from "@/lib/okobiz-normalize";

interface OkobizNotice {
  id?: string;
  _id?: string;
  title?: string;
  subject?: string;
  message?: string;
  content?: string;
  body?: string;
  type?: string;
  priority?: string;
  status?: string;
  is_active?: boolean;
  target_type?: string;
  business_ids?: string[];
  eligible_businesses?: string[];
  created_at?: string;
  updated_at?: string;
  expires_at?: string;
  [key: string]: unknown;
}

interface EligibleBusiness {
  id?: string;
  _id?: string;
  business_id?: string;
  name?: string;
  business_name?: string;
  company_name?: string;
  email?: string;
  status?: string;
  [key: string]: unknown;
}

export default function OkobizNoticesPage() {
  const [notices, setNotices] = useState<OkobizNotice[]>([]);
  const [businesses, setBusinesses] = useState<EligibleBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  // Create / Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    message: "",
    type: "info",
    priority: "normal",
    status: "active",
    target_type: "all",
    business_ids: [] as string[],
    expires_at: "",
  });

  // View Modal
  const [viewingNotice, setViewingNotice] = useState<OkobizNotice | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [nRes, bRes] = await Promise.all([
        fetch("/api/okobiz/notices"),
        fetch("/api/okobiz/notices/eligible-businesses"),
      ]);
      const [nJson, bJson] = await Promise.all([nRes.json(), bRes.json()]);

      if (!nRes.ok || !nJson.success) {
        setApiError(nJson.message || "Failed to load notices from Okobiz backend");
        setNotices([]);
      } else {
        setNotices(
          extractOkobizList<OkobizNotice>(nJson.data, ["notices", "items", "data", "results"])
        );
      }

      if (bRes.ok && bJson.success) {
        setBusinesses(
          extractOkobizList<EligibleBusiness>(bJson.data, [
            "businesses",
            "eligible_businesses",
            "items",
            "data",
            "results",
          ])
        );
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Network error contacting Okobiz proxy");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notices.filter((n) => {
      const st = String(n.status || (n.is_active === false ? "inactive" : "active")).toLowerCase();
      if (statusFilter !== "ALL" && st !== statusFilter) return false;
      if (q) {
        const hay = `${n.title || n.subject || ""} ${n.message || n.content || n.body || ""} ${n.type || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [notices, search, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const pagination = useMemo(() => paginateList(filtered, currentPage, 20), [filtered, currentPage]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      title: "",
      message: "",
      type: "info",
      priority: "normal",
      status: "active",
      target_type: "all",
      business_ids: [],
      expires_at: "",
    });
    setShowModal(true);
  };

  const openEditModal = async (notice: OkobizNotice) => {
    const id = String(notice.id || notice._id || "");
    if (!id) return;
    setEditingId(id);

    // Fetch latest detail via GET /api/okobiz/notices/[id]
    try {
      const res = await fetch(`/api/okobiz/notices/${encodeURIComponent(id)}`);
      const json = await res.json();
      const detail =
        res.ok && json.success
          ? extractOkobizItem<OkobizNotice>(json.data, ["notice", "data", "item"]) || notice
          : notice;

      setForm({
        title: String(detail.title || detail.subject || ""),
        message: String(detail.message || detail.content || detail.body || ""),
        type: String(detail.type || "info"),
        priority: String(detail.priority || "normal"),
        status: String(detail.status || (detail.is_active === false ? "inactive" : "active")),
        target_type: String(
          detail.target_type ||
            ((detail.business_ids || detail.eligible_businesses || []).length > 0
              ? "specific"
              : "all")
        ),
        business_ids: (detail.business_ids || detail.eligible_businesses || []) as string[],
        expires_at: detail.expires_at ? String(detail.expires_at).slice(0, 10) : "",
      });
      setShowModal(true);
    } catch {
      toast.error("Failed to load notice details");
    }
  };

  const handleView = async (notice: OkobizNotice) => {
    const id = String(notice.id || notice._id || "");
    if (!id) {
      setViewingNotice(notice);
      return;
    }
    try {
      const res = await fetch(`/api/okobiz/notices/${encodeURIComponent(id)}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setViewingNotice(
          extractOkobizItem<OkobizNotice>(json.data, ["notice", "data", "item"]) || notice
        );
      } else {
        setViewingNotice(notice);
      }
    } catch {
      setViewingNotice(notice);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      toast.error("Title and message are required");
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        title: form.title.trim(),
        message: form.message.trim(),
        content: form.message.trim(),
        type: form.type,
        priority: form.priority,
        status: form.status,
        target_type: form.target_type,
      };
      if (form.target_type === "specific") {
        payload.business_ids = form.business_ids;
      }
      if (form.expires_at) {
        payload.expires_at = form.expires_at;
      }

      const url = editingId
        ? `/api/okobiz/notices/${encodeURIComponent(editingId)}`
        : "/api/okobiz/notices";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (res.ok && json.success) {
        toast.success(editingId ? "Notice updated" : "Notice created");
        setShowModal(false);
        loadData();
      } else {
        toast.error(json.message || "Failed to save notice");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (notice: OkobizNotice) => {
    const id = String(notice.id || notice._id || "");
    if (!id) return;
    if (!window.confirm(`Delete notice "${notice.title || notice.subject || id}"?`)) return;

    const res = await fetch(`/api/okobiz/notices/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success("Notice deleted");
      loadData();
    } else {
      toast.error(json.message || "Failed to delete notice");
    }
  };

  const toggleBusinessId = (bizId: string) => {
    setForm((prev) => ({
      ...prev,
      business_ids: prev.business_ids.includes(bizId)
        ? prev.business_ids.filter((x) => x !== bizId)
        : [...prev.business_ids, bizId],
    }));
  };

  return (
    <div className="space-y-5 w-full">
      <CrmPageHeader
        icon={Bell}
        title="Okobiz Notices"
        subtitle="Broadcast announcements, maintenance alerts, and targeted notices to eligible Okobiz businesses via secure server-side API proxy."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              className="h-9 text-xs cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
            </Button>
            <Button
              onClick={openCreateModal}
              className="bg-[#0167D6] hover:bg-blue-700 text-white text-xs font-semibold h-9 px-4 cursor-pointer"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Create Notice
            </Button>
          </div>
        }
      />

      {apiError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Okobiz Backend Connection Notice</div>
            <div className="mt-0.5">{apiError}</div>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Total Notices
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {notices.length}
              </div>
            </div>
            <Bell className="w-5 h-5 text-[#0167D6]" />
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Eligible Businesses
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {businesses.length}
              </div>
            </div>
            <Building2 className="w-5 h-5 text-indigo-600" />
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Active Notices
              </div>
              <div className="text-xl font-bold font-mono text-emerald-600 mt-0.5">
                {
                  notices.filter(
                    (n) =>
                      String(n.status || (n.is_active === false ? "inactive" : "active")).toLowerCase() ===
                      "active"
                  ).length
                }
              </div>
            </div>
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
              Live
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notices by title, message, or type..."
            className="pl-9 h-9 text-xs bg-white dark:bg-slate-900"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs font-medium"
        >
          <option value="ALL">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Notices Table */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4">Title &amp; Message</th>
                <th className="py-3 px-3">Type / Priority</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Created</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    Loading notices...
                  </td>
                </tr>
              ) : pagination.pageItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No notices found.
                  </td>
                </tr>
              ) : (
                pagination.pageItems.map((n, idx) => {
                  const id = String(n.id || n._id || idx);
                  const st = String(n.status || (n.is_active === false ? "inactive" : "active"));
                  return (
                    <tr key={id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {String(n.title || n.subject || "Untitled Notice")}
                        </div>
                        <div className="text-[11px] text-slate-500 line-clamp-1 max-w-md mt-0.5">
                          {String(n.message || n.content || n.body || "—")}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <Badge className="text-[10px] bg-blue-50 text-[#0167D6] border-blue-200 capitalize">
                            {String(n.type || "info")}
                          </Badge>
                          {n.priority && (
                            <Badge className="text-[10px] bg-slate-100 text-slate-700 border-0 capitalize">
                              {String(n.priority)}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <Badge
                          className={`text-[10px] capitalize ${
                            st.toLowerCase() === "active"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {st}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                        {n.created_at ? new Date(String(n.created_at)).toLocaleDateString() : "—"}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleView(n)}
                            className="h-7 w-7 text-slate-500 hover:text-[#0167D6] cursor-pointer"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditModal(n)}
                            className="h-7 w-7 text-slate-500 hover:text-[#0167D6] cursor-pointer"
                            title="Edit Notice"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(n)}
                            className="h-7 w-7 text-slate-400 hover:text-red-600 cursor-pointer"
                            title="Delete Notice"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <CrmPagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          startIndex={pagination.startIndex}
          endIndex={pagination.endIndex}
          itemLabel="notices"
          onPageChange={setCurrentPage}
        />
      </Card>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {editingId ? "Edit Notice" : "Create Notice"}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs overflow-y-auto">
              <div>
                <label className="font-semibold block mb-1">Title *</label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="System Maintenance / Feature Announcement"
                  required
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Message *</label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Write notice content..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 bg-white dark:bg-slate-950"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-800 px-2 bg-white dark:bg-slate-950"
                  >
                    <option value="info">Info</option>
                    <option value="warning">Warning</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="promo">Announcement</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-800 px-2 bg-white dark:bg-slate-950"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-800 px-2 bg-white dark:bg-slate-950"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Audience</label>
                  <select
                    value={form.target_type}
                    onChange={(e) => setForm({ ...form, target_type: e.target.value })}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-800 px-2 bg-white dark:bg-slate-950"
                  >
                    <option value="all">All Eligible Businesses</option>
                    <option value="specific">Specific Businesses</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Expires At (Optional)</label>
                  <Input
                    type="date"
                    value={form.expires_at}
                    onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
                  />
                </div>
              </div>

              {form.target_type === "specific" && (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2 max-h-40 overflow-y-auto">
                  <div className="font-semibold text-[11px] text-slate-600">
                    Select Eligible Businesses ({form.business_ids.length} selected)
                  </div>
                  {businesses.length === 0 ? (
                    <div className="text-slate-400">No eligible businesses returned by backend.</div>
                  ) : (
                    businesses.map((b, i) => {
                      const bizId = String(b.id || b._id || b.business_id || i);
                      const bizName = String(
                        b.name || b.business_name || b.company_name || bizId
                      );
                      return (
                        <label key={bizId} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.business_ids.includes(bizId)}
                            onChange={() => toggleBusinessId(bizId)}
                          />
                          <span>{bizName}</span>
                          {b.email && <span className="text-slate-400">({String(b.email)})</span>}
                        </label>
                      );
                    })
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowModal(false)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-[#0167D6] hover:bg-blue-700 text-white cursor-pointer"
                >
                  {saving ? "Saving..." : editingId ? "Update Notice" : "Publish Notice"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Detail Modal */}
      {viewingNotice && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {String(viewingNotice.title || viewingNotice.subject || "Notice Details")}
              </h3>
              <button
                type="button"
                onClick={() => setViewingNotice(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-blue-50 text-[#0167D6] border-blue-200 capitalize">
                  {String(viewingNotice.type || "info")}
                </Badge>
                {viewingNotice.priority && (
                  <Badge className="bg-slate-100 text-slate-700 border-0 capitalize">
                    Priority: {String(viewingNotice.priority)}
                  </Badge>
                )}
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 whitespace-pre-wrap text-slate-700 dark:text-slate-300 leading-relaxed">
                {String(
                  viewingNotice.message || viewingNotice.content || viewingNotice.body || "—"
                )}
              </div>
              <div className="text-[11px] text-slate-400 flex justify-between">
                <span>
                  Created:{" "}
                  {viewingNotice.created_at
                    ? new Date(String(viewingNotice.created_at)).toLocaleString()
                    : "—"}
                </span>
                <span>ID: {String(viewingNotice.id || viewingNotice._id || "—")}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

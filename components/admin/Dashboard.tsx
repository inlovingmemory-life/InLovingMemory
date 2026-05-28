"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Search, LogOut, ExternalLink, Eye, EyeOff, Trash2, ChevronLeft, ChevronRight, Pencil } from "lucide-react"
import MemorialEditPanel from "./MemorialEditPanel"

type Memorial = {
  id: string
  slug: string
  deceased_name: string
  contact_email: string
  visibility: string
  payment_status: string
  plan: string
  is_hidden: boolean
  created_at: string
}

type Report = {
  id: string
  memorial_id: string
  reported_content_type: string
  reported_content_id: string
  reason: string
  reporter_email: string
  status: string
  created_at: string
  memorials: { deceased_name: string; slug: string } | null
}

type FlowerOrder = {
  id: string
  sender_name: string
  sender_email: string
  card_message: string
  flower_type_preference: string
  amount_paid: number
  status: string
  created_at: string
  memorials: { deceased_name: string; slug: string } | null
}

type Tab = "memorials" | "reports" | "flowers"

const baseUrl = typeof window !== "undefined" ? window.location.origin : ""

export default function AdminDashboard() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>("memorials")
  const [memorials, setMemorials] = useState<Memorial[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [reports, setReports] = useState<Report[]>([])
  const [flowers, setFlowers] = useState<FlowerOrder[]>([])
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [storageWarning, setStorageWarning] = useState<{ usagePercent: number; estimatedMB: number; limitMB: number } | null>(null)

  const perPage = 20

  const fetchMemorials = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/admin/memorials?page=${page}&search=${encodeURIComponent(search)}`)
    const data = await res.json()
    setMemorials(data.memorials || [])
    setTotal(data.total || 0)
    setLoading(false)
  }, [page, search])

  const fetchReports = useCallback(async () => {
    const res = await fetch("/api/admin/reports?status=open")
    const data = await res.json()
    setReports(data.reports || [])
  }, [])

  const fetchFlowers = useCallback(async () => {
    const res = await fetch("/api/admin/flowers")
    const data = await res.json()
    setFlowers(data.orders || [])
  }, [])

  useEffect(() => {
    if (tab === "memorials") fetchMemorials()
    if (tab === "reports") fetchReports()
    if (tab === "flowers") fetchFlowers()
  }, [tab, fetchMemorials, fetchReports, fetchFlowers])

  // Check storage once on mount
  useEffect(() => {
    fetch("/api/admin/storage").then((r) => r.json()).then((data) => {
      if (data.warning) setStorageWarning(data)
    }).catch(() => {})
  }, [])

  async function toggleHidden(id: string, current: boolean) {
    await fetch("/api/admin/memorials", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, is_hidden: !current }),
    })
    fetchMemorials()
  }

  async function deleteMemorial(id: string, name: string) {
    if (!confirm(`Delete the memorial for ${name}? This cannot be undone.`)) return
    await fetch(`/api/admin/memorials?id=${id}`, { method: "DELETE" })
    fetchMemorials()
  }

  async function resolveReport(id: string) {
    await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "resolved" }),
    })
    fetchReports()
  }

  async function fulfillFlower(id: string) {
    await fetch("/api/admin/flowers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "fulfilled" }),
    })
    fetchFlowers()
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" })
    router.push("/admin/login")
  }

  const totalPages = Math.ceil(total / perPage)

  return (
    <div className="min-h-screen bg-[#f9f9f9]">
      <MemorialEditPanel
        memorialId={editingId}
        onClose={() => setEditingId(null)}
        onSaved={fetchMemorials}
      />
      {/* Header */}
      <header className="bg-white border-b border-[#e5e5e5] px-6 py-4 flex items-center justify-between">
        <span className="font-sans font-semibold text-sm">InLovingMemory Admin</span>
        <button
          onClick={logout}
          className="flex items-center gap-1.5 font-sans text-xs text-[#888] hover:text-[#1a1a1a] transition-colors"
        >
          <LogOut size={13} /> Sign out
        </button>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {storageWarning && (
          <div className="mb-6 bg-amber-50 border border-amber-200 px-5 py-3 flex items-center justify-between gap-4">
            <p className="font-sans text-sm text-amber-800">
              ⚠ Storage usage is at approximately <strong>{storageWarning.usagePercent}%</strong> ({storageWarning.estimatedMB} MB of {storageWarning.limitMB} MB estimated). Consider upgrading your Supabase plan.
            </p>
            <button onClick={() => setStorageWarning(null)} className="font-sans text-xs text-amber-600 hover:text-amber-900 flex-shrink-0">
              Dismiss
            </button>
          </div>
        )}
        {/* Tabs */}
        <div className="flex gap-1 mb-8 border-b border-[#e5e5e5]">
          {(["memorials", "reports", "flowers"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`font-sans text-sm px-4 py-2.5 capitalize transition-colors border-b-2 -mb-px ${
                tab === t
                  ? "border-[#1a1a1a] text-[#1a1a1a]"
                  : "border-transparent text-[#888] hover:text-[#1a1a1a]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Memorials tab */}
        {tab === "memorials" && (
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="relative flex-1 max-w-sm">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#aaa]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                  placeholder="Search by name or email…"
                  className="w-full pl-9 pr-4 py-2 border border-[#d4d4d4] text-sm font-sans focus:outline-none focus:border-[#1a1a1a]"
                />
              </div>
              <span className="font-sans text-xs text-[#888]">{total} total</span>
            </div>

            <div className="bg-white border border-[#e5e5e5] overflow-x-auto">
              <table className="w-full text-sm font-sans">
                <thead>
                  <tr className="border-b border-[#e5e5e5] text-xs text-[#888] text-left">
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Contact</th>
                    <th className="px-4 py-3 font-medium">Plan</th>
                    <th className="px-4 py-3 font-medium">Visibility</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Created</th>
                    <th className="px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0]">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-[#aaa] text-xs">
                        Loading…
                      </td>
                    </tr>
                  ) : memorials.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-[#aaa] text-xs">
                        No memorials found.
                      </td>
                    </tr>
                  ) : (
                    memorials.map((m) => (
                      <tr key={m.id} className={m.is_hidden ? "opacity-50" : ""}>
                        <td className="px-4 py-3">
                          <a
                            href={`/${m.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium hover:underline flex items-center gap-1"
                          >
                            {m.deceased_name}
                            <ExternalLink size={11} className="text-[#aaa]" />
                          </a>
                        </td>
                        <td className="px-4 py-3 text-[#888]">{m.contact_email}</td>
                        <td className="px-4 py-3 text-[#888] capitalize">{m.plan || "—"}</td>
                        <td className="px-4 py-3 text-[#888] capitalize">{m.visibility}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 ${
                            m.payment_status === "active"
                              ? "bg-green-50 text-green-700"
                              : "bg-[#f5f5f5] text-[#888]"
                          }`}>
                            {m.payment_status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#888] text-xs">
                          {new Date(m.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => setEditingId(m.id)}
                              title="Edit"
                              className="text-[#888] hover:text-[#1a1a1a] transition-colors"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => toggleHidden(m.id, m.is_hidden)}
                              title={m.is_hidden ? "Show" : "Hide"}
                              className="text-[#888] hover:text-[#1a1a1a] transition-colors"
                            >
                              {m.is_hidden ? <Eye size={14} /> : <EyeOff size={14} />}
                            </button>
                            <button
                              onClick={() => deleteMemorial(m.id, m.deceased_name)}
                              title="Delete"
                              className="text-[#888] hover:text-red-500 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-5">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="text-[#888] hover:text-[#1a1a1a] disabled:opacity-30 transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="font-sans text-xs text-[#888]">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="text-[#888] hover:text-[#1a1a1a] disabled:opacity-30 transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Reports tab */}
        {tab === "reports" && (
          <div>
            <h2 className="font-sans text-sm font-medium mb-5">Open reports ({reports.length})</h2>
            {reports.length === 0 ? (
              <p className="font-sans text-sm text-[#888]">No open reports.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {reports.map((r) => (
                  <div key={r.id} className="bg-white border border-[#e5e5e5] p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-sans text-sm font-medium">
                          {r.memorials?.deceased_name || "Unknown memorial"}
                          {r.memorials?.slug && (
                            <a
                              href={`/${r.memorials.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ml-2 text-[#888] hover:text-[#1a1a1a]"
                            >
                              <ExternalLink size={12} className="inline" />
                            </a>
                          )}
                        </p>
                        <p className="font-sans text-xs text-[#888] mt-1">
                          {r.reported_content_type} · {new Date(r.created_at).toLocaleDateString()}
                        </p>
                        {r.reason && (
                          <p className="font-sans text-xs text-[#555] mt-2">Reason: {r.reason}</p>
                        )}
                        {r.reporter_email && (
                          <p className="font-sans text-xs text-[#888]">From: {r.reporter_email}</p>
                        )}
                      </div>
                      <button
                        onClick={() => resolveReport(r.id)}
                        className="font-sans text-xs border border-[#d4d4d4] px-3 py-1.5 hover:border-[#1a1a1a] transition-colors flex-shrink-0"
                      >
                        Resolve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Flowers tab */}
        {tab === "flowers" && (
          <div>
            <h2 className="font-sans text-sm font-medium mb-5">Flower orders ({flowers.length})</h2>
            {flowers.length === 0 ? (
              <p className="font-sans text-sm text-[#888]">No flower orders.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {flowers.map((f) => (
                  <div key={f.id} className="bg-white border border-[#e5e5e5] p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-sans text-sm font-medium">
                          {f.memorials?.deceased_name || "Unknown"} — from {f.sender_name}
                        </p>
                        <p className="font-sans text-xs text-[#888] mt-1">
                          ${(f.amount_paid / 100).toFixed(2)} ·{" "}
                          {f.flower_type_preference || "No preference"} ·{" "}
                          {new Date(f.created_at).toLocaleDateString()}
                        </p>
                        <p className="font-sans text-xs text-[#888]">{f.sender_email}</p>
                        {f.card_message && (
                          <p className="font-sans text-xs text-[#555] mt-2 italic">&ldquo;{f.card_message}&rdquo;</p>
                        )}
                        <span className={`inline-block mt-2 font-sans text-xs px-2 py-0.5 ${
                          f.status === "fulfilled"
                            ? "bg-green-50 text-green-700"
                            : "bg-yellow-50 text-yellow-700"
                        }`}>
                          {f.status}
                        </span>
                      </div>
                      {f.status === "new" && (
                        <button
                          onClick={() => fulfillFlower(f.id)}
                          className="font-sans text-xs border border-[#d4d4d4] px-3 py-1.5 hover:border-[#1a1a1a] transition-colors flex-shrink-0"
                        >
                          Mark fulfilled
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

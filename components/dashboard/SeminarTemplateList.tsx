'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import DeleteConfirmModal from './DeleteConfirmModal'

interface Template {
  id: string
  name: string
  level: string | null
  category: string | null
  location: string | null
  ticketOptionsJson: string
  updatedAt: Date
}

const CATEGORY_LABELS: Record<string, string> = {
  trager: 'Trager® Certification',
  somatic: 'Somatic / Movement',
  other: 'Other',
}

function ticketCount(ticketOptionsJson: string): number {
  try {
    const arr = JSON.parse(ticketOptionsJson)
    return Array.isArray(arr) ? arr.length : 0
  } catch {
    return 0
  }
}

export default function SeminarTemplateList({ templates }: { templates: Template[] }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [deleteTarget, setDeleteTarget] = useState<Template | null>(null)
  const [deleting, setDeleting] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return templates.filter((t) => {
      const matchesSearch = !q || t.name.toLowerCase().includes(q) || (t.level ?? '').toLowerCase().includes(q)
      const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter
      return matchesSearch && matchesCategory
    })
  }, [templates, search, categoryFilter])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/seminar-templates/${deleteTarget.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setDeleteTarget(null)
      router.refresh()
    } catch {
      // leave modal open; user can retry
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <div className="dash-toolbar">
        <input
          type="search"
          placeholder="Search by name or level…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="dash-input"
          style={{ flex: '1 1 220px', minWidth: '180px' }}
        />
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="dash-select">
          <option value="all">All Categories</option>
          <option value="trager">Trager® Certification</option>
          <option value="somatic">Somatic / Movement</option>
          <option value="other">Other</option>
        </select>
        <span className="dash-toolbar-count">{filtered.length} of {templates.length}</span>
      </div>

      <div className="dash-card">
        {filtered.length === 0 ? (
          <div className="dash-empty">
            <p className="title">
              {templates.length === 0
                ? 'No templates yet. Create one, or save an existing workshop as a template.'
                : 'No templates match your filters.'}
            </p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  {['Name', 'Level', 'Category', 'Default Location', 'Tickets', 'Updated', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <td data-label="Name">
                      <div className="primary-cell">{t.name}</div>
                    </td>
                    <td data-label="Level">{t.level ?? <span style={{ color: '#B7BFC4' }}>—</span>}</td>
                    <td data-label="Category">
                      {t.category ? (CATEGORY_LABELS[t.category] ?? t.category) : <span style={{ color: '#B7BFC4' }}>—</span>}
                    </td>
                    <td data-label="Default Location">{t.location ?? <span style={{ color: '#B7BFC4' }}>—</span>}</td>
                    <td data-label="Tickets" style={{ textAlign: 'center' }}>{ticketCount(t.ticketOptionsJson)}</td>
                    <td data-label="Updated" style={{ whiteSpace: 'nowrap', fontSize: '12px' }}>
                      {new Date(t.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td data-label="Actions">
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <Link
                          href={`/dashboard/seminars/new?template=${t.id}`}
                          className="dash-btn dash-btn-primary dash-btn-sm"
                        >
                          Use Template
                        </Link>
                        <Link href={`/dashboard/templates/${t.id}/edit`} className="dash-btn dash-btn-outline dash-btn-sm">
                          Edit
                        </Link>
                        <button onClick={() => setDeleteTarget(t)} className="dash-btn dash-btn-danger dash-btn-sm">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {deleteTarget && (
        <DeleteConfirmModal
          title="Delete this template?"
          message={`This will permanently delete the "${deleteTarget.name}" template. Workshops already created from it are not affected.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          confirming={deleting}
        />
      )}
    </>
  )
}

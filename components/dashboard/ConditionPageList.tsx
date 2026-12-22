'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import DeleteConfirmModal from './DeleteConfirmModal'

interface ConditionPage {
  id: string
  name: string
  slug: string
  description: string
  sortOrder: number
  section1Title: string | null
  section2Title: string | null
  section3Title: string | null
  section4Title: string | null
  updatedAt: Date
}

function filledSectionCount(page: ConditionPage): number {
  return [page.section1Title, page.section2Title, page.section3Title, page.section4Title].filter(Boolean).length
}

export default function ConditionPageList({ pages }: { pages: ConditionPage[] }) {
  const router = useRouter()
  const [deleteTarget, setDeleteTarget] = useState<ConditionPage | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/condition-pages/${deleteTarget.id}`, { method: 'DELETE' })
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
      <div className="dash-card">
        {pages.length === 0 ? (
          <div className="dash-empty">
            <p className="title">No condition pages yet.</p>
            <p>Add one to show a card on the Manual Therapy page with its own detail page.</p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  {['Name', 'URL', 'Sections Filled', 'Updated', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pages.map((p) => (
                  <tr key={p.id}>
                    <td data-label="Name">
                      <div className="primary-cell">{p.name}</div>
                      <div style={{ fontSize: '11px', color: '#8a9299' }}>{p.description}</div>
                    </td>
                    <td data-label="URL" style={{ whiteSpace: 'nowrap' }}>
                      <a
                        href={`/manual-therapy/conditions/${p.slug}`}
                        target="_blank"
                        rel="noopener"
                        className="cell-link"
                        style={{ fontFamily: 'monospace', fontSize: '12px' }}
                      >
                        /conditions/{p.slug}
                      </a>
                    </td>
                    <td data-label="Sections Filled" style={{ textAlign: 'center' }}>
                      <span className={`dash-badge ${filledSectionCount(p) > 0 ? 'dash-badge-success' : 'dash-badge-warning'}`}>
                        {filledSectionCount(p)} / 4
                      </span>
                    </td>
                    <td data-label="Updated" style={{ whiteSpace: 'nowrap', fontSize: '12px' }}>
                      {new Date(p.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td data-label="Actions">
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <Link href={`/dashboard/conditions/${p.id}/edit`} className="dash-btn dash-btn-outline dash-btn-sm">
                          Edit
                        </Link>
                        <button onClick={() => setDeleteTarget(p)} className="dash-btn dash-btn-danger dash-btn-sm">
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
          title="Delete this condition page?"
          message={`This removes "${deleteTarget.name}" from the Manual Therapy page and takes its detail page offline.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          confirming={deleting}
        />
      )}
    </>
  )
}

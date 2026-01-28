import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import type { Project, TaskSummary } from '../types'
import { TaskForm } from '../components/TaskForm'

const cardStyle: React.CSSProperties = {
  background: 'var(--surface)',
  borderRadius: 'var(--radius)',
  border: '1px solid var(--border)',
  padding: '1rem 1.25rem',
  marginBottom: '0.75rem',
}

const statusColor: Record<string, string> = {
  TODO: 'var(--text-muted)',
  IN_PROGRESS: 'var(--accent)',
  IN_REVIEW: 'var(--warning)',
  DONE: 'var(--success)',
}

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const id = Number(projectId)
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)

  const refresh = () => {
    if (Number.isNaN(id)) return
    setLoading(true)
    api.projects
      .get(id)
      .then(setProject)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    refresh()
  }, [id])

  if (Number.isNaN(id)) return <p style={{ color: 'var(--danger)' }}>Invalid project ID.</p>
  if (loading && !project) return <p style={{ color: 'var(--text-muted)' }}>Loading…</p>
  if (error && !project) return <p style={{ color: 'var(--danger)' }}>Error: {error}</p>
  if (!project) return null

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" style={{ fontSize: '0.9rem', marginBottom: '0.5rem', display: 'inline-block' }}>
          ← Back to projects
        </Link>
        <h1 style={{ marginTop: 0, marginBottom: '0.25rem' }}>{project.name}</h1>
        {project.description && (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>{project.description}</p>
        )}
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
          Owner: {project.owner.name}
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Tasks</h2>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          style={{
            background: 'var(--accent)',
            color: 'var(--bg)',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: 'var(--radius)',
            fontWeight: 600,
          }}
        >
          {showForm ? 'Cancel' : 'New task'}
        </button>
      </div>

      {showForm && (
        <TaskForm
          projectId={project.id}
          onSuccess={() => {
            setShowForm(false)
            refresh()
          }}
          onCancel={() => setShowForm(false)}
        />
      )}

      {project.tasks.length === 0 && !showForm ? (
        <p style={{ color: 'var(--text-muted)' }}>No tasks yet. Create one above.</p>
      ) : (
        <div>
          {(project.tasks as TaskSummary[]).map((t) => (
            <Link
              key={t.id}
              to={`/tasks/${t.id}`}
              style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
            >
              <div
                style={cardStyle}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--surface-hover)'
                  e.currentTarget.style.borderColor = 'var(--accent)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'var(--surface)'
                  e.currentTarget.style.borderColor = 'var(--border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{t.title}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      {t.priority} · {t.assigneeName || 'Unassigned'}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.8rem',
                      padding: '0.2rem 0.5rem',
                      borderRadius: 4,
                      background: 'var(--surface-hover)',
                      color: statusColor[t.status] || 'var(--text-muted)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {t.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import type { ProjectSummary, User } from '../types'

const cardStyle: React.CSSProperties = {
  background: 'var(--surface)',
  borderRadius: 'var(--radius)',
  border: '1px solid var(--border)',
  padding: '1.25rem',
  marginBottom: '1rem',
  transition: 'background 0.15s, border-color 0.15s',
}

export function ProjectListPage() {
  const [projects, setProjects] = useState<ProjectSummary[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [ownerId, setOwnerId] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const refresh = () => {
    api.projects.list().then(setProjects).catch((e) => setError(e.message))
  }

  useEffect(() => {
    Promise.all([api.projects.list(), api.users.list()])
      .then(([p, u]) => {
        setProjects(p)
        setUsers(u)
        if (u.length > 0 && !ownerId) setOwnerId(u[0].id)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const createProject = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !ownerId) return
    setSubmitting(true)
    api.projects
      .create({ name: name.trim(), description: description.trim() || undefined, ownerId })
      .then(() => {
        setError(null)
        setShowForm(false)
        setName('')
        setDescription('')
        refresh()
      })
      .catch((e) => setError(e.message))
      .finally(() => setSubmitting(false))
  }

  if (loading) return <p style={{ color: 'var(--text-muted)' }}>Loading projects…</p>
  if (error) return <p style={{ color: 'var(--danger)' }}>Error: {error}</p>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ margin: 0 }}>Projects</h1>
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
          {showForm ? 'Cancel' : 'New project'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={createProject}
          style={{
            marginBottom: '1.5rem',
            padding: '1.25rem',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            maxWidth: 480,
          }}
        >
          <h3 style={{ margin: 0, fontSize: '1rem' }}>New project</h3>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Project name"
              style={{
                padding: '0.6rem',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: 4,
                color: 'var(--text)',
              }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            Description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              rows={2}
              style={{
                padding: '0.6rem',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: 4,
                color: 'var(--text)',
                resize: 'vertical',
              }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            Owner
            <select
              value={ownerId ?? ''}
              onChange={(e) => setOwnerId(e.target.value ? Number(e.target.value) : null)}
              required
              style={{
                padding: '0.6rem',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: 4,
                color: 'var(--text)',
              }}
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </label>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="submit"
              disabled={submitting || !name.trim()}
              style={{
                background: 'var(--accent)',
                color: 'var(--bg)',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius)',
                fontWeight: 600,
              }}
            >
              {submitting ? 'Creating…' : 'Create'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              style={{
                background: 'transparent',
                color: 'var(--text-muted)',
                border: '1px solid var(--border)',
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius)',
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {projects.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>No projects yet. Create one above or start the backend to seed data.</p>
      ) : (
        <div>
          {projects.map((p) => (
            <Link
              key={p.id}
              to={`/projects/${p.id}`}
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
                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{p.name}</div>
                {p.description && (
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{p.description}</div>
                )}
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  Owner: {p.ownerName}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

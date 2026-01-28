import { useState, useEffect } from 'react'
import { api } from '../api'
import type { User } from '../types'

interface TaskFormProps {
  projectId: number
  onSuccess: () => void
  onCancel: () => void
}

export function TaskForm({ projectId, onSuccess, onCancel }: TaskFormProps) {
  const [users, setUsers] = useState<User[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('MEDIUM')
  const [assigneeId, setAssigneeId] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.users.list().then(setUsers)
  }, [])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSubmitting(true)
    setError(null)
    api.tasks
      .create({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        projectId,
        assigneeId: assigneeId ?? undefined,
      })
      .then(onSuccess)
      .catch((e) => {
        setError(e.message)
        setSubmitting(false)
      })
  }

  return (
    <form
      onSubmit={submit}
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
      <h3 style={{ margin: 0, fontSize: '1rem' }}>New task</h3>
      {error && <p style={{ color: 'var(--danger)', margin: 0, fontSize: '0.9rem' }}>{error}</p>}
      <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="Task title"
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
          rows={3}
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
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          Priority
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            style={{
              padding: '0.6rem',
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              borderRadius: 4,
              color: 'var(--text)',
            }}
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          Assignee
          <select
            value={assigneeId ?? ''}
            onChange={(e) => setAssigneeId(e.target.value ? Number(e.target.value) : null)}
            style={{
              padding: '0.6rem',
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              borderRadius: 4,
              color: 'var(--text)',
              minWidth: 140,
            }}
          >
            <option value="">Unassigned</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button
          type="submit"
          disabled={submitting || !title.trim()}
          style={{
            background: 'var(--accent)',
            color: 'var(--bg)',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: 'var(--radius)',
            fontWeight: 600,
          }}
        >
          {submitting ? 'Creating…' : 'Create task'}
        </button>
        <button
          type="button"
          onClick={onCancel}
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
  )
}

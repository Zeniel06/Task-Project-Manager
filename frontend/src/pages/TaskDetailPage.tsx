import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import type { Task, User } from '../types'

const statusOptions = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']

export function TaskDetailPage() {
  const { taskId } = useParams<{ taskId: string }>()
  const id = Number(taskId)
  const [task, setTask] = useState<Task | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [commentText, setCommentText] = useState('')
  const [commentAuthorId, setCommentAuthorId] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const refresh = () => {
    if (Number.isNaN(id)) return
    setLoading(true)
    Promise.all([api.tasks.get(id), api.users.list()])
      .then(([t, u]) => {
        setTask(t)
        setUsers(u)
        if (u.length > 0 && !commentAuthorId) setCommentAuthorId(u[0].id)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    refresh()
  }, [id])

  const updateStatus = (status: string) => {
    if (!task) return
    setSubmitting(true)
    api.tasks
      .updateStatus(task.id, status)
      .then(setTask)
      .catch((e) => setError(e.message))
      .finally(() => setSubmitting(false))
  }

  const addComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim() || !commentAuthorId) return
    setSubmitting(true)
    api.comments
      .create(id, { text: commentText.trim(), authorId: commentAuthorId })
      .then(() => {
        setCommentText('')
        refresh()
      })
      .catch((e) => setError(e.message))
      .finally(() => setSubmitting(false))
  }

  if (Number.isNaN(id)) return <p style={{ color: 'var(--danger)' }}>Invalid task ID.</p>
  if (loading && !task) return <p style={{ color: 'var(--text-muted)' }}>Loading…</p>
  if (error && !task) return <p style={{ color: 'var(--danger)' }}>Error: {error}</p>
  if (!task) return null

  return (
    <div>
      <Link to={`/projects/${task.projectId}`} style={{ fontSize: '0.9rem', marginBottom: '0.5rem', display: 'inline-block' }}>
        ← Back to {task.projectName}
      </Link>
      <div
        style={{
          background: 'var(--surface)',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border)',
          padding: '1.5rem',
          marginTop: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <h1 style={{ marginTop: 0, marginBottom: '0.5rem' }}>{task.title}</h1>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          {task.priority} · {task.assignee ? task.assignee.name : 'Unassigned'} · {task.projectName}
        </div>
        {task.description && (
          <p style={{ marginBottom: '1rem', whiteSpace: 'pre-wrap' }}>{task.description}</p>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '0.9rem' }}>
            Status:
            <select
              value={task.status}
              onChange={(e) => updateStatus(e.target.value)}
              disabled={submitting}
              style={{
                marginLeft: '0.5rem',
                padding: '0.35rem 0.6rem',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: 4,
                color: 'var(--text)',
              }}
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s.replace('_', ' ')}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>Comments</h2>
      <form
        onSubmit={addComment}
        style={{
          marginBottom: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          maxWidth: 400,
        }}
      >
        <textarea
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Add a comment…"
          rows={3}
          style={{
            padding: '0.75rem',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            color: 'var(--text)',
            resize: 'vertical',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <label style={{ fontSize: '0.9rem' }}>
            As:
            <select
              value={commentAuthorId ?? ''}
              onChange={(e) => setCommentAuthorId(Number(e.target.value))}
              style={{
                marginLeft: '0.5rem',
                padding: '0.35rem 0.6rem',
                background: 'var(--surface)',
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
          <button
            type="submit"
            disabled={!commentText.trim() || submitting}
            style={{
              background: 'var(--accent)',
              color: 'var(--bg)',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius)',
              fontWeight: 600,
            }}
          >
            Post
          </button>
        </div>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {task.comments.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No comments yet.</p>
        ) : (
          task.comments.map((c) => (
            <div
              key={c.id}
              style={{
                padding: '1rem',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
              }}
            >
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                {c.authorName} · {new Date(c.createdAt).toLocaleString()}
              </div>
              <div style={{ whiteSpace: 'pre-wrap' }}>{c.text}</div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

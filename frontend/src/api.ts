const BASE = '/api'

async function req<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...opts?.headers,
    },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { error?: string }).error || res.statusText)
  }
  if (res.status === 204 || res.headers.get('content-length') === '0') {
    return undefined as T
  }
  return res.json()
}

export const api = {
  users: {
    list: () => req<import('./types').User[]>('/users'),
    get: (id: number) => req<import('./types').User>(`/users/${id}`),
    create: (body: { name: string; email: string; role?: string }) =>
      req<import('./types').User>('/users', { method: 'POST', body: JSON.stringify(body) }),
  },
  projects: {
    list: (ownerId?: number) =>
      req<import('./types').ProjectSummary[]>(ownerId ? `/projects?ownerId=${ownerId}` : '/projects'),
    get: (id: number) => req<import('./types').Project>(`/projects/${id}`),
    create: (body: { name: string; description?: string; ownerId: number }) =>
      req<import('./types').Project>('/projects', { method: 'POST', body: JSON.stringify(body) }),
    tasks: (id: number, status?: string) =>
      req<import('./types').TaskSummary[]>(
        status ? `/projects/${id}/tasks?status=${status}` : `/projects/${id}/tasks`
      ),
  },
  tasks: {
    list: (projectId: number, status?: string) =>
      req<import('./types').TaskSummary[]>(
        status ? `/tasks?projectId=${projectId}&status=${status}` : `/tasks?projectId=${projectId}`
      ),
    get: (id: number) => req<import('./types').Task>(`/tasks/${id}`),
    create: (body: {
      title: string
      description?: string
      status?: string
      priority?: string
      dueDate?: string | null
      projectId: number
      assigneeId?: number | null
    }) => req<import('./types').Task>('/tasks', { method: 'POST', body: JSON.stringify(body) }),
    updateStatus: (id: number, status: string) =>
      req<import('./types').Task>(`/tasks/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    update: (id: number, body: Partial<{ title: string; description: string; status: string; priority: string; dueDate: string | null; assigneeId: number | null }>) =>
      req<import('./types').Task>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  },
  comments: {
    list: (taskId: number) => req<import('./types').Comment[]>(`/tasks/${taskId}/comments`),
    create: (taskId: number, body: { text: string; authorId: number }) =>
      req<import('./types').Comment>(`/tasks/${taskId}/comments`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },
}

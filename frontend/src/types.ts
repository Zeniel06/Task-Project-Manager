export interface User {
  id: number
  name: string
  email: string
  role: string
}

export interface ProjectSummary {
  id: number
  name: string
  description: string | null
  ownerId: number
  ownerName: string
}

export interface Project extends ProjectSummary {
  owner: User
  tasks: TaskSummary[]
}

export interface TaskSummary {
  id: number
  title: string
  status: string
  priority: string
  dueDate: string | null
  assigneeId: number | null
  assigneeName: string | null
}

export interface Task {
  id: number
  title: string
  description: string | null
  status: string
  priority: string
  dueDate: string | null
  projectId: number
  projectName: string
  assignee: User | null
  comments: Comment[]
  createdAt: string
  updatedAt: string
}

export interface Comment {
  id: number
  text: string
  authorId: number
  authorName: string
  createdAt: string
}

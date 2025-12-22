// YYO Agent AI - Database Types
// أنواع قاعدة البيانات لنظام إدارة المؤسسات الذكي

import { Prisma } from '@prisma/client'

// ================================
// User Types
// ================================

export type UserWithRoles = Prisma.UserGetPayload<{
  include: {
    roles: {
      include: {
        role: true
        department: true
      }
    }
    departments: {
      include: {
        department: true
      }
    }
  }
}>

export type UserProfile = Prisma.UserGetPayload<{
  select: {
    id: true
    email: true
    username: true
    firstName: true
    lastName: true
    avatar: true
    phone: true
    language: true
    theme: true
    timezone: true
    isActive: true
    lastLogin: true
    createdAt: true
  }
}>

// ================================
// Department Types
// ================================

export type DepartmentWithUsers = Prisma.DepartmentGetPayload<{
  include: {
    users: {
      include: {
        user: {
          select: {
            id: true
            firstName: true
            lastName: true
            email: true
            avatar: true
          }
        }
      }
    }
    parent: true
    children: true
  }
}>

export type DepartmentHierarchy = Prisma.DepartmentGetPayload<{
  include: {
    parent: true
    children: {
      include: {
        children: true
      }
    }
  }
}>

// ================================
// Task Types
// ================================

export type TaskWithDetails = Prisma.TaskGetPayload<{
  include: {
    createdBy: {
      select: {
        id: true
        firstName: true
        lastName: true
        avatar: true
      }
    }
    assignedTo: {
      select: {
        id: true
        firstName: true
        lastName: true
        avatar: true
      }
    }
    department: {
      select: {
        id: true
        name: true
        nameAr: true
        nameEn: true
        color: true
      }
    }
    workflow: {
      select: {
        id: true
        name: true
        nameAr: true
        nameEn: true
      }
    }
    parentTask: {
      select: {
        id: true
        title: true
        titleAr: true
        titleEn: true
      }
    }
    subTasks: {
      select: {
        id: true
        title: true
        titleAr: true
        titleEn: true
        status: true
        progress: true
      }
    }
    comments: {
      include: {
        user: {
          select: {
            id: true
            firstName: true
            lastName: true
            avatar: true
          }
        }
      }
      orderBy: {
        createdAt: 'desc'
      }
    }
  }
}>

export type TaskSummary = Prisma.TaskGetPayload<{
  select: {
    id: true
    title: true
    titleAr: true
    titleEn: true
    status: true
    priority: true
    progress: true
    dueDate: true
    createdAt: true
    assignedTo: {
      select: {
        id: true
        firstName: true
        lastName: true
        avatar: true
      }
    }
    department: {
      select: {
        id: true
        name: true
        nameAr: true
        nameEn: true
        color: true
      }
    }
  }
}>

// ================================
// Workflow Types
// ================================

export type WorkflowWithSteps = Prisma.WorkflowGetPayload<{
  include: {
    steps: {
      orderBy: {
        order: 'asc'
      }
    }
    department: {
      select: {
        id: true
        name: true
        nameAr: true
        nameEn: true
      }
    }
  }
}>

export type WorkflowExecution = {
  workflowId: string
  taskId: string
  currentStepId: string
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'
  startedAt: Date
  completedAt?: Date
  steps: WorkflowStepExecution[]
}

export type WorkflowStepExecution = {
  stepId: string
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED' | 'FAILED'
  assignedToId?: string
  startedAt?: Date
  completedAt?: Date
  notes?: string
}

// ================================
// Report Types
// ================================

export type ReportWithExecutions = Prisma.ReportGetPayload<{
  include: {
    department: {
      select: {
        id: true
        name: true
        nameAr: true
        nameEn: true
      }
    }
    executions: {
      orderBy: {
        startedAt: 'desc'
      }
      take: 10
    }
  }
}>

export type ReportData = {
  headers: string[]
  rows: any[][]
  summary?: {
    totalRows: number
    totalColumns: number
    generatedAt: Date
    executionTime: number
  }
}

// ================================
// AI Types
// ================================

export type AIConversationWithMessages = Prisma.AIConversationGetPayload<{
  include: {
    provider: {
      select: {
        id: true
        name: true
        displayName: true
        type: true
      }
    }
    messages: {
      orderBy: {
        createdAt: 'asc'
      }
    }
  }
}>

export type AIProviderConfig = {
  endpoint?: string
  apiKey: string
  model?: string
  temperature?: number
  maxTokens?: number
  timeout?: number
  retries?: number
}

// ================================
// Analytics Types
// ================================

export type DepartmentAnalytics = {
  departmentId: string
  departmentName: string
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  overdueTasks: number
  averageCompletionTime: number
  userCount: number
  activeUsers: number
  productivity: number // percentage
}

export type UserAnalytics = {
  userId: string
  userName: string
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  overdueTasks: number
  averageCompletionTime: number
  productivity: number
  lastActivity: Date
}

export type TaskAnalytics = {
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  inProgressTasks: number
  overdueTasks: number
  averageCompletionTime: number
  tasksByPriority: {
    low: number
    medium: number
    high: number
    urgent: number
    critical: number
  }
  tasksByDepartment: {
    departmentId: string
    departmentName: string
    count: number
  }[]
}

// ================================
// Notification Types
// ================================

export type NotificationWithMetadata = Prisma.NotificationGetPayload<{
  select: {
    id: true
    title: true
    titleAr: true
    titleEn: true
    message: true
    messageAr: true
    messageEn: true
    type: true
    priority: true
    isRead: true
    readAt: true
    actionUrl: true
    actionData: true
    createdAt: true
    expiresAt: true
  }
}>

// ================================
// Search Types
// ================================

export type SearchResult = {
  type: 'user' | 'task' | 'department' | 'report' | 'workflow'
  id: string
  title: string
  subtitle?: string
  description?: string
  url: string
  metadata?: any
}

export type SearchFilters = {
  type?: string[]
  departmentId?: string
  userId?: string
  status?: string[]
  priority?: string[]
  dateFrom?: Date
  dateTo?: Date
  tags?: string[]
}

// ================================
// API Response Types
// ================================

export type ApiResponse<T = any> = {
  success: boolean
  data?: T
  error?: string
  message?: string
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export type PaginationParams = {
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// ================================
// Form Types
// ================================

export type CreateTaskForm = {
  title: string
  titleAr?: string
  titleEn?: string
  description?: string
  descriptionAr?: string
  descriptionEn?: string
  type: string
  priority: string
  assignedToId?: string
  departmentId?: string
  dueDate?: Date
  estimatedHours?: number
  tags?: string[]
  workflowId?: string
}

export type UpdateTaskForm = Partial<CreateTaskForm> & {
  status?: string
  progress?: number
  actualHours?: number
}

export type CreateUserForm = {
  email: string
  username?: string
  firstName: string
  lastName: string
  phone?: string
  password: string
  language: 'AR' | 'EN'
  departmentIds: string[]
  roleIds: string[]
}

export type UpdateUserForm = Partial<Omit<CreateUserForm, 'password'>> & {
  isActive?: boolean
}

// ================================
// Dashboard Types
// ================================

export type DashboardStats = {
  totalUsers: number
  activeUsers: number
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  overdueTasks: number
  totalDepartments: number
  activeDepartments: number
  recentActivity: {
    type: string
    message: string
    timestamp: Date
    userId?: string
    userName?: string
  }[]
}

export type DepartmentDashboard = {
  department: {
    id: string
    name: string
    nameAr: string
    nameEn: string
    color: string
  }
  stats: {
    totalUsers: number
    activeUsers: number
    totalTasks: number
    completedTasks: number
    pendingTasks: number
    overdueTasks: number
    productivity: number
  }
  recentTasks: TaskSummary[]
  topPerformers: {
    userId: string
    userName: string
    completedTasks: number
    productivity: number
  }[]
}

// ================================
// Export all types
// ================================

export * from '@prisma/client'

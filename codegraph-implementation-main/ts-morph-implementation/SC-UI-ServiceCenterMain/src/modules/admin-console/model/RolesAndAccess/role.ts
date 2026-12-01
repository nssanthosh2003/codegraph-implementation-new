export interface Role {
  id: string
  name: string
  title: string
  desc: string
  more?: string
  isDefaultRole: boolean
  isActive?: boolean
}

export interface RolePermission {
  id: string
  name: string
  description: string
  enabled: boolean
}

export interface CustomRole {
  id: string
  name: string
  description: string
  permissions: RolePermission[]
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface RoleMapping {
  userId: string
  roleId: string
  assignedAt: Date
  assignedBy: string
}
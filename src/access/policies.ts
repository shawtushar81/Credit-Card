import type { Access, FieldAccess } from 'payload'

export const isAdmin: Access = ({ req: { user } }) => {
  return Boolean(user && (user as { role?: string }).role === 'admin')
}

export const isAdminOrEditor: Access = ({ req: { user } }) => {
  const role = (user as { role?: string } | null)?.role
  return role === 'admin' || role === 'editor'
}

export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if ((user as { role?: string }).role === 'admin') return true
  return {
    id: {
      equals: user.id,
    },
  }
}

export const isAdminField: FieldAccess = ({ req: { user } }) => {
  return Boolean(user && (user as { role?: string }).role === 'admin')
}

export const isAdminOrEditorField: FieldAccess = ({ req: { user } }) => {
  const role = (user as { role?: string } | null)?.role
  return role === 'admin' || role === 'editor'
}

/**
 * Public unauthenticated visitors read ONLY documents with status === 'published'.
 * Authenticated admins & editors read drafts and UNVERIFIED cards.
 */
export const publishedOrStaff: Access = ({ req: { user } }) => {
  const role = (user as { role?: string } | null)?.role
  if (role === 'admin' || role === 'editor') return true
  return {
    status: {
      equals: 'published',
    },
  }
}

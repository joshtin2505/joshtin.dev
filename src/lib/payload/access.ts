import type { Access } from 'payload'

/**
 * Public read access for non-draft collections and globals.
 */
export const publicRead: Access = () => true

/**
 * Allows authenticated users to read all documents (including drafts),
 * while restricting anonymous visitors to published documents only.
 */
export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true
  return {
    _status: {
      equals: 'published',
    },
  }
}

/**
 * Restrict mutations (create, update, delete) to authenticated CMS users
 * (including MCP API keys bound to an authenticated user).
 */
export const authenticatedUser: Access = ({ req: { user } }) => Boolean(user)

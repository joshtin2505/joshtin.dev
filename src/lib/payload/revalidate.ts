import { revalidatePath } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

/**
 * Invalidates Next.js App Router cache for all public portfolio routes.
 * Safe to invoke outside a Next.js request context (e.g., CLI seeds/scripts).
 */
export function revalidatePortfolioRoutes() {
  try {
    revalidatePath('/', 'layout')
    revalidatePath('/curriculum')
    revalidatePath('/blog')
  } catch {
    // Ignore when executed outside Next.js server request context (e.g. tsx seed scripts)
  }
}

export const revalidateCollectionHook: CollectionAfterChangeHook = ({ doc, req }) => {
  if (req?.context?.disableRevalidate) {
    return doc
  }
  revalidatePortfolioRoutes()
  return doc
}

export const revalidateDeleteHook: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (req?.context?.disableRevalidate) {
    return doc
  }
  revalidatePortfolioRoutes()
  return doc
}

export const revalidateGlobalHook: GlobalAfterChangeHook = ({ doc, req }) => {
  if (req?.context?.disableRevalidate) {
    return doc
  }
  revalidatePortfolioRoutes()
  return doc
}

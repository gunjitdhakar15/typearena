export const ACCOUNT_KEY = 'typearena.account.v1'

/**
 * Stable, anonymous identity for a browser. Real login (Google/GitHub/email)
 * can later replace this value without changing the profile data model.
 */
export function getAccountId(): string {
  try {
    const existing = localStorage.getItem(ACCOUNT_KEY)
    if (existing) return existing
    const next = typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
    localStorage.setItem(ACCOUNT_KEY, next)
    return next
  } catch {
    return 'guest'
  }
}

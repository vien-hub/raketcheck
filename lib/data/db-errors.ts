// Turns database errors into sentences for the user. The triggers in docs/database/triggers.sql raise
// SQLSTATE P0001 with a short prefix; anything unknown gets a generic message (never the raw error).

type DbError = { code?: string; message?: string } | null | undefined

const BY_PREFIX: [string, string][] = [
  ['bad status change', 'That change is not allowed for this record any more. Reload the page.'],
  ['booking locked', 'This booking is already closed.'],
  ['report locked', 'This report was already handled.'],
  ['not bookable', 'This worker cannot take bookings right now.'],
  ['invalid schedule', 'Choose a date and time in the future.'],
  ['invalid status', 'That change is not allowed for this record. Reload the page.'],
  ['portfolio full', 'You can have up to 3 portfolio photos. Remove one first.'],
  ['remarks required', 'Enter the reason for rejecting.'],
  ['not submitted', 'The worker has not uploaded both documents yet.'],
  ['unknown target', 'That profile, review or booking no longer exists, or can no longer be reported.'],
  ['locked column', 'That field cannot be changed.'],
]

export function friendlyDbError(error: DbError, fallback = 'Something went wrong. Try again in a moment.'): string {
  if (!error) return fallback
  const message = error.message ?? ''
  if (error.code === 'P0001') {
    for (const [prefix, text] of BY_PREFIX) if (message.startsWith(prefix)) return text
    // "not allowed: <sentence>" carries its own readable reason
    if (message.startsWith('not allowed:')) {
      const reason = message.slice('not allowed:'.length).trim()
      return reason.charAt(0).toUpperCase() + reason.slice(1) + '.'
    }
  }
  if (error.code === '23505') return 'That was already saved.'
  if (error.code === '42501') return 'You do not have permission to do that.'
  return fallback
}

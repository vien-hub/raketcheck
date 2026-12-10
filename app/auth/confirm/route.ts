import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Links from Supabase Auth emails land here. Both link styles work, so the default Supabase email templates
// need no editing:
//   ?code=...                      the default templates ({{ .ConfirmationURL }}, PKCE flow)
//   ?token_hash=...&type=...       custom templates ({{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=...)
// Confirm email (A1): mark the email verified, then send the user to log in.
// Reset password: the recovery session lets the user choose a new password on /update-password
// (the reset request adds ?next=/update-password to the link).
// A bad or used link goes to /login?notice=link-expired.
function go(request: NextRequest, path: string, search = '') {
  const url = request.nextUrl.clone()
  url.pathname = path
  url.search = search
  return NextResponse.redirect(url)
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const code = params.get('code')
  const tokenHash = params.get('token_hash')
  const type = params.get('type')
  const wantsNewPassword = type === 'recovery' || params.get('next') === '/update-password'
  const supabase = await createClient()

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    // Supabase has already verified the email before it redirects here with a code. If the exchange fails
    // (for example the link was opened on another phone), the email is still confirmed; only a password
    // reset needs the session.
    if (error && wantsNewPassword) return go(request, '/login', '?notice=link-expired')
  } else if (tokenHash && (type === 'recovery' || type === 'signup' || type === 'email')) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
    if (error) return go(request, '/login', '?notice=link-expired')
  } else {
    // Supabase sends errors back as ?error=...&error_description=...
    return go(request, '/login', '?notice=link-expired')
  }

  if (wantsNewPassword) return go(request, '/update-password')
  await supabase.auth.signOut()
  return go(request, '/login', '?notice=confirmed')
}

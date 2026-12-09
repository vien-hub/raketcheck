import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Links from Supabase Auth emails land here:
//   type=signup|email -> A1 "Mark email as verified", then sign in (workers continue to A3 after login);
//   type=recovery     -> password reset; the recovery session lets the user choose a new password.
// A bad or used link goes to /login?notice=link-expired.
function go(request: NextRequest, path: string, search = '') {
  const url = request.nextUrl.clone()
  url.pathname = path
  url.search = search
  return NextResponse.redirect(url)
}

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get('token_hash')
  const type = request.nextUrl.searchParams.get('type')
  if (!tokenHash || (type !== 'recovery' && type !== 'signup' && type !== 'email')) {
    return go(request, '/login', '?notice=link-expired')
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
  if (error) return go(request, '/login', '?notice=link-expired')

  if (type === 'recovery') return go(request, '/update-password')
  await supabase.auth.signOut()
  return go(request, '/login', '?notice=confirmed')
}

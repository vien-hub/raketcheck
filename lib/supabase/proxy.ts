import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { isPublicPath, isRole, ROLE_HOME, roleForPath } from '@/lib/auth/roles'
import type { Database } from '@/types/database.types'
import { DEMO_ROLE_COOKIE, isDemoMode } from '@/lib/demo/mode'

// Runs on every page request (see proxy.ts):
//  1. refreshes the Supabase session cookie,
//  2. sends signed-out visitors to /login, remembering the page in ?next= so login can return there,
//  3. sends signed-in users to their own module, never another role's,
//  4. signs out DEACTIVATED and SUSPENDED accounts (A2 Log In).
// The database (RLS) is still the real gatekeeper; this only guides navigation.
export async function updateSession(request: NextRequest) {
  if (isDemoMode()) return demoSession(request)
  let response = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )

  // getUser() asks Supabase Auth to validate the token (do not use getSession() here)
  const { data } = await supabase.auth.getUser()
  const user = data.user
  const { pathname } = request.nextUrl

  const redirectTo = (path: string, search = '') => {
    const url = request.nextUrl.clone()
    url.pathname = path
    url.search = search
    const redirect = NextResponse.redirect(url)
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c))
    return redirect
  }

  if (!user) {
    return isPublicPath(pathname) ? response : redirectTo('/login', nextParam(request))
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, account_status')
    .eq('user_id', user.id)
    .single()

  if (!profile || profile.account_status !== 'ACTIVE' || !isRole(profile.role)) {
    await supabase.auth.signOut()
    return pathname === '/login' ? response : redirectTo('/login', '?notice=inactive')
  }

  const home = ROLE_HOME[profile.role]
  if (pathname === '/' || pathname === '/login' || pathname === '/register') return redirectTo(home)

  const moduleRole = roleForPath(pathname)
  if (moduleRole && moduleRole !== profile.role) return redirectTo(home)

  return response
}

// Preview mode (lib/demo/mode.ts): the chosen sample role lives in a cookie; same routing rules as above.
function demoSession(request: NextRequest) {
  const { pathname } = request.nextUrl
  const role = request.cookies.get(DEMO_ROLE_COOKIE)?.value
  const go = (path: string, search = '') => {
    const url = request.nextUrl.clone()
    url.pathname = path
    url.search = search
    return NextResponse.redirect(url)
  }
  if (!isRole(role)) return isPublicPath(pathname) ? NextResponse.next() : go('/login', nextParam(request))
  const home = ROLE_HOME[role]
  if (pathname === '/login' || pathname === '/register') return go(home)
  const moduleRole = roleForPath(pathname)
  if (moduleRole && moduleRole !== role) return go(home)
  return NextResponse.next()
}

/** "?next=/resident/directory?trade=..." for the page a signed-out visitor asked for (checked again by safeNext). */
function nextParam(request: NextRequest): string {
  const { pathname, search } = request.nextUrl
  return '?next=' + encodeURIComponent(pathname + search)
}

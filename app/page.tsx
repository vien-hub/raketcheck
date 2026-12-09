import Link from 'next/link'
import { Brand } from '@/components/layout/Brand'
import { buttonClass } from '@/components/ui'
import { TRADE_CATEGORIES, TRADE_LABEL } from '@/lib/domain/enums'

// Public landing page. Signed-in users are sent to their module by the proxy.
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-4xl flex-col px-5 py-8">
      <header className="flex items-center justify-between">
        <Brand className="text-lg" />
        <Link href="/login" className={buttonClass('outline')}>
          Sign in
        </Link>
      </header>
      <section className="my-auto py-16">
        <h1 className="max-w-[20ch] text-4xl font-semibold tracking-tight sm:text-5xl">
          Find a barangay-verified worker near you.
        </h1>
        <p className="mt-4 max-w-[60ch] text-muted">
          RaketCheck is a community-verified directory of skilled workers. Every listed worker has a government ID and
          barangay clearance checked by the Livelihood Desk, and every rating comes from a completed booking.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/register" className={buttonClass('primary')}>
            Create an account
          </Link>
          <Link href="/login" className={buttonClass('ghost')}>
            I already have one
          </Link>
        </div>
        <ul className="mt-12 flex flex-wrap gap-2">
          {TRADE_CATEGORIES.map((t) => (
            <li key={t} className="rounded-full bg-accent px-3 py-1 text-sm text-accent-foreground">
              {TRADE_LABEL[t]}
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

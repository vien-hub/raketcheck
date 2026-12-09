import Link from 'next/link'
import type { MyWorker } from '@/lib/data/worker'

// UC1 View Verification Status, shown at the top of the worker pages.
export function VerificationBanner({ worker }: { worker: MyWorker }) {
  const box = 'rounded-2xl px-4 py-3 text-sm'
  if (worker.verificationStatus === 'APPROVED') {
    return <p className={`${box} bg-success-soft text-success`}>You are Barangay-Verified and listed in the directory.</p>
  }
  if (worker.verificationStatus === 'REJECTED') {
    return (
      <div className={`${box} bg-danger-soft text-danger`}>
        <p className="font-semibold">Your registration was not approved.</p>
        {worker.verificationRemarks && <p className="mt-1">Remarks: {worker.verificationRemarks}</p>}
        <Link href="/worker/verification" className="mt-1 inline-block font-semibold underline">
          Upload new documents
        </Link>
      </div>
    )
  }
  if (!worker.submittedAt) {
    return (
      <div className={`${box} bg-warning-soft text-warning`}>
        You are not listed yet. Complete your profile, then{' '}
        <Link href="/worker/verification" className="font-semibold underline">
          upload your ID and barangay clearance
        </Link>
        .
      </div>
    )
  }
  return <p className={`${box} bg-info-soft text-info`}>Your documents are with the Livelihood Desk for review.</p>
}

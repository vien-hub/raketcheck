import Link from 'next/link'
import { Alert } from '@/components/ui/Alert'
import type { MyWorker } from '@/lib/data/worker'

// UC1 View Verification Status, shown at the top of the worker pages.
export function VerificationBanner({ worker }: { worker: MyWorker }) {
  if (worker.verificationStatus === 'APPROVED') {
    return <Alert tone="success" title="You are Barangay-Verified">You are listed in the directory, so residents can find and book you.</Alert>
  }
  if (worker.verificationStatus === 'REJECTED') {
    return (
      <Alert tone="danger" title="Your registration was not approved">
        {worker.verificationRemarks && <p>Remarks: {worker.verificationRemarks}</p>}
        <Link href="/worker/verification">Upload new documents</Link>
      </Alert>
    )
  }
  if (!worker.submittedAt) {
    return (
      <Alert tone="warning" title="You are not listed yet">
        Complete your profile, then <Link href="/worker/verification">upload your ID and barangay clearance</Link>.
      </Alert>
    )
  }
  return <Alert tone="info" title="Under review">Your documents are with the Livelihood Desk for review.</Alert>
}

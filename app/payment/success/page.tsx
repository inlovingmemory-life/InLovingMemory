import { Suspense } from "react"
import PaymentSuccessContent from "./PaymentSuccessContent"

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-sans text-sm text-[#888]">Loading…</div>}>
      <PaymentSuccessContent />
    </Suspense>
  )
}

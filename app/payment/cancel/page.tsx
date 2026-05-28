import Link from "next/link"

export default function PaymentCancelPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 text-center">
      <div className="max-w-md">
        <h1 className="text-2xl font-normal mb-3">Payment was not completed.</h1>
        <p className="font-sans text-sm text-[#6b6b6b] mb-8">
          Your memorial was not published. You can go back and try again.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/create"
            className="font-sans text-sm bg-[#1a1a1a] text-white px-6 py-3 hover:bg-[#333] transition-colors"
          >
            Try again
          </Link>
          <Link
            href="/"
            className="font-sans text-sm text-[#6b6b6b] hover:text-[#1a1a1a] transition-colors"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  )
}

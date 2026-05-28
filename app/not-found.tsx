import Link from "next/link"

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 text-center">
      <div className="max-w-md">
        <h1 className="text-2xl font-normal mb-3">Page not found.</h1>
        <p className="font-sans text-sm text-[#6b6b6b] mb-8">
          The page you're looking for doesn't exist or may have been removed.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/"
            className="font-sans text-sm bg-[#1a1a1a] text-white px-6 py-3 hover:bg-[#333] transition-colors"
          >
            Go home
          </Link>
          <Link
            href="/create"
            className="font-sans text-sm text-[#6b6b6b] hover:text-[#1a1a1a] transition-colors"
          >
            Create a memorial
          </Link>
        </div>
      </div>
    </div>
  )
}

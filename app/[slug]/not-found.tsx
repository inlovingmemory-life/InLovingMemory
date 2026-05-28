import Link from "next/link"

export default function MemorialNotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 text-center">
      <div className="max-w-md">
        <h1 className="text-2xl font-normal mb-3">Memorial not found.</h1>
        <p className="font-sans text-sm text-[#6b6b6b] mb-8 leading-relaxed">
          This memorial doesn't exist, hasn't been published yet, or the link may be incorrect.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/"
            className="font-sans text-sm bg-[#1a1a1a] text-white px-6 py-3 hover:bg-[#333] transition-colors"
          >
            Search memorials
          </Link>
          <Link
            href="/create"
            className="font-sans text-sm text-[#6b6b6b] hover:text-[#1a1a1a] transition-colors"
          >
            Create one
          </Link>
        </div>
        <p className="font-sans text-xs text-[#aaa] mt-8">
          If you created this memorial and are having trouble, email{" "}
          <a href="mailto:lifeinlovingmemory@gmail.com" className="underline">
            lifeinlovingmemory@gmail.com
          </a>
        </p>
      </div>
    </div>
  )
}

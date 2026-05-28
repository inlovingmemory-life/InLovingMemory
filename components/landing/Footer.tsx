import Link from "next/link"
import { Globe } from "lucide-react"

export default function Footer() {
  return (
    <footer className="border-t border-[#e5e5e5] py-10">
      <div className="max-w-6xl mx-auto px-5 flex flex-col items-center gap-5">
        <Link
          href="https://www.instagram.com/inlovingmemory.life/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="InLovingMemory on Instagram"
          className="text-[#888] hover:text-[#1a1a1a] transition-colors"
        >
          <Globe size={20} />
        </Link>

        <div className="flex items-center gap-5 font-sans text-xs text-[#888]">
          <Link href="/privacy" className="hover:text-[#1a1a1a] transition-colors">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-[#1a1a1a] transition-colors">
            Terms
          </Link>
        </div>

        <p className="font-sans text-xs text-[#bbb]">
          © {new Date().getFullYear()} InLovingMemory
        </p>
      </div>
    </footer>
  )
}

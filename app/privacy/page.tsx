import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Privacy Policy — InLovingMemory" }

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-5 py-16">
      <Link href="/" className="font-sans text-xs text-[#888] hover:text-[#1a1a1a] transition-colors mb-10 inline-block">
        ← InLovingMemory
      </Link>
      <h1 className="text-2xl font-normal mb-8">Privacy Policy</h1>
      <div className="flex flex-col gap-6 font-sans text-sm leading-relaxed text-[#333]">
        <p>
          InLovingMemory (&ldquo;we,&rdquo; &ldquo;us&rdquo;) operates inlovingmemory.life. This policy explains how we collect and use information.
        </p>
        <section>
          <h2 className="text-base font-medium text-[#1a1a1a] mb-2">Information we collect</h2>
          <p>
            We collect information you provide when creating a memorial: your name, email, and phone; information about the person being memorialized; photos, videos, and written content you upload; and payment information processed by Stripe (we do not store card details).
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-[#1a1a1a] mb-2">How we use it</h2>
          <p>
            We use your information to create and display memorial pages, process payments, send transactional emails (confirmation, updates), and respond to support requests. We do not sell your data or use it for advertising.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-[#1a1a1a] mb-2">Content and uploads</h2>
          <p>
            Photos, videos, and text submitted through the create form are stored securely and displayed on the memorial page as configured. Community contributions (memories, messages, candles) are stored and attributed as submitted.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-[#1a1a1a] mb-2">Data retention</h2>
          <p>
            Memorial pages are kept live indefinitely per our permanence policy. To request removal of a memorial or associated content, email lifeinlovingmemory@gmail.com.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-[#1a1a1a] mb-2">Third-party services</h2>
          <p>
            We use Supabase (storage), Stripe (payments), and Resend (email). Each has their own privacy policy.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-[#1a1a1a] mb-2">Contact</h2>
          <p>
            Questions about privacy: <a href="mailto:lifeinlovingmemory@gmail.com" className="underline">lifeinlovingmemory@gmail.com</a>
          </p>
        </section>
        <p className="text-xs text-[#888]">Last updated: {new Date().getFullYear()}</p>
      </div>
    </div>
  )
}

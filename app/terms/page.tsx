import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Terms of Service — InLovingMemory" }

export default function TermsPage() {
  return (
    <div className="max-w-2xl mx-auto px-5 py-16">
      <Link href="/" className="font-sans text-xs text-[#888] hover:text-[#1a1a1a] transition-colors mb-10 inline-block">
        ← InLovingMemory
      </Link>
      <h1 className="text-2xl font-normal mb-8">Terms of Service</h1>
      <div className="flex flex-col gap-6 font-sans text-sm leading-relaxed text-[#333]">
        <p>
          By using InLovingMemory (&ldquo;the site&rdquo;), you agree to these terms.
        </p>
        <section>
          <h2 className="text-base font-medium text-[#1a1a1a] mb-2">Content responsibility</h2>
          <p>
            By submitting content (text, photos, videos, links), you confirm you have the right to share it. You are solely responsible for any content you submit. We reserve the right to remove content that violates these terms or is reported as inappropriate.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-[#1a1a1a] mb-2">Payments and refunds</h2>
          <p>
            Payments are processed by Stripe. We offer a 7-day money-back guarantee: if you are not satisfied with your memorial page, contact us within 7 days of creation for a full refund. After 7 days, payments are non-refundable.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-[#1a1a1a] mb-2">Subscriptions</h2>
          <p>
            Monthly and yearly plans are billed on a recurring basis. Memorial pages remain live after subscription cancellation. To request page removal, contact us directly.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-[#1a1a1a] mb-2">Prohibited content</h2>
          <p>
            You may not submit content that is false, defamatory, illegal, sexually explicit, or harassing. We will remove such content and may terminate access.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-[#1a1a1a] mb-2">Modifications</h2>
          <p>
            We may update these terms. Continued use of the site constitutes acceptance of any changes.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-[#1a1a1a] mb-2">Contact</h2>
          <p>
            <a href="mailto:lifeinlovingmemory@gmail.com" className="underline">lifeinlovingmemory@gmail.com</a>
          </p>
        </section>
        <p className="text-xs text-[#888]">Last updated: {new Date().getFullYear()}</p>
      </div>
    </div>
  )
}

import Link from "next/link"

export default function OurStory() {
  return (
    <section id="story" className="py-20 border-t border-[#e5e5e5]">
      <div className="max-w-2xl mx-auto px-5">
        <h2 className="text-2xl font-normal mb-8">Our story</h2>

        <div className="flex flex-col gap-5 text-sm leading-[1.85] text-[#333]">
          <p>
            InLovingMemory started with a simple frustration: when someone dies, the photos, stories, and memories scattered across phones and group chats have nowhere permanent to live.
          </p>
          <p>
            Social media posts get buried. Group chats go quiet. The things that actually captured who someone was — the stories, the quotes, the songs they played on repeat — disappear slowly, without anyone deciding to let them go.
          </p>
          <p>
            We built this so families have one place to put it all. Something that loads cleanly, looks right, and stays up. Not a platform, not a social network — just a page for one person, done well, that doesn't go anywhere.
          </p>
          <p>
            If a subscription ends, the page stays live. If years pass, the page stays live. That's the point.
          </p>
        </div>

        <div className="mt-10 pt-8 border-t border-[#e5e5e5] flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between">
          <p className="font-sans text-sm text-[#888] italic">
            &ldquo;{`A quiet, permanent place to honor someone's legacy, share memories, pay respects, and to be remembered, forever.`}&rdquo;
          </p>
          <Link
            href="/create"
            className="flex-shrink-0 font-sans text-sm bg-[#1a1a1a] text-white px-6 py-2.5 hover:bg-[#333] transition-colors"
          >
            Create a memorial
          </Link>
        </div>
      </div>
    </section>
  )
}

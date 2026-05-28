"use client"

// Testimonials will be replaced with real ones later
// Placeholder content — human tone, no clichés

const TESTIMONIALS = [
  {
    id: 1,
    name: "Danielle R.",
    text: "My dad passed in March and I didn't know what to do with all the photos and memories sitting on my phone. This gave them a real place to live. We share the link at every family gathering now.",
  },
  {
    id: 2,
    name: "Marcus T.",
    text: "I created a page for my grandmother and had it ready before the service. People were able to go back to it for weeks after. That meant a lot.",
  },
  {
    id: 3,
    name: "Sophia L.",
    text: "I was skeptical at first. But it's clean, it loads fast, and it doesn't feel like a generic template. It actually looks like it was made for her.",
  },
  {
    id: 4,
    name: "James O.",
    text: "My brother would have hated anything sentimental. This is straightforward and dignified. That was important to us.",
  },
  {
    id: 5,
    name: "Priya M.",
    text: "I added photos from every decade of her life. The way they're displayed — it doesn't feel like a slideshow. It feels like something real.",
  },
  {
    id: 6,
    name: "Tom W.",
    text: "Friends from three different countries have visited the page. Some left messages. Some just lit a candle. It brought people together in a way the service couldn't.",
  },
  {
    id: 7,
    name: "Alexa C.",
    text: "My husband loved music. I added his six favorite songs and people can actually listen to them on the page. That detail matters more than I expected.",
  },
  {
    id: 8,
    name: "Nathan B.",
    text: "Setting it up took maybe an hour. The hardest part was writing — and that's the part that should be hard. The platform just got out of the way.",
  },
  {
    id: 9,
    name: "Cleo F.",
    text: "My mom was private. She would not have wanted something with a million people commenting. The private link option was exactly what we needed.",
  },
  {
    id: 10,
    name: "Derek S.",
    text: "I checked back six months later and everything was still there. That permanence matters more to me than I realized when I first signed up.",
  },
]

export default function Testimonials() {
  // Duplicate for seamless infinite scroll
  const track = [...TESTIMONIALS, ...TESTIMONIALS]

  return (
    <section className="py-20 border-t border-[#e5e5e5] overflow-hidden">
      <h2 className="text-center font-sans text-xs tracking-[0.15em] uppercase text-[#888] mb-10">
        What families are saying
      </h2>

      <div className="relative">
        {/* Fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

        <div className="testimonial-track flex gap-6" style={{ width: "max-content" }}>
          {track.map((t, i) => (
            <div
              key={`${t.id}-${i}`}
              className="w-72 flex-shrink-0 border border-[#e5e5e5] p-5"
            >
              <p className="text-sm leading-relaxed text-[#333] mb-4">
                &ldquo;{t.text}&rdquo;
              </p>
              <p className="font-sans text-xs text-[#888]">— {t.name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

"use client"

import { useState } from "react"
import { Input, Textarea } from "@/components/ui/Input"
import Button from "@/components/ui/Button"

export default function ContactSection() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    question: "",
    // Honeypot
    website: "",
  })
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [error, setError] = useState("")

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus("loading")
    setError("")

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to send")
      setStatus("success")
      setForm({ name: "", phone: "", email: "", question: "", website: "" })
    } catch (err: unknown) {
      setStatus("error")
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    }
  }

  return (
    <section id="contact" className="py-20 border-t border-[#e5e5e5]">
      <div className="max-w-xl mx-auto px-5">
        <h2 className="text-2xl font-normal text-center mb-10 text-[#1a1a1a]">
          Any other questions? Let us know.
        </h2>

        {status === "success" ? (
          <div className="text-center py-10">
            <p className="font-sans text-sm text-[#6b6b6b]">
              We received your message. We&rsquo;ll be in touch soon.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Honeypot — hidden from humans */}
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={handleChange}
              tabIndex={-1}
              aria-hidden="true"
              className="absolute opacity-0 pointer-events-none h-0"
              autoComplete="off"
            />

            <Input
              label="Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Your name"
            />
            <Input
              label="Phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="Your phone number"
            />
            <Input
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="your@email.com"
            />
            <Textarea
              label="Question"
              name="question"
              value={form.question}
              onChange={handleChange}
              required
              placeholder="What would you like to know?"
              className="min-h-[140px]"
            />

            {error && (
              <p className="text-sm text-red-500 font-sans">{error}</p>
            )}

            <Button
              type="submit"
              loading={status === "loading"}
              className="self-start"
            >
              Send
            </Button>
          </form>
        )}
      </div>
    </section>
  )
}

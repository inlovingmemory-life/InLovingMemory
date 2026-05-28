import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "InLovingMemory — Remember your loved ones the right way",
  description:
    "A quiet, permanent place to honor someone's legacy, share memories, pay respects, and to be remembered, forever.",
  metadataBase: new URL(
    process.env.APP_BASE_URL || "https://inlovingmemory.life"
  ),
  openGraph: {
    siteName: "InLovingMemory",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-white text-[#1a1a1a]">
        {children}
      </body>
    </html>
  )
}

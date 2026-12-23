import { Analytics } from '@vercel/analytics/next';
import { GoogleAnalytics } from '@next/third-parties/google'
import type { Metadata } from 'next'
import { Instrument_Serif, Mona_Sans, Nanum_Pen_Script } from 'next/font/google'
import { author, siteOrigin } from '@/lib/site'
import './globals.css'

// Sans states things. Serif is for elegance and people talking. Pen is for sticky notes only.
const sans = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--sans' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--serif' })
const pen = Nanum_Pen_Script({ subsets: ['latin'], weight: '400', variable: '--pen', preload: false })
const fonts = [sans, serif, pen].map((font) => font.variable).join(' ')

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: 'Asim Adnan Eijaz',
  description: 'Asim Adnan Eijaz\'s Portfolio',
  authors: [{ name: author.name, url: siteOrigin }],
  generator: 'Asim',
}

const themeInitScript = `
(function () {
  try {
    var preference = window.localStorage.getItem("themePreference");
    window.localStorage.removeItem("theme");
    var theme = preference === "light" || preference === "dark"
      ? preference
      : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.classList.add("js");
    document.documentElement.classList.toggle("dark", theme === "dark");
    if (location.pathname === "/" && !location.hash && !sessionStorage.getItem("intro") && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      document.documentElement.classList.add("intro");
  } catch (error) {}
})();
`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={fonts}>
        {children}
        <Analytics />
         <GoogleAnalytics gaId="G-L8JYV438HW" />
      </body>
    </html>
  )
}

import "@/app/site.css"
import "@/app/cockatoo.css"
import "@/app/home.css"
import { Footer } from "./footer"
import { Header } from "./header"
import { Motion } from "./motion"

export default function Shell({
  children,
  home = false,
}: {
  children: React.ReactNode
  home?: boolean
}) {
  return (
    <div className={home ? "site site-home" : "site"}>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <Motion />
    </div>
  )
}

import PageShell from "@/components/page-shell"
import "./diagrams.css"
import "./reading.css"

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PageShell>{children}</PageShell>
}

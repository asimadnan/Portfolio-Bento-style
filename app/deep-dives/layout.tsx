import Shell from "@/components/site/shell"
import "./diagrams.css"
import "./reading.css"

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>
}

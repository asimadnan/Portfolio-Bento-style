/** "I write down what broke." with the last word doing what it says. */
export function Broke({ as: Tag = "h2" }: { as?: "h1" | "h2" }) {
  return (
    <Tag className="broke" data-reveal>
      <span className="sr-only">I write down what broke.</span>
      <span aria-hidden="true">
        I write down what{" "}
        <span className="broke-word">
          {[..."broke."].map((letter, i) => (
            <span key={i}>{letter}</span>
          ))}
        </span>
      </span>
    </Tag>
  )
}

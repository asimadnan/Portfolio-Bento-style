"use client"
import { useState } from "react"
import { agentIdeas } from "@/lib/consulting"

/** A job board. Every idea is in the page; the script only shows one area at a time. */
export function Jobs() {
  const [area, setArea] = useState(0)
  return (
    <div className="jobs">
      <div className="jobs-pick">
        <div role="group" aria-label="Part of the business">
          {agentIdeas.map((group, i) => (
            <button
              key={group.area}
              type="button"
              aria-pressed={i === area}
              onClick={() => setArea(i)}
            >
              {group.area}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="jobs-next"
          onClick={() =>
            setArea((now) => (now + 1 + Math.floor(Math.random() * (agentIdeas.length - 1))) % agentIdeas.length)
          }
        >
          Surprise me
        </button>
      </div>
      {agentIdeas.map((group, i) => (
        <section key={group.area} className="jobs-area" data-on={i === area}>
          <h3 className="sr-only">{group.area}</h3>
          <ul>
            {group.ideas.map((idea, n) => (
              <li key={idea.job} className="ticket" style={{ "--n": n } as React.CSSProperties}>
                <h4>{idea.job}</h4>
                <p>{idea.how}</p>
                <span className={idea.pays === "Saves time" ? "ticket-time" : "ticket-money"}>{idea.pays}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="jobs-note">Ideas to get you thinking. For things I’ve built, see the case studies.</p>
    </div>
  )
}

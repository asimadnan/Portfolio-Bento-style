// Each drawing shows what the system does. All movement is CSS (see .sc- rules).
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

function Complaints() {
  const hot = new Set([9, 10, 16, 17, 24])
  return (
    <>
      {range(35).map((i) => (
        <circle
          key={i}
          cx={62 + (i % 7) * 46}
          cy={44 + Math.floor(i / 7) * 32}
          r={hot.has(i) ? 9 : 5}
          className={hot.has(i) ? "sc-fill sc-hot" : "sc-soft sc-drop"}
          style={{ "--i": i } as React.CSSProperties}
        />
      ))}
      <g className="sc-letter">
        <rect x="110" y="206" width="180" height="78" rx="10" className="sc-solid" />
        <path d="M112 210l88 42 88-42" className="sc-cut" />
      </g>
    </>
  )
}

function Site() {
  const kept = new Set([2, 7, 11])
  return (
    <>
      {[128, 92].map((r) => (
        <circle key={r} cx="200" cy="150" r={r} className="sc-line sc-faint" />
      ))}
      <path d="M168 122l58-14 22 44-34 38-50-12z" className="sc-solid sc-breathe" />
      {range(14).map((i) => {
        const angle = (i / 14) * Math.PI * 2 + 0.2
        const x = Math.round(Math.cos(angle) * 178)
        const y = Math.round(Math.sin(angle) * 132)
        return (
          <circle
            key={i}
            cx="200"
            cy="150"
            r={kept.has(i) ? 8 : 4.5}
            className={kept.has(i) ? "sc-fill sc-keep" : "sc-soft sc-reject"}
            style={{ "--x": `${x}px`, "--y": `${y}px`, "--i": i } as React.CSSProperties}
          />
        )
      })}
    </>
  )
}

function Lots() {
  const lots = [
    "M40 70l62-22 18 62-64 18z",
    "M108 46l60-10 14 60-56 14z",
    "M58 134l64-18 16 58-62 20z",
    "M128 114l56-14 18 60-58 16z",
    "M78 200l64-20 14 52-60 18z",
    "M148 178l56-16 16 52-58 18z",
  ]
  return (
    <>
      {lots.map((d, i) => (
        <path
          key={d}
          d={d}
          pathLength="1"
          className="sc-line sc-lot"
          style={{ "--i": i } as React.CSSProperties}
        />
      ))}
      {lots.map((d, i) => (
        <g key={d} className="sc-row" style={{ "--i": i } as React.CSSProperties}>
          <rect x="258" y={54 + i * 34} width="20" height="14" rx="4" className="sc-fill" />
          <rect x="288" y={54 + i * 34} width={[78, 60, 70, 52, 82, 64][i]} height="14" rx="4" className="sc-soft" />
        </g>
      ))}
    </>
  )
}

function Path() {
  const blocked = new Set([3, 11, 19, 20])
  return (
    <>
      {range(40).map((i) => (
        <rect
          key={i}
          x={36 + (i % 8) * 42}
          y={42 + Math.floor(i / 8) * 44}
          width="32"
          height="32"
          rx="7"
          className={blocked.has(i) ? "sc-line sc-faint" : "sc-soft"}
        />
      ))}
      {[...blocked].map((i) => (
        <path
          key={i}
          d={`M${46 + (i % 8) * 42} ${52 + Math.floor(i / 8) * 44}l12 12m0-12l-12 12`}
          className="sc-line sc-faint"
        />
      ))}
      <path
        d="M52 58h42v88h42v44h126v-88h42v132h42"
        pathLength="1"
        className="sc-line sc-route"
      />
      <circle cx="346" cy="234" r="15" className="sc-fill sc-arrive" />
    </>
  )
}

function Voices() {
  return (
    <>
      <path d="M20 150c30-46 46 46 76 0s46 46 76 0" pathLength="1" className="sc-line sc-voice" />
      {[-86, 0, 86].map((y, i) => (
        <g key={y} style={{ "--i": i } as React.CSSProperties}>
          <path
            d={`M172 150c40 ${-20 + i * 20} 50 ${y} 92 ${y}h40`}
            pathLength="1"
            className="sc-line sc-strand"
          />
          <circle cx="330" cy={150 + y} r="24" className={i === 1 ? "sc-fill sc-pop" : "sc-solid sc-pop"} />
          <path
            d={
              i === 1
                ? `M320 ${152 + y}q10 9 20 0`
                : `M320 ${156 + y}q10-9 20 0`
            }
            className="sc-cut sc-pop"
          />
        </g>
      ))}
    </>
  )
}

function Studio() {
  return (
    <g className="sc-ink">
      {[0, 1, 2].map((i) => (
        <g key={i} className={i === 1 ? "sc-pick" : "sc-idea"} style={{ "--i": i } as React.CSSProperties}>
          <rect x="14" y={62 + i * 64} width="84" height="48" rx="9" className={i === 1 ? "sc-fill" : "sc-soft"} />
          <path d={`M28 ${80 + i * 64}h54m-54 13h32`} className="sc-line" />
        </g>
      ))}
      <rect x="132" y="18" width="136" height="264" rx="22" className="sc-solid" />
      <rect x="142" y="28" width="116" height="244" rx="14" className="sc-screen" />
      <g className="sc-nod">
        <path d="M152 214c0-42 20-58 48-58s48 16 48 58z" className="sc-solid" />
        <circle cx="200" cy="112" r="35" className="sc-face" />
        <path d="M165 108c0-48 70-48 70 0-18-2-30-10-38-20-6 10-16 18-32 20z" className="sc-solid" />
        <circle cx="188" cy="114" r="3.5" className="sc-solid" />
        <circle cx="212" cy="114" r="3.5" className="sc-solid" />
        <ellipse cx="200" cy="130" rx="8" ry="5" className="sc-solid sc-talk" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={[156, 184, 204, 226][i]}
          y="234"
          width={[24, 16, 18, 18][i]}
          height="10"
          rx="3"
          className="sc-solid sc-word"
          style={{ "--i": i } as React.CSSProperties}
        />
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i} className="sc-post" style={{ "--i": i } as React.CSSProperties}>
          <rect x="304" y={58 + i * 66} width="54" height="54" rx="14" className="sc-solid" />
          <path d={`M319 ${86 + i * 66}l8 8 16-18`} className="sc-cut" />
        </g>
      ))}
    </g>
  )
}

const drawings: Record<string, () => React.ReactNode> = {
  "ai-social-media-agent": Studio,
  "executive-intelligence-system": Complaints,
  "acquisition-intelligence-platform": Site,
  "cad-to-structured-data-pipeline": Lots,
  "enterprise-knowledge-assistant": Path,
  "voice-of-customer-intelligence-system": Voices,
}

export function Scene({ slug }: { slug: string }) {
  const Drawing = drawings[slug]
  if (!Drawing) return null
  return (
    <svg viewBox="0 0 400 300" className="scene" aria-hidden="true">
      <Drawing />
    </svg>
  )
}

/** Headline and gradient for each case study, used on tiles and detail pages. */
export const workCopy: Record<string, { line: string; tone: string }> = {
  "ai-social-media-agent": {
    line: "Finds the idea. Makes the video. Waits for a yes.",
    tone: "cobalt",
  },
  "executive-intelligence-system": {
    line: "Reads a week of complaints. Sends one Monday email.",
    tone: "ember",
  },
  "acquisition-intelligence-platform": {
    line: "Surfaces the risks before the money moves.",
    tone: "tide",
  },
  "cad-to-structured-data-pipeline": {
    line: "Turns a masterplan drawing into a table of lots.",
    tone: "sand",
  },
  "enterprise-knowledge-assistant": {
    line: "Answers the question. Respects the permissions.",
    tone: "cobalt",
  },
  "voice-of-customer-intelligence-system": {
    line: "Hears every theme in a comment, not just the loudest.",
    tone: "coral",
  },
}

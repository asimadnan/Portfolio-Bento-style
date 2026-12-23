/** The site's character. The crest opens when an ancestor sets --crest to 1. */
const crest = [
  { open: -34, scale: 0.82 },
  { open: -12, scale: 0.98 },
  { open: 10, scale: 1.06 },
  { open: 32, scale: 1.02 },
  { open: 53, scale: 0.9 },
  { open: 73, scale: 0.74 },
]

export function Cockatoo() {
  return (
    <svg viewBox="0 0 440 600" className="cockatoo" aria-hidden="true">
      <g className="ck-crest" transform="translate(212 176)">
        {crest.map(({ open, scale }, i) => (
          <path
            key={open}
            d="M-15 14C-22-40-16-84-18-122c-1-17-12-27-31-28 12-19 42-20 57 4C32-104 26-42 15 14z"
            style={
              {
                "--open": `${open}deg`,
                "--shut": `${74 + i * 5}deg`,
                "--size": scale,
                "--i": i,
              } as React.CSSProperties
            }
          />
        ))}
      </g>
      <path d="M296 498l86 92-54 4-70-66z" className="ck-white" />
      <path d="M318 506l46 58" className="ck-thin" />
      <g className="ck-feet">
        <path d="M206 540v34m0 0l-30 12m30-12l-6 16m6-16l24 12M264 544v30m0 0l-28 12m28-12l-4 16m4-16l26 12" />
      </g>
      <path
        d="M208 142c62-4 96 42 97 92 1 50 62 92 74 172 9 64-14 112-58 130-50 20-130 14-168-32-34-42-32-96-18-134 8-22 12-36 10-52-32-14-52-44-50-86 3-50 50-87 113-90z"
        className="ck-white"
      />
      <path
        d="M379 406c9 64-14 112-58 130-40 16-98 15-138-10 70 10 128-8 150-62 16-40 10-96-14-150 28 24 52 52 60 92z"
        className="ck-shade"
      />
      <path
        d="M254 322c70 6 118 76 116 168-52 4-108-20-130-70-16-38-10-78 14-98z"
        className="ck-white"
      />
      <path
        d="M262 372c26 38 56 66 96 84M256 408c22 32 50 54 86 68M282 344c22 34 46 60 80 78"
        className="ck-thin"
      />
      <path d="M160 316c14 10 32 14 50 10M152 344c16 12 38 16 58 10" className="ck-thin" />
      <ellipse cx="188" cy="262" rx="25" ry="19" className="ck-cheek" />
      <path
        d="M104 196c-38-4-66 24-62 68 2 20 12 34 24 42 0-28 14-42 42-46 14-20 10-46-4-64z"
        className="ck-beak"
      />
      <path d="M106 262c-18 2-30 14-27 32 18 4 38-4 46-22z" className="ck-beak" />
      <path d="M62 226c6-10 16-16 28-15" className="ck-glint" />
      <circle cx="160" cy="214" r="23" className="ck-ring" />
      <g className="ck-eye">
        <circle cx="160" cy="214" r="15" />
        <circle cx="155" cy="208" r="5" fill="#fff" />
      </g>
      <path d="M134 214a26 26 0 0 1 52 0z" className="ck-lid" />
    </svg>
  )
}

/** Everything that falls out of the crest and piles up at the foot of the hero. */
export const stickers = [
  {
    id: "bin",
    tilt: -5,
    art: (
      <svg viewBox="0 0 110 140" width="104">
        <path d="M20 42h70l-8 88H28z" fill="#3f8f5a" />
        <path d="M34 62v50M55 62v50M76 62v50" fill="none" strokeWidth="4" />
        <path d="M12 40c4-14 14-20 26-20h36c12 0 22 6 24 20z" fill="#ffe14a" transform="rotate(-14 98 40)" />
        <circle cx="30" cy="130" r="8" fill="#1d1d1b" />
        <circle cx="80" cy="130" r="8" fill="#1d1d1b" />
      </svg>
    ),
  },
  {
    id: "note",
    tilt: 4,
    art: (
      <p className="st-note">
        Sydney’s cockatoos taught each other to open bins. True story.
      </p>
    ),
  },
  {
    id: "harbour",
    tilt: -7,
    art: (
      <div className="st-photo">
        <svg viewBox="0 0 150 110" width="138">
          <path d="M0 0h150v110H0z" fill="#5ab4f5" stroke="none" />
          <circle cx="118" cy="26" r="13" fill="#ffe14a" stroke="none" />
          <path d="M0 80h150v30H0z" fill="#1b62d8" stroke="none" />
          <path d="M18 80c4-26 20-40 40-42-10 14-10 30-4 42zM48 80c4-22 18-34 36-36-8 12-8 26-4 36zM78 80c4-16 14-26 30-28-6 10-6 20-2 28z" fill="#fff" />
          <path d="M8 80h114" />
        </svg>
        <span>Sydney</span>
      </div>
    ),
  },
  { id: "human", tilt: 9, art: <p className="st-badge">Checked by a human</p> },
  {
    id: "chat",
    tilt: -3,
    art: <p className="st-chat">Where did that number come from?</p>,
  },
  {
    id: "paper",
    tilt: 5,
    art: (
      <div className="st-paper">
        <b>PLOS ONE</b>
        <i />
        <i />
        <i />
        <span>Published research</span>
      </div>
    ),
  },
  {
    id: "term",
    tilt: -4,
    art: (
      <div className="st-term">
        <span>run evals</span>
        <em>3 failed. Good to know.</em>
      </div>
    ),
  },
  { id: "live", tilt: -11, art: <p className="st-stamp"><s>Demo</s><b>Live</b></p> },
  { id: "key", tilt: 6, art: <p className="st-key">Approve ↵</p> },
  {
    id: "sheet",
    tilt: 8,
    art: (
      <div className="st-sheet">
        <svg viewBox="0 0 90 60" width="96">
          <path d="M2 2h86v56H2z" fill="#fff" />
          <path d="M2 16h86M2 30h86M2 44h86M30 2v56M60 2v56" fill="none" strokeWidth="2.5" />
          <path d="M31 31h28v12H31z" fill="#ff7a4d" stroke="none" />
        </svg>
        <span>final_FINAL_v7</span>
      </div>
    ),
  },
]

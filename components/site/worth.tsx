"use client"
import { useState } from "react"

const weeks = 46
const money = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0, currencyDisplay: "narrowSymbol" })
const tidy = (n: number) => money.format(Math.round(n / 100) * 100)

const fields = [
  { id: "people", label: "People who do this job", min: 1, max: 20, step: 1, unit: "" },
  { id: "hours", label: "Hours each, every week", min: 1, max: 30, step: 1, unit: "" },
  { id: "rate", label: "What an hour of their time costs", min: 30, max: 200, step: 5, unit: "$" },
  { id: "share", label: "How much of it an agent could take", min: 10, max: 90, step: 5, unit: "%" },
] as const

/** Arithmetic on the visitor's own numbers. It is not a quote, and it says so. */
export function Worth() {
  const [values, setValues] = useState({ people: 4, hours: 5, rate: 55, share: 50 })
  const now = values.people * values.hours * values.rate * weeks
  const back = (now * values.share) / 100
  return (
    <div className="worth">
      <div className="worth-fields">
        {fields.map(({ id, label, min, max, step, unit }) => (
          <label key={id} htmlFor={`worth-${id}`}>
            <span>{label}</span>
            <output htmlFor={`worth-${id}`}>
              {unit === "$" && "$"}
              {values[id]}
              {unit === "%" && "%"}
            </output>
            <input
              id={`worth-${id}`}
              type="range"
              min={min}
              max={max}
              step={step}
              value={values[id]}
              style={{ "--at": `${((values[id] - min) / (max - min)) * 100}%` } as React.CSSProperties}
              onChange={(event) => setValues((all) => ({ ...all, [id]: Number(event.target.value) }))}
            />
          </label>
        ))}
      </div>
      <div className="worth-sum" aria-live="polite">
        <p>
          That job costs you about {tidy(now)} a year. An agent could give back
        </p>
        <strong>{tidy(back)}</strong>
        <p>
          To get 2–⁠5 times your money back in the first year, spend between{" "}
          <b>{tidy(back / 5)}</b> and <b>{tidy(back / 2)}</b>.
        </p>
        <small>
          Rough sums on your numbers, over {weeks} working weeks. Not a quote or a
          promise.
        </small>
      </div>
    </div>
  )
}

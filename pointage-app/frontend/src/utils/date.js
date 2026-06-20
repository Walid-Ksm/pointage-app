const pad = (n) => String(n).padStart(2, "0")

/** Build YYYY-MM-DD from local calendar parts (no UTC shift). */
export const localDateKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

/**
 * Normalize any date-like value to YYYY-MM-DD for comparisons.
 * Handles API LocalDate strings and avoids timezone off-by-one bugs.
 */
export const toDateKey = (value) => {
  if (value == null || value === "") return ""

  if (typeof value === "string") {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/)
    if (match) return match[1]
  }

  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ""

  return localDateKey(date)
}

export const todayKey = () => localDateKey(new Date())

export const formatDisplayDate = (dateKey, locale = "fr-FR") => {
  const [y, m, d] = dateKey.split("-").map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(locale, {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  })
}

export const formatShortDate = (dateKey, locale = "fr-FR") => {
  const [y, m, d] = dateKey.split("-").map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(locale, {
    day: "numeric", month: "short", year: "numeric",
  })
}

export const getWeekDaysEndingOn = (dateKey) => {
  const [y, m, d] = dateKey.split("-").map(Number)
  const end = new Date(y, m - 1, d)
  const days = []

  for (let i = 6; i >= 0; i--) {
    const day = new Date(end)
    day.setDate(end.getDate() - i)
    days.push({
      key: localDateKey(day),
      label: day.toLocaleDateString("fr-FR", { weekday: "short" }),
      shortLabel: day.toLocaleDateString("en-US", { weekday: "narrow" }),
      dayNum: day.getDate(),
    })
  }

  return days
}

/** Count unique employees with a check-in on a given day. */
export const countPresentOnDate = (pointages, dateKey) => {
  const ids = new Set()
  for (const p of pointages) {
    if (toDateKey(p.date) === dateKey && p.heureEntree) ids.add(p.userId)
  }
  return ids.size
}

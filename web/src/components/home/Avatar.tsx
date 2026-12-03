const COLORS = ['#5b4be8', '#7a5af0', '#a55f00', '#0f8a66', '#b0306b', '#2563b8']

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return (
    <span className="avatar" style={{ width: size, height: size, background: COLORS[h % COLORS.length], fontSize: size * 0.38 }} title={name}>
      {initials}
    </span>
  )
}

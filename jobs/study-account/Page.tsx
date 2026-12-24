import { useRef, useState } from "react"
import { useReducedMotion } from "motion/react"
import { ReferenceLine, Scatter, ScatterChart, XAxis, YAxis } from "recharts"

import { Button } from "@/components/ui/button"
import { ChartContainer } from "@/components/ui/chart"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"

import type { About, Common } from "./kit"
import { day, dayYear, Focus, Hero, median, month, months, num, Out, Panel, Rise, Section, short, times, useShared } from "./kit"

export const about: About = {
  name: "Study an account",
  paste: "Use https://github.com/yulonghe97/x-scout to study @handle: which posts do much better than usual, what they have in common, and what I can learn from them." }

/** m: views divided by a normal post. g: the group you put the post in. name: a short label for the few best. */
export interface Post { id: string; t: number; text: string; v: number; b: number; m: number; g: string; name?: string }
type Data = Common & { title: string; note?: string; handle: string; normal: number; groupsTitle: string; groups: { id: string; name: string }[]; posts: Post[]; moves: { id: string; title: string; why: string; posts: string[] }[] }

const LOW = 0.06
type Spot = { dx: number; dy: number; anchor: "start" | "middle" | "end" }
/** Puts each label left, right, above or below its dot: the first side that is free and inside the chart. */
function place(named: Post[], from: number, to: number, topTick: number, phone: boolean) {
  const [w, h] = phone ? [260, 290] : [640, 360]
  const X = (p: Post) => ((p.t - from + 4 * 86400) / (to - from + 8 * 86400)) * w
  const Y = (p: Post) => (1 - Math.log(p.m / LOW) / Math.log((topTick * 1.6) / LOW)) * h
  const taken = named.map((p) => [X(p) - 9, Y(p) - 9, X(p) + 9, Y(p) + 9])
  const out = new Map<string, Spot>()
  for (const p of named.toSorted((a, b) => b.m - a.m)) {
    // A Chinese or Japanese character is about twice as wide as a Latin one.
    const long = [...`${times(p.m)}${phone ? "" : ` ${p.name}`}`].reduce((a, c) => a + (c > "\u2e7f" ? 14 : 7.6), 0)
    const sides: Spot[] = [{ dx: -18, dy: 5, anchor: "end" }, { dx: 18, dy: 5, anchor: "start" }, { dx: 0, dy: -18, anchor: "middle" }, { dx: 0, dy: 27, anchor: "middle" }]
    for (const s of sides) {
      const x0 = X(p) + s.dx - (s.anchor === "end" ? long : s.anchor === "middle" ? long / 2 : 0)
      const box = [x0, Y(p) + s.dy - 14, x0 + long, Y(p) + s.dy + 5]
      if (box[0] < 0 || box[2] > w || box[1] < 0 || taken.some((o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1])) continue
      taken.push(box)
      out.set(p.id, s)
      break
    }
  }
  return out
}

export default function Page({ d }: { d: Data }) {
  const ranked = d.posts.toSorted((a, b) => b.m - a.m)
  const [sel, setSel] = useState(ranked[0].id)
  const [only, setOnly] = useState<string | null>(null)
  const chart = useRef<HTMLDivElement>(null)
  const phone = useIsMobile()
  const still = useReducedMotion()
  const { get, set } = useShared()

  const pool = only ? ranked.filter((p) => p.g === only) : ranked
  const at = Math.max(0, pool.findIndex((p) => p.id === sel))
  const post = pool[at]
  const byId = new Map(d.posts.map((p) => [p.id, p]))
  const from = Math.min(...d.posts.map((p) => p.t))
  const to = Math.max(...d.posts.map((p) => p.t))
  const topTick = 10 ** Math.ceil(Math.log10(Math.max(10, ranked[0].m)))
  const spots = place(d.posts.filter((p) => p.name), from, to, topTick, phone)
  const rows = d.groups.map((g) => {
    const ps = d.posts.filter((p) => p.g === g.id)
    return { ...g, n: ps.length, m: median(ps.map((p) => p.m)) }
  }).toSorted((a, b) => b.m - a.m)
  const max = Math.max(...rows.map((r) => r.m))
  const show = (id: string) => {
    setOnly(null)
    setSel(id)
    chart.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" })
  }

  return (
    <>
      <Hero title={d.title}>
        {d.posts.length} original posts, {day(from)} to {dayYear(to)}. {num(d.normal)} views is normal for this account. {d.note}
      </Hero>

      <Rise i={1} className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div ref={chart}>
          <Panel className="h-full px-2 sm:px-4">
            <h2 className="px-3 text-lg font-semibold tracking-tight">Views of each post, compared with normal</h2>
            <p className="sr-only">{d.posts.length} posts. The best one got {times(ranked[0].m)} the normal views.</p>
            <ChartContainer config={{}} className="mt-2 aspect-auto h-[340px] w-full sm:h-[430px]">
              <ScatterChart margin={{ top: 24, right: 16, bottom: 0, left: phone ? -6 : 0 }}>
                <XAxis type="number" dataKey="t" domain={[from - 4 * 86400, to + 4 * 86400]} ticks={months(from, to)} tickFormatter={month} tickLine={false} axisLine={false} tickMargin={10} fontSize={14} />
                <YAxis type="number" dataKey="m" scale="log" domain={[LOW, topTick * 1.6]} ticks={[0.1, 1, 10, 100, 1000, 10000].filter((v) => v <= topTick)} tickFormatter={(v: number) => `${v < 1 ? v : num(v)}×`} tickLine={false} axisLine={false} fontSize={14} width={62} />
                {[0.1, 10, 100, 1000, 10000].filter((v) => v <= topTick).map((y) => <ReferenceLine key={y} y={y} stroke="var(--border)" />)}
                <ReferenceLine y={1} stroke="var(--foreground)" strokeWidth={1.5} label={{ value: "Normal", position: "insideBottom", offset: 8, fill: "var(--foreground)", fontSize: 14, fontWeight: 600 }} />
                <Scatter
                  data={ranked}
                  isAnimationActive={false}
                  shape={({ cx = 0, cy = 0, payload }: { cx?: number; cy?: number; payload?: Post }) => {
                    if (!payload) return <g />
                    const p = payload
                    const hit = p.m >= 10
                    const off = only !== null && p.g !== only
                    const s = spots.get(p.id)
                    return (
                      <g className="cursor-pointer transition-opacity duration-150" opacity={off ? 0.1 : 1} onClick={() => { if (off) setOnly(null); setSel(p.id) }}>
                        <circle cx={cx} cy={cy} r={12} fill="transparent" />
                        {p.id === post.id && <circle cx={cx} cy={cy} r={hit ? 12 : 9} fill="none" stroke="var(--foreground)" strokeWidth={2} />}
                        <circle cx={cx} cy={cy} r={hit ? 7 : 4} fill={hit ? "var(--hit)" : "var(--muted-foreground)"} fillOpacity={hit ? 1 : 0.6} />
                        {s && !off && (
                          <text x={cx + s.dx} y={cy + s.dy} textAnchor={s.anchor} fontSize={14} fill="var(--foreground)">
                            <tspan fontWeight={600}>{times(p.m)}</tspan>
                            {!phone && ` ${p.name}`}
                          </text>
                        )}
                      </g>
                    )
                  }}
                />
              </ScatterChart>
            </ChartContainer>
          </Panel>
        </div>
        <Focus id={post.id} big={times(post.m)} unit="normal views" text={post.text} meta={`${day(post.t)}. ${short(post.v)} views, ${num(post.b)} saves.`} link={<Out href={`https://x.com/${d.handle}/status/${post.id}`}>Open on X</Out>} rank={at + 1} of={pool.length} step={(by) => setSel(pool[at + by].id)} top={pool.slice(0, 5).map((p) => ({ id: p.id, name: p.name ?? p.text, value: times(p.m) }))} pick={setSel} />
      </Rise>

      <Section title={d.groupsTitle} note="The median post of each type, compared with normal. Click one to filter the chart.">
        <div className="grid gap-1">
          {rows.map((r) => (
            <button key={r.id} type="button" aria-pressed={only === r.id} onClick={() => { setOnly(only === r.id ? null : r.id); chart.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" }) }} className={cn("grid min-h-14 grid-cols-[9.5rem_1fr_4.5rem] items-center gap-3 rounded-xl px-3 text-left text-base transition-colors duration-150 sm:grid-cols-[19rem_1fr_5rem]", only === r.id ? "bg-card ring-foreground ring-2" : "hover:bg-card")}>
              <span className="font-medium">
                {r.name} <span className="text-muted-foreground block font-normal sm:inline">{r.n} posts</span>
              </span>
              <span className="bg-border h-3 overflow-hidden rounded-full">
                <span className={cn("block h-full origin-left rounded-full", r.m >= 10 ? "bg-hit" : "bg-muted-foreground")} style={{ width: `${Math.max(0.8, (r.m / max) * 100)}%` }} />
              </span>
              <span className="text-right text-lg font-semibold tabular-nums">{times(r.m)}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section i={3} title="What to try" note="Pick one and your agent can draft it on the next run.">
        <ol className="grid gap-3">
          {d.moves.map((m) => {
            const mine = get(`try:${m.id}`) === "yes"
            return (
              <li key={m.id}>
                <Panel className="grid items-center gap-5 sm:grid-cols-[1fr_auto]">
                  <div className="min-w-0">
                    <h3 className="text-xl font-semibold tracking-tight">{m.title}</h3>
                    <p className="text-muted-foreground mt-1 text-base">{m.why}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {m.posts.map((id) => {
                        const p = byId.get(id)
                        return p && (
                          <Button key={id} variant="secondary" className="h-11 max-w-full px-3 text-base" onClick={() => show(id)}>
                            <span className={cn("font-semibold tabular-nums", p.m >= 10 && "text-hit-text")}>{times(p.m)}</span>
                            <span className="max-w-[22ch] truncate font-normal">{p.text}</span>
                          </Button>
                        )
                      })}
                    </div>
                  </div>
                  <Button variant={mine ? "default" : "outline"} aria-pressed={mine} className="h-11 px-4 text-base tabular-nums" onClick={() => set(`try:${m.id}`, mine ? "no" : "yes")}>
                    {mine ? "Picked" : "Pick this"}
                  </Button>
                </Panel>
              </li>
            )
          })}
        </ol>
      </Section>
    </>
  )
}

import type { FormEvent } from "react"
import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { ReferenceArea, ReferenceLine, Scatter, ScatterChart, XAxis, YAxis } from "recharts"

import { Button } from "@/components/ui/button"
import { ChartContainer } from "@/components/ui/chart"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"

import type { About, Common } from "./kit"
import { day, dayYear, Focus, Hero, num, Out, Panel, pressed, Rise, Section, short, times, useShared } from "./kit"

export const about: About = {
  name: "Watch rivals",
  paste: "Use https://github.com/yulonghe97/x-dashboards to watch these rivals: @rival1 @rival2 @rival3. Show what they shipped this week and what worked." }

/** m: views divided by that account’s normal post. b: saves. */
export interface Post { id: string; a: string; t: number; text: string; v: number; b: number; m: number }
type Data = Common & { title: string; note?: string; group: string; pick: string; posts: Post[]; accounts: { h: string; name: string; week: number; median: number; per1k: number }[]; week: { id: string; title: string; why: string }[] }

const DAY = 86400
type Dot = Post & { lane: number }
const isHollow = (p: Post) => p.v > 20000 && p.b / p.v < 1e-4
const isHit = (p: Post) => p.m >= 10 && !isHollow(p)

export default function Page({ d }: { d: Data }) {
  const [by, setBy] = useState<"v" | "b">("v")
  const [sel, setSel] = useState(d.pick)
  const phone = useIsMobile()
  const still = useReducedMotion()

  const lane = new Map(d.accounts.map((a, i) => [a.h, i]))
  const nameOf = new Map(d.accounts.map((a) => [a.h, a.name]))
  const dots: Dot[] = d.posts.map((p) => ({ ...p, lane: lane.get(p.a) ?? 0 }))
  const ranked = dots.toSorted((a, b) => b[by] - a[by])
  const at = Math.max(0, ranked.findIndex((p) => p.id === sel))
  const post = ranked[at]
  const from = Math.min(...dots.map((p) => p.t))
  const to = Math.max(...dots.map((p) => p.t))
  const top = ranked[0][by]
  const R = phone ? 34 : 46
  const byId = new Map(dots.map((p) => [p.id, p]))
  // Later marks paint on top: the accent dots last, small above large.
  const paint = dots.toSorted((a, b) => Number(isHit(a)) - Number(isHit(b)) || b[by] - a[by])
  const ticks = Array.from({ length: phone ? 3 : 5 }, (_, i) => from + (i + 0.3) * (phone ? 24 : 13) * DAY)

  return (
    <>
      <Hero title={d.title}>
        {d.group} on X, {day(from)} to {dayYear(to)}. {d.posts.length} original posts from {d.accounts.length} accounts. {d.note}
      </Hero>

      <Rise i={1} className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Panel className="px-3 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3 px-2">
            <h2 className="text-lg font-semibold tracking-tight">Each circle is a post</h2>
            <ToggleGroup aria-label="Size of the circles" variant="outline" spacing={0} value={[by]} onValueChange={(v: string[]) => v[0] && setBy(v[0] as "v" | "b")}>
              <ToggleGroupItem value="v" className={cn("h-11 text-base group-data-[spacing=0]/toggle-group:px-5", pressed)}>Views</ToggleGroupItem>
              <ToggleGroupItem value="b" className={cn("h-11 text-base group-data-[spacing=0]/toggle-group:px-5", pressed)}>Saves</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <p className="sr-only">{d.posts.length} posts in {d.accounts.length} lanes. The largest is from {nameOf.get(ranked[0].a)}, with {num(top)} {by === "v" ? "views" : "saves"}.</p>
          <ChartContainer config={{}} className="mt-3 aspect-auto h-[440px] w-full sm:h-[520px]">
            <ScatterChart margin={{ top: 18, right: 8, bottom: 0, left: 8 }}>
              <XAxis type="number" dataKey="t" domain={[from - 2 * DAY, to + 1.5 * DAY]} ticks={ticks} tickFormatter={day} tickLine={false} axisLine={false} tickMargin={10} fontSize={14} />
              <YAxis type="number" dataKey="lane" domain={[-0.5, d.accounts.length - 0.5]} reversed hide />
              <ReferenceArea x1={to - 7 * DAY} x2={to + 1.5 * DAY} fill="var(--muted)" fillOpacity={0.8} />
              {d.accounts.map((a, i) => (
                <ReferenceLine key={a.h} y={i - 0.5} stroke="var(--border)" label={{ value: a.name, position: "insideTopLeft", offset: 8, fill: "var(--foreground)", fontSize: 14, fontWeight: 600 }} />
              ))}
              <Scatter
                data={paint}
                isAnimationActive={false}
                shape={({ cx = 0, cy = 0, payload }: { cx?: number; cy?: number; payload?: Dot }) => {
                  if (!payload) return <g />
                  const p = payload
                  const r = Math.max(2.5, Math.sqrt(p[by] / top) * R)
                  const hollow = isHollow(p)
                  const hit = isHit(p)
                  const color = hit ? "var(--hit)" : "var(--muted-foreground)"
                  const spring = still ? { duration: 0 } : { type: "spring" as const, duration: 0.7, bounce: 0.18 }
                  return (
                    <g className="cursor-pointer" onClick={() => setSel(p.id)}>
                      <circle cx={cx} cy={cy} r={Math.max(12, r)} fill="transparent" />
                      <motion.circle cx={cx} cy={cy} initial={{ r: 0 }} animate={{ r }} transition={spring} fill={hollow ? "var(--card)" : color} fillOpacity={hollow ? 0.6 : hit ? 0.9 : 0.4} stroke={color} strokeWidth={hollow ? 2 : 0} strokeDasharray={hollow ? "4 4" : undefined} />
                      {p.id === post.id && <motion.circle cx={cx} cy={cy} initial={false} animate={{ r: r + 5 }} transition={spring} fill="none" stroke="var(--foreground)" strokeWidth={2} />}
                    </g>
                  )
                }}
              />
            </ScatterChart>
          </ChartContainer>
          <ul className="text-muted-foreground mt-3 flex flex-wrap gap-x-6 gap-y-1 px-2 text-sm">
            <li className="flex items-center gap-2"><span className="bg-hit size-3 rounded-full" />10× the account’s normal post</li>
            <li className="flex items-center gap-2"><span className="border-muted-foreground size-3 rounded-full border-2 border-dashed" />Under 1 save per 10,000 views</li>
            <li className="flex items-center gap-2"><span className="bg-muted size-3 border" />The last 7 days</li>
          </ul>
        </Panel>
        <Focus id={post.id} big={by === "v" ? short(post.v) : num(post.b)} unit={by === "v" ? "views" : "saves"} text={post.text} meta={`@${post.a}, ${day(post.t)}. ${short(post.v)} views, ${num(post.b)} saves.`} link={<Out href={`https://x.com/${post.a}/status/${post.id}`}>Open on X</Out>} rank={at + 1} of={ranked.length} step={(s) => setSel(ranked[at + s].id)} top={ranked.slice(0, 5).map((p) => ({ id: p.id, name: nameOf.get(p.a) ?? "", value: by === "v" ? short(p.v) : num(p.b), note: by === "v" ? `${num(p.b)} saves` : `${short(p.v)} views` }))} pick={setSel} />
      </Rise>

      <Section title="New this week">
        <ul className="grid gap-4 md:grid-cols-3">
          {d.week.map((w) => {
            const p = byId.get(w.id)
            return p && (
              <li key={w.id} className="flex">
                <Panel className="flex flex-1 flex-col items-start gap-3">
                  <p className="text-muted-foreground text-base tabular-nums">{day(p.t)}, {short(p.v)} views, <span className={p.m >= 10 ? "text-hit-text font-semibold" : ""}>{times(p.m)}</span></p>
                  <h3 className="text-xl font-semibold tracking-tight">{w.title}</h3>
                  <p className="mb-auto text-base">{w.why}</p>
                  <Out href={`https://x.com/${p.a}/status/${p.id}`}>Open on X</Out>
                </Panel>
              </li>
            )
          })}
        </ul>
      </Section>

      <Rise i={3} className="mt-16 grid items-start gap-4 lg:grid-cols-[1fr_340px]">
        <Panel>
          <h2 className="text-lg font-semibold tracking-tight">Who gets saved, not only seen</h2>
          <Table className="mt-3 text-base">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Account</TableHead>
                <TableHead scope="col" className="hidden text-right sm:table-cell">Posts, 7 days</TableHead>
                <TableHead scope="col" className="hidden text-right sm:table-cell">Normal post (views)</TableHead>
                <TableHead scope="col" className="text-right">Saves per 1,000 views</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {d.accounts.toSorted((a, b) => b.per1k - a.per1k).map((a) => (
                <TableRow key={a.h}>
                  <TableCell className="py-3 font-medium">{a.name}</TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">{a.week}</TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">{num(a.median)}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{a.per1k.toFixed(1)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
        <Watch known={d.accounts.map((a) => a.h.toLowerCase())} />
      </Rise>
    </>
  )
}

/** Your agent reads this list before the next run, so a teammate can add an account from the page. */
function Watch({ known }: { known: string[] }) {
  const { list, set } = useShared()
  const [value, setValue] = useState("")
  const [error, setError] = useState("")
  const added = list("watch:")

  const add = (e: FormEvent) => {
    e.preventDefault()
    const handle = value.trim().replace(/^@/, "")
    if (!/^\w{1,15}$/.test(handle)) return setError("Enter an X handle, like @cursor_ai.")
    if ([...known, ...added].some((h) => h.toLowerCase() === handle.toLowerCase())) return setError(`@${handle} is already on the list.`)
    setError("")
    setValue("")
    set(`watch:${handle}`, "yes")
  }

  return (
    <Panel>
      <form onSubmit={add} className="grid gap-3">
        <Label htmlFor="handle" className="text-lg font-semibold tracking-tight">Watch another account</Label>
        <Input id="handle" value={value} onChange={(e) => setValue(e.target.value)} placeholder="@handle" autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={error !== ""} aria-describedby="handle-note" className="h-11 text-base md:text-base" />
        <Button type="submit" className="h-11 text-base">Add account</Button>
      </form>
      <output id="handle-note" htmlFor="handle" className={cn("mt-3 block text-base", error ? "text-destructive" : "text-muted-foreground")}>
        {error || (added.length ? `${added.map((h) => `@${h}`).join(", ")} will be in the next run.` : "It joins the next run. Your agent reads this list first.")}
      </output>
    </Panel>
  )
}

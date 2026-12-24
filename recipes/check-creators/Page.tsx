import { useRef, useState } from "react"
import { CheckIcon, PlusIcon } from "@phosphor-icons/react"
import { motion } from "motion/react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import type { About, Common, Run } from "./kit"
import { Hero, median, num, Panel, pressed, Rise, RunLine, short, useRows, useShared } from "./kit"

export const about: About = {
  name: "Check creators",
  paste: "Use https://github.com/yulonghe97/x-dashboards to check these creators before I pay them: @name1 @name2 @name3. Show the most I should pay for one post." }

/** posts: [unix time, views, saves]. `pick` marks the ones you suggest. */
export interface Creator { handle: string; name: string; followers: number; avatar?: string; pick?: boolean; posts: [number, number, number][] }
type Data = Common & { note: string; days: number; cpm: number; run: Pick<Run, "at">; creators: Creator[] }

const measure = (c: Creator) => {
  const views = c.posts.map((p) => p[1])
  const total = views.reduce((a, b) => a + b, 0)
  return { ...c, normal: median(views), best: Math.max(...views), saves: (1000 * c.posts.reduce((a, p) => a + p[2], 0)) / total }
}
type Row = ReturnType<typeof measure>
const sorts = [
  { id: "followers", name: "Followers" },
  { id: "normal", name: "Normal views" },
  { id: "saves", name: "Saves" },
] as const
const usd = (x: number) => `$${num(x)}`
const COLS = "lg:grid-cols-[13.5rem_1fr_6rem_8.5rem_8.5rem_6.5rem]"

export default function Page({ d }: { d: Data }) {
  const { get, set } = useShared()
  const rows = useRows()
  const [sort, setSort] = useState<(typeof sorts)[number]["id"]>("followers")
  const [drag, setDrag] = useState<number | null>(null)
  const timer = useRef(0)

  const fresh = rows.filter((r) => r.kind === "creator").map((r) => r.data as Creator)
  const run = (rows.filter((r) => r.kind === "run").at(-1)?.data as Data["run"] | undefined) ?? d.run
  const all = [...new Map([...d.creators, ...fresh].map((c) => [c.handle, c])).values()].map(measure)
  const list = all.toSorted((a, b) => b[sort] - a[sort])

  const cpm = drag ?? Number(get("cpm") ?? d.cpm)
  const worth = (c: Row) => (c.normal / 1000) * cpm
  const asks = (c: Row) => Number(get(`price:${c.handle}`) ?? 0)
  const isIn = (c: Row) => (get(`pick:${c.handle}`) ?? (c.pick ? "in" : "out")) === "in"
  const plan = all.filter(isIn)
  const views = plan.reduce((a, c) => a + c.normal, 0)
  const asked = plan.reduce((a, c) => a + (asks(c) || worth(c)), 0)
  const cost = plan.reduce((a, c) => a + Math.min(asks(c) || worth(c), worth(c)), 0)
  const approved = get("plan") === "approved"
  // A changed plan needs a new yes.
  const change = (key: string, value: string) => { set(key, value); if (approved) set("plan", "open") }

  // The store takes 10 writes a minute from one person, so save once the slider rests.
  const save = (v: number) => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => { change("cpm", String(v)); setDrag(null) }, 700)
  }

  const lo = Math.log10(Math.max(100, Math.min(...all.flatMap((c) => c.posts.map((p) => p[1])))))
  const hi = Math.log10(Math.max(...all.map((c) => c.best)) * 1.15)
  const x = (v: number) => `${Math.min(99, Math.max(0.5, ((Math.log10(Math.max(v, 1)) - lo) / (hi - lo)) * 100))}%`
  const ticks = [1e3, 1e4, 1e5, 1e6].filter((t) => Math.log10(t) > lo && Math.log10(t) < hi)

  return (
    <>
      <Hero title="Pay for the normal post, not the best one">
        {d.note}
      </Hero>

      <Rise i={1} className="flex flex-wrap items-end justify-between gap-6">
        <div className="w-full max-w-md">
          <div className="flex items-baseline justify-between gap-3">
            <Label id="cpm" className="text-base font-semibold">You pay for 1,000 views</Label>
            <output className="text-3xl font-semibold tracking-tight tabular-nums">{usd(cpm)}</output>
          </div>
          <Slider aria-labelledby="cpm" className="mt-2 py-3" min={5} max={60} step={1} value={[cpm]} onValueChange={(v) => setDrag(Array.isArray(v) ? v[0] : (v as number))} onValueCommitted={(v) => save(Array.isArray(v) ? v[0] : (v as number))} />
          <p className="text-muted-foreground text-base">Set it to what they cost you in ads.</p>
        </div>
        <ToggleGroup aria-label="Sort by" variant="outline" spacing={0} value={[sort]} onValueChange={(v: string[]) => v[0] && setSort(v[0] as typeof sort)}>
          {sorts.map((s) => <ToggleGroupItem key={s.id} value={s.id} className={cn("h-11 text-base group-data-[spacing=0]/toggle-group:px-4", pressed)}>{s.name}</ToggleGroupItem>)}
        </ToggleGroup>
      </Rise>

      <Rise i={2} className="mt-5">
        <p className="text-muted-foreground mb-3 flex flex-wrap gap-x-6 gap-y-1 text-base">
          <span className="flex items-center gap-2"><span className="bg-hit h-4 w-1 rounded-full" />Normal post: half got more views, half fewer</span>
          <span className="flex items-center gap-2"><span className="border-muted-foreground size-3 rounded-full border-2" />Best post: the one you get shown</span>
        </p>
        <Panel className="p-2 sm:p-3">
          <div className={cn("text-muted-foreground hidden items-end gap-4 px-3 pt-2 pb-3 text-sm lg:grid", COLS)}>
            <span>Creator</span>
            <span className="relative h-5">{ticks.map((t) => <span key={t} className="absolute -translate-x-1/2" style={{ left: x(t) }}>{short(t).replace("000", "K").replace(",", "").replace(".0M", "M")}</span>)}</span>
            <span className="text-right">Normal views</span>
            <span className="text-right">Pay up to</span>
            <span>They ask</span>
            <span />
          </div>
          <ul>
            {list.map((c) => {
              const ask = asks(c)
              const over = ask / worth(c)
              const on = isIn(c)
              return (
                <motion.li key={c.handle} layout="position" transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }} className={cn("grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 border-t px-3 py-4 first:border-t-0 lg:py-2.5 lg:first:border-t", COLS, on && "bg-muted/60")}>
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar className="size-10">
                      {c.avatar && <AvatarImage src={c.avatar} alt="" />}
                      <AvatarFallback>{c.handle.replace("Creator ", "")[0].toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      {d.sample ? <p className="truncate text-base font-medium">{c.name}</p> : <a href={`https://x.com/${c.handle}`} target="_blank" rel="noreferrer" className="block truncate text-base font-medium hover:underline">@{c.handle}</a>}
                      <p className="text-muted-foreground text-sm tabular-nums">{short(c.followers)} followers</p>
                    </div>
                  </div>

                  <div className="order-3 col-span-2 lg:order-none lg:col-span-1">
                    <svg className="h-11 w-full overflow-visible" role="presentation">
                      {ticks.map((t) => <line key={t} x1={x(t)} x2={x(t)} y1="0" y2="100%" stroke="var(--border)" />)}
                      {c.posts.map((p, i) => <circle key={p[0]} cx={x(p[1])} cy={`${28 + ((i * 37) % 45)}%`} r={3} fill="var(--muted-foreground)" fillOpacity={0.3} />)}
                      <circle cx={x(c.best)} cy="50%" r={6} fill="var(--card)" stroke="var(--muted-foreground)" strokeWidth={2} />
                      <line x1={x(c.normal)} x2={x(c.normal)} y1="8%" y2="92%" stroke="var(--hit)" strokeWidth={5} strokeLinecap="round" />
                    </svg>
                    <p className="sr-only">{c.posts.length} posts. Normal {num(c.normal)} views, best {num(c.best)}, {c.saves.toFixed(1)} saves per 1,000 views.</p>
                    <p className="text-muted-foreground mt-1 text-sm tabular-nums lg:hidden">Normal {num(c.normal)} views, best {short(c.best)}</p>
                  </div>

                  <p className="hidden text-right text-base tabular-nums lg:block">{num(c.normal)}</p>

                  <div className="text-right">
                    <p className="text-2xl font-semibold tracking-tight tabular-nums">{usd(worth(c))}</p>
                    <p className={cn("text-sm", ask > 0 && over > 1 ? "text-hit-text font-medium" : "text-muted-foreground")}>
                      {ask === 0 ? <span className="lg:hidden">Pay up to</span> : over > 1 ? `They ask ${over.toFixed(1)}×` : "Fair price"}
                    </p>
                  </div>

                  <Ask key={ask} handle={c.handle} value={ask} save={(v) => change(`price:${c.handle}`, String(v))} />

                  <Button variant={on ? "default" : "outline"} aria-pressed={on} className="order-5 h-11 px-3 text-base lg:order-none" onClick={() => change(`pick:${c.handle}`, on ? "out" : "in")}>
                    {on ? <CheckIcon size={16} /> : <PlusIcon size={16} />}{on ? "Added" : "Add"}
                  </Button>
                </motion.li>
              )
            })}
          </ul>
        </Panel>
      </Rise>

      <div className="sticky bottom-4 z-10 mt-6">
        <div className="bg-foreground text-background flex items-center justify-between gap-4 rounded-2xl p-3 pl-4 shadow-xl sm:p-4 sm:pl-6">
          {plan.length === 0 ? <p className="py-2 text-base sm:text-lg">Add creators to build a plan.</p> : (
            <>
              <p className="text-base text-pretty tabular-nums sm:text-lg">
                <span className="font-semibold">{plan.length} {plan.length === 1 ? "creator" : "creators"}</span>, pay up to <span className="font-semibold">{usd(cost)}</span>
                {asked > cost + 1 && <span className="opacity-75"> of {usd(asked)} asked</span>}, about <span className="font-semibold">{short(views)} views</span>
              </p>
              <Button variant="secondary" className="h-11 px-5 text-base" aria-pressed={approved} onClick={() => set("plan", approved ? "open" : "approved")}>
                {approved && <CheckIcon size={16} />}{approved ? "Approved" : "Approve"}
              </Button>
            </>
          )}
        </div>
      </div>
      <div className="mt-6"><RunLine>Last run {run.at}. Counted {num(all.reduce((a, c) => a + c.posts.length, 0))} original posts from the last {d.days} days.</RunLine></div>
    </>
  )
}

function Ask({ handle, value, save }: { handle: string; value: number; save: (v: number) => void }) {
  const [text, setText] = useState(value ? String(value) : "")
  const commit = () => {
    const v = Math.round(Number(text.replace(/[^0-9.]/g, "")) || 0)
    setText(v ? String(v) : "")
    if (v !== value) save(v)
  }
  return (
    <form className="relative order-4 lg:order-none" onSubmit={(e) => { e.preventDefault(); commit() }}>
      <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-base">$</span>
      <Input aria-label={`What ${handle} asks for one post, in dollars`} inputMode="numeric" placeholder="Price" value={text} onChange={(e) => setText(e.target.value)} onBlur={commit} className="h-11 pl-7 text-base tabular-nums md:text-base" />
    </form>
  )
}

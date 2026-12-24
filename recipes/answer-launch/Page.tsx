import type { FormEvent } from "react"
import { useEffect, useState } from "react"
import { CheckIcon, CopyIcon, HandIcon, XIcon } from "@phosphor-icons/react"
import { AnimatePresence, motion } from "motion/react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"

import type { About, Common, Run } from "./kit"
import { copyText, Hero, num, Out, Panel, pressed, Rise, RunLine, short, useRows, useShared } from "./kit"

export const about: About = {
  name: "Answer your launch",
  paste: "Use https://github.com/yulonghe97/x-dashboards to show me who still waits for an answer under my launch: <link to your post>. My product: <one sentence>." }

/** `answer` is what you already said on X. `draft` is what you can say. `taken` is for sample data only. */
export interface Reply { id: string; t: number; handle: string; name: string; followers: number; kind: "buy" | "bug" | "question" | "worry"; text: string; draft?: string; answer?: string; taken?: string }
/** `rest` holds the time of each reply that needs no answer. */
type Count = Run & { views: number; rest: number[] }
/** `now` stops the clock, for sample data only. */
type Data = Common & { product: string; now?: number; post: { id: string; t: number }; run: Count; replies: Reply[] }

// The order is the order to answer in: money first, then what is broken.
const kinds = [
  { id: "buy", name: "Want to buy", one: "Wants to buy" },
  { id: "bug", name: "Something broke", one: "Something broke" },
  { id: "question", name: "Questions", one: "Asks" },
  { id: "worry", name: "Doubts", one: "Doubts it" },
] as const
const tabs = [{ id: "todo", name: "Waiting" }, { id: "sent", name: "Answered" }, { id: "skip", name: "Skipped" }]
const LIMIT = 280

const lasts = (s: number) => {
  const m = Math.max(1, Math.round(s / 60))
  return m < 60 ? `${m} min` : m < 48 * 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${Math.floor(m / 1440)} days`
}

function useNow(fixed?: number) {
  const [now, setNow] = useState(() => fixed ?? Date.now() / 1000)
  useEffect(() => {
    if (fixed) return
    const id = setInterval(() => setNow(Date.now() / 1000), 30_000)
    return () => clearInterval(id)
  }, [fixed])
  return now
}

export default function Page({ d }: { d: Data }) {
  const { get, set } = useShared()
  const rows = useRows()
  const now = useNow(d.now)
  const [tab, setTab] = useState("todo")
  const [sel, setSel] = useState<string | null>(null)
  const [edits, setEdits] = useState<Record<string, string>>({})

  const last = rows.filter((r) => r.kind === "run").at(-1)?.data as Count | undefined
  const run = last ?? d.run
  const fresh = new Set(run.ids)
  // The agent adds new replies, and the answers that it saw on X.
  const heard = new Map(rows.filter((r) => r.kind === "answer").map((r) => [r.key, (r.data as { answer: string }).answer]))
  const all = [...new Map([...d.replies, ...rows.filter((r) => r.kind === "reply").map((r) => r.data as Reply)].map((r) => [r.id, r])).values()]
    .map((r) => ({ ...r, answer: heard.get(r.id) ?? r.answer }))
  const stepOf = (r: Reply) => get(`step:${r.id}`) ?? (r.answer ? "sent" : "todo")
  const holder = (r: Reply) => { const who = get(`take:${r.id}`) ?? r.taken; return who === "no" ? undefined : who }
  const order = (r: Reply) => kinds.findIndex((k) => k.id === r.kind)
  const inTab = (t: string) => all.filter((r) => stepOf(r) === t).toSorted((a, b) => order(a) - order(b) || a.t - b.t)
  const list = inTab(tab)
  const waiting = inTab("todo")
  const r = list.find((x) => x.id === sel) ?? list[0]
  const longest = waiting.length ? Math.max(...waiting.map((x) => now - x.t)) : 0

  const move = (step: string) => {
    const i = list.indexOf(r)
    setSel((list[i + 1] ?? list[i - 1])?.id ?? null)
    set(`step:${r.id}`, step)
  }

  return (
    <>
      <Hero title={waiting.length ? `${waiting.length} people still wait for an answer` : "Everyone has an answer"}>
        Your {d.product} launch has {short(run.views)} views and {num(all.length + run.rest.length)} replies after {lasts(now - d.post.t)}. {waiting.length ? <>The longest wait is <span className="text-hit-text font-semibold whitespace-nowrap">{lasts(longest)}</span>.</> : "The next run adds the new ones."}
      </Hero>

      <div className="flex flex-col gap-4">
      <Rise i={1} className="order-1 lg:order-none">
        <Stream all={all} rest={run.rest} post={d.post} now={now} state={stepOf} sel={r?.id} pick={(x) => { setTab(stepOf(x)); setSel(x.id) }} />
      </Rise>

      <Rise i={2} className="grid items-start gap-4 lg:grid-cols-[1fr_380px]">
        {r ? (
          <Panel>
            <motion.div key={r.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}>
              <p className="flex flex-wrap justify-between gap-x-4 text-base"><span><span className="font-semibold">{r.name}</span> <span className="text-muted-foreground">@{r.handle}, {num(r.followers)} followers</span></span><span className={tab === "todo" ? "text-hit-text font-semibold" : "text-muted-foreground"}>{kinds[order(r)].one}, {lasts(now - r.t)} ago</span></p>
              <blockquote className="mt-2 text-xl leading-snug font-medium tracking-tight text-pretty break-words sm:text-2xl">{r.text}</blockquote>
              {tab === "todo"
                ? <Answer key={r.id} r={r} sample={d.sample} text={edits[r.id] ?? r.draft ?? ""} edit={(t) => setEdits({ ...edits, [r.id]: t })} move={move} taken={holder(r)} take={(who) => set(`take:${r.id}`, who)} />
                : (
                  <div className="mt-4 border-t pt-4">
                    {r.answer && <p className="mb-4 text-lg"><span className="font-semibold">You said:</span> {r.answer}</p>}
                    <div className="flex flex-wrap gap-2">
                      <Out sample={d.sample} href={`https://x.com/${r.handle}/status/${r.id}`}>Open on X</Out>
                      <Button variant="ghost" className="h-11 px-4 text-base" onClick={() => move("todo")}>Back to waiting</Button>
                    </div>
                  </div>
                )}
            </motion.div>
          </Panel>
        ) : (
          <Panel className="grid min-h-60 place-items-center text-center"><p className="text-lg">{tab === "todo" ? "Nobody waits. The next run adds the new replies." : "Nothing here yet."}</p></Panel>
        )}

        <Panel className="p-2 sm:p-2">
          <ToggleGroup aria-label="Which replies" variant="outline" spacing={0} className="w-full p-1" value={[tab]} onValueChange={(v: string[]) => { if (v[0]) { setTab(v[0]); setSel(null) } }}>
            {tabs.map((t) => (
              <ToggleGroupItem key={t.id} value={t.id} className={cn("h-11 flex-auto gap-1.5 px-2 text-base", pressed)}>{t.name} <span className="tabular-nums opacity-70">{inTab(t.id).length}</span></ToggleGroupItem>
            ))}
          </ToggleGroup>
          {list.length === 0 && <p className="text-muted-foreground p-4 text-base">Nobody here.</p>}
          <ul className="mt-1 max-h-[430px] overflow-y-auto">
            <AnimatePresence initial={false}>
              {list.map((x) => {
                const who = holder(x)
                return (
                  <motion.li key={x.id} layout="position" exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.25 }}>
                    <button type="button" aria-pressed={x.id === r?.id} onClick={() => setSel(x.id)} className={cn("block w-full rounded-xl px-3 py-2.5 text-left text-base transition-colors duration-150", x.id === r?.id ? "bg-muted" : "hover:bg-muted/60")}>
                      <span className="flex items-center gap-2">
                        <span className="truncate font-medium">{x.name}</span>
                        {fresh.has(x.id) && <Badge className="h-6 text-sm">New</Badge>}
                        {tab === "todo" && who && <Badge variant="outline" className="h-6 text-sm">{who} has it</Badge>}
                        <span className="text-muted-foreground ml-auto shrink-0 text-sm tabular-nums">{lasts(now - x.t)}</span>
                      </span>
                      <span className="text-muted-foreground block truncate">{x.text}</span>
                    </button>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>
        </Panel>
      </Rise>

      <div className="order-1"><RunLine>Last run {run.at}. Read {num(run.read)} replies, added {run.added}.</RunLine></div>
      </div>
    </>
  )
}

/** The launch as it happened: one row for each kind of reply, one mark for each person. The first hours get more room, because most replies come then. */
function Stream({ all, rest, post, now, state, sel, pick }: { all: Reply[]; rest: number[]; post: Data["post"]; now: number; state: (r: Reply) => string; sel?: string; pick: (r: Reply) => void }) {
  const phone = useIsMobile()
  const length = Math.max(3600, now - post.t)
  const at = (t: number) => Math.sqrt(Math.min(1, Math.max(0, (t - post.t) / length)))
  const wide = phone ? 300 : 900
  const hours = [1, 3, 6, 12, 24, 48, 96, 168].filter((h) => h * 3600 < length * 0.88 && (!phone || at(post.t + h * 3600) > 0.2))
  return (
    <Panel className="py-3 sm:py-3">
      <div className="relative">
        <div aria-hidden="true" className="absolute inset-y-0 right-3 left-0 lg:left-40">
          {hours.map((h) => <span key={h} className="border-border absolute inset-y-0 border-l border-dashed" style={{ left: `${at(post.t + h * 3600) * 100}%` }} />)}
        </div>
        {kinds.map((k) => {
          const row = all.filter((r) => r.kind === k.id).toSorted((a, b) => a.t - b.t)
          const open = row.filter((r) => state(r) === "todo").length
          const placed: [number, number][] = []
          return (
            <div key={k.id} className="relative lg:flex lg:h-8 lg:items-center">
              <p className="z-10 w-40 shrink-0 text-base">{k.name} <span className={cn("tabular-nums", open ? "text-hit-text font-semibold" : "text-muted-foreground")}>{open || row.length}</span></p>
              <div className="relative mr-3 h-8 lg:h-full lg:flex-1">
                {row.map((r) => {
                  const x = at(r.t) * wide
                  // Marks that would cover each other go above or below the line.
                  const y = [0, -9, 9].find((dy) => !placed.some(([px, py]) => Math.abs(px - x) < 13 && py === dy)) ?? 0
                  placed.push([x, y])
                  const s = state(r)
                  return (
                    <button key={r.id} type="button" aria-label={`${r.name}, ${k.one.toLowerCase()}, ${s === "todo" ? "waiting" : s === "sent" ? "answered" : "skipped"}`} aria-pressed={r.id === sel} onClick={() => pick(r)} className="absolute grid size-6 -translate-1/2 place-items-center rounded-full" style={{ left: `${at(r.t) * 100}%`, top: `calc(50% + ${y}px)` }}>
                      <motion.span initial={false} animate={{ scale: s === "todo" ? 1 : 0.72 }} transition={{ type: "spring", duration: 0.5, bounce: 0.4 }} className={cn("size-3 rounded-full transition-colors duration-300", s === "todo" ? "bg-hit" : "bg-muted-foreground/45", r.id === sel && "ring-foreground ring-offset-card ring-2 ring-offset-2")} />
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
        <div className="relative lg:flex lg:h-8 lg:items-center">
          <p className="text-muted-foreground z-10 w-40 shrink-0 text-base">Praise and jokes <span className="tabular-nums">{num(rest.length)}</span></p>
          <div aria-hidden="true" className="relative mr-3 h-6 lg:flex-1">
            {rest.map((t, i) => <span key={i} className="bg-muted-foreground/35 absolute inset-y-1.5 w-0.5 -translate-x-1/2 rounded-full" style={{ left: `${at(t) * 100}%` }} />)}
          </div>
        </div>
      </div>
      <div className="text-muted-foreground relative mt-1 mr-3 h-5 text-sm lg:ml-40">
        <p className="absolute right-full mr-3 hidden w-37 gap-3 lg:flex">{[["bg-hit size-3", "Waits"], ["bg-muted-foreground/45 size-2", "Answered"]].map(([c, t]) => <span key={t} className="flex items-center gap-1.5"><span className={cn("rounded-full", c)} />{t}</span>)}</p>
        <span className="absolute left-0">Launch</span>
        {hours.map((h) => <span key={h} className="absolute -translate-x-1/2 whitespace-nowrap tabular-nums" style={{ left: `${at(post.t + h * 3600) * 100}%` }}>{h < 48 ? `${h} h` : `${h / 24} days`}</span>)}
        <span className="absolute right-0">Now</span>
      </div>
    </Panel>
  )
}

function Answer({ r, sample, text, edit, move, taken, take }: { r: Reply; sample?: boolean; text: string; edit: (t: string) => void; move: (step: string) => void; taken?: string; take: (who: string) => void }) {
  const [opened, setOpened] = useState(false)
  const [asking, setAsking] = useState(false)
  const over = text.length > LIMIT
  const claim = () => {
    let me = ""
    try { me = localStorage.getItem("me") ?? "" } catch { /* storage is off: ask each time */ }
    if (me) take(me)
    else setAsking(true)
  }
  const name = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const me = String(new FormData(e.currentTarget).get("me") ?? "").trim().slice(0, 20)
    if (!me) return
    try { localStorage.setItem("me", me) } catch { /* the name lasts for this one */ }
    take(me)
    setAsking(false)
  }
  return (
    <div className="mt-4 border-t pt-3">
      <div className="flex items-baseline justify-between">
        <Label htmlFor="answer" className="text-base font-semibold">Your answer</Label>
        <span className={cn("text-base tabular-nums", over ? "text-destructive font-medium" : "text-muted-foreground")}>{text.length} of {LIMIT}</span>
      </div>
      <Textarea id="answer" value={text} aria-invalid={over} onChange={(e) => edit(e.target.value)} className="mt-2 min-h-20 px-4 py-3 text-lg leading-normal md:text-lg" />
      <div className="mt-3 flex flex-wrap gap-2">
        <Out sample={sample} variant={opened ? "outline" : "default"} onClick={() => setOpened(true)} href={`https://x.com/intent/post?in_reply_to=${r.id}&text=${encodeURIComponent(text)}`}>Answer on X</Out>
        <Button variant={opened ? "default" : "outline"} className="h-11 px-4 text-base" onClick={() => move("sent")}><CheckIcon size={18} />Mark as answered</Button>
        {taken
          ? <Button variant="ghost" className="h-11 px-4 text-base" aria-label={`${taken} has it. Give it back`} onClick={() => take("no")}>{taken} has it<XIcon size={16} /></Button>
          : <Button variant="ghost" className="h-11 px-4 text-base" onClick={claim}><HandIcon size={18} />I’ll take it</Button>}
        <Button variant="ghost" size="icon" className="size-11" aria-label="Copy the answer" onClick={() => copyText(text, () => toast("Answer copied"))}><CopyIcon size={18} /></Button>
        <Button variant="ghost" className="text-muted-foreground h-11 px-4 text-base sm:ml-auto" onClick={() => move("skip")}>Skip</Button>
      </div>
      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent className="gap-5 p-6 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold tracking-tight">Who takes it?</DialogTitle>
            <DialogDescription className="text-base">Your team sees this name, so two people never answer the same reply.</DialogDescription>
          </DialogHeader>
          <form onSubmit={name} className="grid gap-3">
            <Label htmlFor="me" className="text-base font-medium">Your name</Label>
            <Input id="me" name="me" maxLength={20} autoComplete="given-name" className="h-11 text-base md:text-base" />
            <Button type="submit" className="h-11 text-base">Take it</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

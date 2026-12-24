import type { FormEvent } from "react"
import { useState } from "react"
import { ArrowCounterClockwiseIcon, CheckIcon } from "@phosphor-icons/react"
import { AnimatePresence, motion } from "motion/react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

import type { About, Common } from "./kit"
import { Hero, num, Out, Rise, RunLine, times, useShared } from "./kit"

export const about: About = {
  name: "Approve posts",
  paste: "Use https://github.com/yulonghe97/x-dashboards to write next week’s posts for @handle from what works there, and make a page where my client approves each one." }

/** After a change, a post gets a new ID, as "mia-2": the old answer does not count for it. `times` is what this kind of post gets against a normal one, and `proof` is the ID of a post that shows it. `changed` says what you did after a "change" on the last version. */
export interface Draft { id: string; t: number; text: string; image?: string; alt?: string; kind: string; times?: number; proof?: string; changed?: string }
type Data = Common & { who: { name: string; handle: string; avatar?: string }; zone: string; days: number; normal: number; posts: Draft[] }

const reasons = ["Too long", "Not our voice", "Wrong fact", "Not this week"]
const count = (n: number) => `${n} ${n === 1 ? "post" : "posts"}`

export default function Page({ d }: { d: Data }) {
  const { get, set } = useShared()
  const [asking, setAsking] = useState<Draft | null>(null)
  const part = (t: number, o: Intl.DateTimeFormatOptions) => new Date(t * 1000).toLocaleString(d.lang ?? "en-GB", { timeZone: d.zone, ...o })
  const posts = d.posts.toSorted((a, b) => a.t - b.t)
  const days = [...new Set(posts.map((p) => part(p.t, { dateStyle: "short" })))]

  // "yes", or the reason for a change, or "open" after an undo.
  const say = (p: Draft) => { const v = get(`say:${p.id}`); return v === "open" ? undefined : v }
  const waiting = posts.filter((p) => !say(p))
  const change = posts.filter((p) => say(p) && say(p) !== "yes")
  const ask = (why: string) => { if (asking && why) set(`say:${asking.id}`, why); setAsking(null) }

  return (
    <>
      <Hero title={waiting.length ? `${count(waiting.length)} ${waiting.length === 1 ? "waits" : "wait"} for your yes` : change.length ? `${count(change.length)} ${change.length === 1 ? "goes" : "go"} back for a change` : "The week is approved"}>
        Next week on @{d.who.handle}. Nothing goes out before you say yes.
      </Hero>

      <Rise i={1} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <RunLine>Written from the last {d.days} days of @{d.who.handle}. A normal post there gets {num(d.normal)} views.</RunLine>
        <Button variant="outline" className="h-11 px-4 text-base" disabled={!waiting.length} onClick={() => waiting.forEach((p) => set(`say:${p.id}`, "yes"))}>Approve all</Button>
      </Rise>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {days.map((key, i) => {
          const today = posts.filter((p) => part(p.t, { dateStyle: "short" }) === key)
          return (
            <Rise key={key} i={2 + i} className="flex min-w-0 flex-col gap-3">
              <h2 className="flex items-baseline gap-2 px-1"><span className="text-4xl font-semibold tracking-tight tabular-nums">{part(today[0].t, { day: "numeric" })}</span><span className="text-muted-foreground text-base">{part(today[0].t, { weekday: "long" })}</span></h2>
              {today.map((p) => <Card key={p.id} p={p} d={d} time={part(p.t, { hour: "2-digit", minute: "2-digit" })} say={say(p)} set={(v) => set(`say:${p.id}`, v)} ask={() => setAsking(p)} />)}
            </Rise>
          )
        })}
      </div>

      <Dialog open={!!asking} onOpenChange={(open) => { if (!open) setAsking(null) }}>
        <DialogContent className="gap-5 p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold tracking-tight">What should change?</DialogTitle>
            <DialogDescription className="text-base">{location.protocol === "file:" ? "The next version of this post uses your answer." : "To point at one word, close this and leave a comment on it."}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2">
            {reasons.map((r) => <Button key={r} variant="outline" className="h-11 text-base" onClick={() => ask(r)}>{r}</Button>)}
          </div>
          <form className="grid gap-2" onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); ask(String(new FormData(e.currentTarget).get("why") ?? "").trim()) }}>
            <Label htmlFor="why" className="text-base font-medium">Or say it in a few words</Label>
            <div className="flex gap-2">
              <Input id="why" name="why" maxLength={40} autoComplete="off" className="h-11 text-base md:text-base" />
              <Button type="submit" className="h-11 px-4 text-base">Send</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

/** One post, the way it will look on X. */
function Card({ p, d, time, say, set, ask }: { p: Draft; d: Data; time: string; say?: string; set: (v: string) => void; ask: () => void }) {
  const yes = say === "yes"
  const place = p.id.replace(/-\d+$/, "") // a rewrite, as "mia-2", keeps the comments of "mia"
  const gets = p.times && <span className={cn("block", p.times >= 2 ? "text-hit-text font-semibold" : "text-muted-foreground")}>{times(p.times)} a normal post</span>
  return (
    <article id={`post-${place}`} className={cn("bg-card relative flex grow flex-col rounded-2xl border p-4 transition-colors duration-300", yes && "border-foreground/60")}>
      <div className="flex items-center gap-2.5">
        <Avatar className="size-10">
          {d.who.avatar && <AvatarImage src={d.who.avatar} alt="" />}
          <AvatarFallback className="bg-foreground text-background text-base font-semibold">{d.who.name.slice(0, 1)}</AvatarFallback>
        </Avatar>
        <p className="min-w-0 text-base leading-tight"><span className="block truncate font-semibold">{d.who.name}</span><span className="text-muted-foreground tabular-nums">{time}</span></p>
      </div>
      <p id={`text-${place}`} className="mt-3 text-base leading-snug whitespace-pre-line">{p.text}</p>
      {p.image && <img src={p.image} alt={p.alt ?? ""} className="mt-3 w-full rounded-xl border" />}

      <div className="mt-auto pt-4">
        {p.changed && <p className="bg-muted mb-4 rounded-xl px-3 py-2 text-base leading-snug">{p.changed}</p>}
        <p className="border-t pt-3 text-base leading-snug">{p.kind}{p.proof ? <a className="underline underline-offset-4" href={`https://x.com/i/status/${p.proof}`} target="_blank" rel="noreferrer">{gets}</a> : gets}</p>
        <div className="relative mt-3 grid h-[92px] content-start gap-1">
          <AnimatePresence mode="popLayout" initial={false}>
            {say ? (
              <motion.div key="said" className="grid gap-1" exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                <motion.p initial={{ opacity: 0, scale: 1.7, rotate: -12 }} animate={{ opacity: 1, scale: 1, rotate: yes ? -3 : 0 }} transition={{ type: "spring", duration: 0.45, bounce: 0.35 }} className={cn("flex h-11 items-center justify-center gap-2 rounded-lg px-2 text-center text-base leading-tight font-semibold", yes ? "border-foreground border-2" : "bg-muted")}>
                  {yes && <CheckIcon size={18} />}{yes ? "Approved" : say}
                </motion.p>
                <div className="flex gap-1">
                  {yes && <Out sample={d.sample} variant="ghost" className="flex-1 px-2" href={`https://x.com/intent/post?text=${encodeURIComponent(p.text)}`}>Post on X</Out>}
                  <Button variant="ghost" className={cn("text-muted-foreground h-11 text-base", yes ? "w-11" : "flex-1")} aria-label="Undo" onClick={() => set("open")}><ArrowCounterClockwiseIcon size={18} />{!yes && "Undo"}</Button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="ask" className="grid gap-1" exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                <Button className="h-11 text-base" onClick={() => set("yes")}>Approve</Button>
                <Button variant="ghost" className="text-muted-foreground h-11 px-2 text-base" onClick={ask}>Ask for a change</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
  )
}

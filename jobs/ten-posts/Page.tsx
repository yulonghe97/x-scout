import { useState } from "react"
import { CheckIcon } from "@phosphor-icons/react"
import { AnimatePresence, motion } from "motion/react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import type { About, Common, Run } from "./kit"
import { num, Out, Rise, RunLine, short, useRows, useShared } from "./kit"

export const about: About = {
  name: "Ten posts",
  paste: "Use https://github.com/yulonghe97/x-scout to find ten posts I should reply to today. I’m @handle, and I know a lot about <subject>." }

/** `why` is why now. `add` is what nobody said there yet. It is the point to make, never a finished reply. */
export interface Pick {
  id: string; t: number; handle: string; name: string; followers: number
  text: string; views: number; replies: number; why: string; add: string
}
type Data = Common & { run: Run & { t: number; accounts: number }; picks: Pick[] }

/** X takes a post out of the feed after this many hours. */
const FEED = 48
const PASTED = "https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/grox/core/lm/thread.py#L63"

export default function Page({ d }: { d: Data }) {
  const { get, set } = useShared()
  const rows = useRows()
  const [sel, setSel] = useState<string | null>(null)
  const [opened, setOpened] = useState<string | null>(null)
  const [clock] = useState(() => Date.now() / 1000)

  const run = (rows.filter((r) => r.kind === "run").at(-1)?.data as Data["run"] | undefined) ?? d.run
  // An example stands still at the time of its run. A real list counts down.
  const now = d.sample || d.demo ? run.t : clock
  const left = (p: Pick) => FEED - (now - p.t) / 3600
  const all = [...new Map([...rows.filter((r) => r.kind === "post").map((r) => r.data as Pick), ...d.picks].map((p) => [p.id, p])).values()]
  const live = all.filter((p) => left(p) > 0 && get(`post:${p.id}`) !== "skip")
  const done = (p: Pick) => get(`post:${p.id}`) === "done"
  const open = live.filter((p) => !done(p))
  const at = live.find((p) => p.id === sel) ?? open[0]

  const mark = (p: Pick, value: "done" | "skip" | "todo") => {
    set(`post:${p.id}`, value)
    setSel(value === "todo" ? p.id : null)
    if (value === "skip") toast("Skipped", { action: { label: "Undo", onClick: () => mark(p, "todo") } })
  }

  return (
    <div className="grid items-start gap-x-14 gap-y-6 pt-2 lg:grid-cols-[19rem_1fr]">
      <Rise className="lg:sticky lg:top-6">
        <h1 className="text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl">
          {open.length ? `${open.length} ${open.length === 1 ? "post" : "posts"} to reply to` : live.length ? "Done for today" : "Nothing to reply to"}
        </h1>
        <p className="text-muted-foreground mt-3 text-lg text-pretty">
          {live.length ? "X stops showing a post in the feed after 48 hours." : "These posts are more than 48 hours old, so X no longer shows them in the feed. Ask your agent for new ones."}
        </p>
        <p className="text-muted-foreground mt-3 hidden text-lg text-pretty lg:block">
          Write the replies yourself. <a className="hover:text-foreground underline underline-offset-4" href={PASTED} target="_blank" rel="noreferrer">X’s own code</a> tells the model that scores replies when one was pasted.
        </p>
        <div className="mt-5"><RunLine>{run.at}: read {num(run.read)} posts from {num(run.accounts)} accounts.</RunLine></div>
      </Rise>

      {live.length > 0 && (
        <Rise i={1} className="bg-card min-w-0 rounded-2xl border">
          <ul>
            <AnimatePresence initial={false}>
              {live.map((p) => (
                <motion.li key={p.id} layout="position" exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.22 }} className="border-b last:border-0" id={`post-${p.id}`}>
                  <div className="flex items-center pr-4 sm:pr-5">
                    <button type="button" aria-pressed={done(p)} aria-label={`Replied to ${p.name}`} onClick={() => mark(p, done(p) ? "todo" : "done")} className="group grid size-14 shrink-0 place-items-center">
                      <span className={cn("grid size-6 place-items-center rounded-full border-2 transition-colors duration-150", done(p) ? "border-foreground bg-foreground text-background" : "border-muted-foreground/50 group-hover:border-foreground")}>
                        {done(p) && <CheckIcon size={14} />}
                      </span>
                    </button>
                    <button type="button" aria-expanded={p === at} onClick={() => setSel(p.id)} className={cn("flex min-h-14 min-w-0 flex-1 items-center gap-4 text-left text-base transition-opacity duration-150", done(p) && "opacity-50")}>
                      <span className={cn("min-w-0 flex-1 truncate", done(p) && "line-through")}>
                        <span className="font-semibold">{p.name}</span> <span className="text-muted-foreground">{p === at ? `@${p.handle}, ${short(p.followers)} followers` : p.text}</span>
                      </span>
                      <Left hours={left(p)} />
                    </button>
                  </div>
                  <AnimatePresence initial={false}>
                    {p === at && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }} className="overflow-hidden">
                        <div className="px-4 pb-5 sm:pr-6 sm:pl-14">
                          <p className="text-muted-foreground line-clamp-4 text-base leading-relaxed">{p.text}</p>
                          <p className="text-hit-text mt-4 text-base font-semibold">What you could add</p>
                          <p className="mt-1 text-xl leading-snug font-medium tracking-tight text-pretty sm:text-2xl sm:leading-snug">{p.add}</p>
                          <p className="mt-3 text-base text-pretty"><span className="font-semibold">Why now:</span> {p.why} <span className="text-muted-foreground tabular-nums">{num(p.views)} views, {num(p.replies)} {p.replies === 1 ? "reply" : "replies"}.</span></p>
                          <div className="mt-4 flex flex-wrap gap-2">
                            <Out sample={d.sample} variant={opened === p.id ? "outline" : "default"} onClick={() => setOpened(p.id)} href={`https://x.com/intent/post?in_reply_to=${p.id}`}>Reply on X</Out>
                            <Button variant={opened === p.id ? "default" : "outline"} className="h-11 px-4 text-base" onClick={() => mark(p, done(p) ? "todo" : "done")}>{done(p) ? "Not done" : <><CheckIcon size={18} />Done</>}</Button>
                            <Button variant="ghost" className="text-muted-foreground h-11 px-2 text-base sm:px-4" onClick={() => mark(p, "skip")}>Skip</Button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </Rise>
      )}
    </div>
  )
}

/** How long a post still has. Under eight hours it gets the accent. */
function Left({ hours }: { hours: number }) {
  const soon = hours < 8
  return (
    <span className="flex shrink-0 items-center gap-2.5" title="Hours left in the feed">
      <span className="bg-muted hidden h-1.5 w-16 overflow-hidden rounded-full sm:block"><span className={cn("block h-full rounded-full", soon ? "bg-hit" : "bg-foreground/60")} style={{ width: `${(100 * hours) / FEED}%` }} /></span>
      <span className={cn("w-16 text-right text-base tabular-nums", soon ? "text-hit-text font-semibold" : "text-muted-foreground")}>{Math.max(1, Math.round(hours))} h left</span>
    </span>
  )
}

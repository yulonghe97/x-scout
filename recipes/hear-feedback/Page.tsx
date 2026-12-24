import { useRef, useState } from "react"
import { ArrowUpRightIcon, HeartIcon } from "@phosphor-icons/react"
import { motion, useReducedMotion } from "motion/react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"

import type { About, Common } from "./kit"
import { dayYear, Hero, num, Panel, pressed, Rise, short, useShared } from "./kit"

export const about: About = {
  name: "Hear feedback",
  paste: "Use https://github.com/yulonghe97/x-dashboards to read the replies to this post and tell me what people want: <link to a launch post>." }

/** pick: the theme that opens first, the one the title is about. Leave out `a`, the handle, on a page that anyone can open: the link still works. */
type Data = Common & {
  title: string; note?: string; read: number; pick?: string
  post: { id: string; a: string; name: string; v: number; replies: number; t: number }
  themes: { id: string; name: string; kind: string; so: string; n: number; likes: number; cut?: number }[]
  replies: { id: string; a?: string; t: string; l: number; th: string }[]
}

const choices = [{ id: "act", name: "Act on it" }, { id: "watch", name: "Watch" }, { id: "skip", name: "Skip" }]

export default function Page({ d }: { d: Data }) {
  const [open, setOpen] = useState(d.pick ?? d.themes[0].id)
  const detail = useRef<HTMLDivElement>(null)
  const phone = useIsMobile()
  const still = useReducedMotion()
  const { get, set } = useShared()
  const theme = d.themes.find((t) => t.id === open) ?? d.themes[0]
  const quotes = d.replies.filter((r) => r.th === theme.id)
  const max = Math.max(...d.themes.map((t) => t.n))

  return (
    <>
      <Hero title={d.title}>
        {d.read} of {num(d.post.replies)} replies to{" "}
        <a className="text-foreground underline underline-offset-4" href={`https://x.com/${d.post.a}/status/${d.post.id}`} target="_blank" rel="noreferrer">{d.post.name}’s launch post</a>{" "}
        from {dayYear(d.post.t)}, most-liked first. It got {short(d.post.v)} views. {d.note}
      </Hero>

      <div className="grid items-start gap-4 lg:grid-cols-[400px_1fr]">
        <Rise i={1}>
          <Panel className="p-2 sm:p-2">
            <h2 className="px-3 pt-3 pb-2 text-lg font-semibold tracking-tight">What people wrote about</h2>
            <ul>
              {d.themes.map((t) => (
                <li key={t.id}>
                  <button type="button" aria-pressed={t.id === theme.id} onClick={() => { setOpen(t.id); if (phone) detail.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }) }} className={cn("grid w-full grid-cols-[1fr_auto] gap-x-3 rounded-xl px-3 py-3 text-left text-base transition-colors duration-150", t.id === theme.id ? "bg-muted" : "hover:bg-muted/60")}>
                    <span className="font-medium">{t.name}{choices.some((c) => c.id === get(`decide:${t.id}`)) && <span className="text-muted-foreground font-normal"> · {choices.find((c) => c.id === get(`decide:${t.id}`))?.name}</span>}</span>
                    <span className="font-semibold tabular-nums">{t.n}</span>
                    <span className="bg-border col-span-2 mt-2 h-1.5 overflow-hidden rounded-full">
                      <span className={cn("block h-full rounded-full", t.id === theme.id ? "bg-hit" : "bg-muted-foreground")} style={{ width: `${(t.n / max) * 100}%` }} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        </Rise>

        <div ref={detail} className="min-w-0 scroll-mt-4">
          <Rise i={2}>
            <Panel>
              <motion.div key={theme.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }}>
                <p className="text-muted-foreground text-base first-letter:uppercase">{theme.kind}, {theme.n} replies, {num(theme.likes)} likes</p>
                <h2 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{theme.name}</h2>
                <p className="mt-4 text-lg"><span className="text-hit-text font-semibold">Do this:</span> {theme.so}</p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <ToggleGroup aria-label={`Decide on ${theme.name}`} variant="outline" value={[get(`decide:${theme.id}`) ?? ""]} onValueChange={(v: string[]) => set(`decide:${theme.id}`, v[0] ?? "open")}>
                    {choices.map((c) => (
                      <ToggleGroupItem key={c.id} value={c.id} className={cn("h-11 px-4 text-base", pressed)}>
                        {c.name}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  <span className="text-muted-foreground text-base">Your agent reads the choice on its next run.</span>
                </div>

                <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">
                  {quotes.map((q) => (
                    <li key={q.id} className="flex flex-col border-t py-4">
                      <blockquote className="text-lg leading-snug break-words">{q.t}</blockquote>
                      <a href={`https://x.com/${q.a ?? "i"}/status/${q.id}`} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground mt-auto flex min-h-11 items-center gap-1.5 text-base">
                        <span className="truncate">{q.a ? `@${q.a}` : "On X"}</span>
                        <HeartIcon size={14} className="ml-1 shrink-0" aria-label="likes" />
                        <span className="tabular-nums">{num(q.l)}</span>
                        <ArrowUpRightIcon size={14} className="ml-auto shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
                {(theme.cut ?? 0) > 0 && <p className="text-muted-foreground mt-2 text-base">{theme.cut} counted but not shown, for language.</p>}
              </motion.div>
            </Panel>
          </Rise>
        </div>
      </div>
    </>
  )
}

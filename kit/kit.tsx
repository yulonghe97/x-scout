// The shared parts of every dashboard. A recipe adds one Page.tsx on top of them.
import type { ReactNode } from "react"
import { useState } from "react"
import { useCafeData } from "@artifact-cafe/app"
import { ArrowUpRightIcon, CaretLeftIcon, CaretRightIcon, CheckIcon, CopyIcon, MoonIcon, SunIcon } from "@phosphor-icons/react"
import { motion } from "motion/react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

import raw from "./data.json"

/** Fields that any data.json can have. `lang` is the language of the page, as "zh-CN". `sample` marks made-up data, so its links go nowhere. `demo` marks a public example. With either one, each visit starts fresh. */
export interface Common { on: string; source: string; lang?: string; sample?: boolean; demo?: boolean }
/** `read` is how many the agent read, `added` is how many of them it put on the page. */
export interface Run { at: string; read: number; added: number; ids?: string[] }
/** `paste` is the line that lets a visitor make their own. Leave it out on a private page: the button and the footer link go away. */
export interface About { name: string; paste?: string }

// ---- numbers and dates

const { lang, sample, demo } = raw as Partial<Common>
export const num = (x: number) => Math.round(x).toLocaleString("en-US")
export const short = (x: number) => (x >= 1e6 ? `${(x / 1e6).toFixed(1)}M` : x >= 1e4 ? `${Math.round(x / 1e3)}K` : num(x))
export const times = (m: number) => `${m >= 10 ? num(m) : m.toFixed(1)}×`
export const median = (xs: number[]) => {
  const s = xs.toSorted((a, b) => a - b)
  const h = s.length >> 1
  return s.length === 0 ? 0 : s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2
}
export const day = (t: number) => new Date(t * 1000).toLocaleDateString(lang ?? "en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
export const dayYear = (t: number) => new Date(t * 1000).toLocaleDateString(lang ?? "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
export const month = (t: number) => new Date(t * 1000).toLocaleDateString(lang ?? "en-US", { month: "short", timeZone: "UTC" })
/** The first day of each month between two times, for the ticks of a chart. */
export const months = (from: number, to: number) => {
  const d = new Date(from * 1000)
  return Array.from({ length: 24 }, (_, i) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1 + i, 1) / 1000).filter((t) => t <= to)
}

// ---- the frame

const root = document.documentElement
root.lang = lang ?? "en"
const stored = () => { try { return localStorage.getItem("theme") } catch { return null } }
root.classList.toggle("dark", (stored() ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark")

export const copyText = (text: string, done: () => void) =>
  navigator.clipboard.writeText(text).then(done, () => { toast.error("Copy is blocked here. Select the text instead.") })

export function Header({ name, paste, sample }: About & { sample?: boolean }) {
  const [dark, setDark] = useState(root.classList.contains("dark"))
  const [copied, setCopied] = useState(false)
  const flip = () => {
    root.classList.toggle("dark", !dark)
    try { localStorage.setItem("theme", dark ? "light" : "dark") } catch { /* private mode: the choice lasts for this visit */ }
    setDark(!dark)
  }
  return (
    <header className="mx-auto flex h-20 max-w-6xl items-center gap-2 px-5">
      <p className="mr-auto min-w-0 truncate text-base font-semibold tracking-tight">
        {name}{sample && <span className="text-muted-foreground font-normal"> with sample data</span>}
      </p>
      <Button variant="ghost" size="icon" className="size-11" onClick={flip} aria-label={dark ? "Use the light theme" : "Use the dark theme"}>
        {dark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
      </Button>
      {paste && <Dialog>
        <DialogTrigger render={<Button variant="outline" className="h-11 px-4 text-base" />}>Make your own</DialogTrigger>
        <DialogContent className="gap-5 p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold tracking-tight">Make your own</DialogTitle>
            <DialogDescription className="text-base">Paste this to Claude Code, Codex or Cursor.</DialogDescription>
          </DialogHeader>
          <p className="bg-muted rounded-lg p-4 text-base leading-relaxed break-words select-all">{paste}</p>
          <Button className="h-11 text-base" onClick={() => copyText(paste, () => { setCopied(true); setTimeout(() => setCopied(false), 2000) })}>
            {copied ? <CheckIcon size={18} /> : <CopyIcon size={18} />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </DialogContent>
      </Dialog>}
    </header>
  )
}

export const Footer = ({ on, source, paste }: Common & Pick<About, "paste">) => (
  <footer className="text-muted-foreground mx-auto flex max-w-6xl flex-wrap justify-between gap-x-8 gap-y-2 px-5 pb-16 text-sm">
    <p className="max-w-2xl text-pretty">{source} Updated {on}.</p>
    {paste && <a className="hover:text-foreground underline underline-offset-4" href="https://github.com/yulonghe97/x-dashboards" target="_blank" rel="noreferrer">Made with x-dashboards</a>}
  </footer>
)

export const Rise = ({ i = 0, className, children }: { i?: number; className?: string; children: ReactNode }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: i * 0.07, ease: [0.2, 0.8, 0.2, 1] }}>
    {children}
  </motion.div>
)

/** The finding or the job as a headline. One line of context below it. */
export const Hero = ({ title, children }: { title: string; children: ReactNode }) => (
  <Rise className="pt-2 pb-6">
    <h1 className="max-w-4xl text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1>
    <p className="text-muted-foreground mt-3 max-w-4xl text-lg text-pretty">{children}</p>
  </Rise>
)

export const Section = ({ i = 2, title, note, children }: { i?: number; title: string; note?: string; children: ReactNode }) => (
  <Rise i={i} className="mt-16">
    <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h2>
    {note && <p className="text-muted-foreground mt-2 text-base">{note}</p>}
    <div className="mt-6">{children}</div>
  </Rise>
)

export const Panel = ({ className, children }: { className?: string; children: ReactNode }) => (
  <section className={cn("bg-card min-w-0 rounded-2xl border p-5 sm:p-6", className)}>{children}</section>
)

/** Proof that the agent was here, and what it did. */
export const RunLine = ({ children }: { children: ReactNode }) => (
  <p className="text-muted-foreground flex items-baseline gap-2.5 text-base"><span className="bg-hit size-2 shrink-0 rounded-full" />{children}</p>
)

/** A strong selected state for toggles that act as tabs. */
export const pressed = "aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground/90 aria-pressed:hover:text-background"

/** A button that opens a page in a new tab. With sample data it says so and stays. */
export const Out = ({ href, sample, children, className, variant = "outline", onClick }: { href: string; sample?: boolean; children: ReactNode; className?: string; variant?: "default" | "outline" | "ghost"; onClick?: () => void }) => (
  <Button variant={variant} className={cn("h-11 px-4 text-base", className)} nativeButton={false} render={<a href={href} target="_blank" rel="noreferrer" />} onClick={(e) => { onClick?.(); if (sample) { e.preventDefault(); toast("This is sample data. Make your own to see real posts.") } }}>
    {children}
    <ArrowUpRightIcon size={16} />
  </Button>
)

/** The item in focus beside a chart, with the top five below it. The arrows walk the ranking, so nobody needs a mouse to read the chart. */
export function Focus({ id, big, unit, text, meta, link, rank, of, step, top, pick }: { id: string; big: string; unit: string; text: string; meta: string; link: ReactNode; rank: number; of: number; step: (by: number) => void; top: { id: string; name: string; value: string; note?: string }[]; pick: (id: string) => void }) {
  return (
    <Panel className="flex flex-col gap-4">
      <motion.div key={id} className="flex flex-col gap-4" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.18 }}>
        <div>
          <p className="text-5xl font-semibold tracking-tight tabular-nums">{big}</p>
          <p className="text-muted-foreground mt-1 text-base">{unit}</p>
        </div>
        <p className="line-clamp-4 text-lg leading-snug break-words">{text}</p>
        <p className="text-muted-foreground text-base tabular-nums">{meta}</p>
      </motion.div>
      <ol className="-mx-2 mt-auto border-t pt-3">
        {top.map((x, i) => (
          <motion.li key={x.id} layout="position" transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}>
            <button type="button" aria-pressed={x.id === id} onClick={() => pick(x.id)} className={cn("flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2 text-left text-base transition-colors duration-150", x.id === id ? "bg-muted" : "hover:bg-muted/60")}>
              <span className="text-muted-foreground tabular-nums">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">{x.name}</span>
              <span className="font-semibold tabular-nums">{x.value}</span>
              {x.note && <span className="text-muted-foreground w-[5.5rem] text-right text-sm tabular-nums">{x.note}</span>}
            </button>
          </motion.li>
        ))}
      </ol>
      <div className="flex items-center gap-1">
        {link}
        <span className="text-muted-foreground ml-auto text-sm whitespace-nowrap tabular-nums">{rank} of {of}</span>
        <Button variant="ghost" size="icon" className="size-11" disabled={rank === 1} onClick={() => step(-1)} aria-label="Previous"><CaretLeftIcon size={18} /></Button>
        <Button variant="ghost" size="icon" className="size-11" disabled={rank === of} onClick={() => step(1)} aria-label="Next"><CaretRightIcon size={18} /></Button>
      </div>
    </Panel>
  )
}

// ---- live data. On artifact.cafe everyone with the link shares it. In a local file it stays in the browser.

/** What the agent adds between publishes, with `artifact-cafe data insert rows`. The page needs no new version. */
export const useRows = () => useCafeData<{ kind: string; key: string; data: unknown }>("rows").records

const solo = Boolean(sample || demo)

/** What people click. The last value of a key wins. The agent reads it with `artifact-cafe data ls log`. */
export function useShared() {
  const { records, insert } = useCafeData<{ key: string; value: string }>("log")
  const [pending, setPending] = useState<Record<string, string>>({})
  const saved = new Map(solo ? [] : records.map((r) => [r.key, r.value]))
  return {
    get: (key: string) => pending[key] ?? saved.get(key),
    /** Every name under a prefix. After set("watch:ada", "yes"), list("watch:") gives ["ada"]. */
    list: (prefix: string) => [...new Map([...saved, ...Object.entries(pending)])].filter(([k, v]) => k.startsWith(prefix) && v !== "no").map(([k]) => k.slice(prefix.length)),
    set: (key: string, value: string) => {
      setPending((p) => ({ ...p, [key]: value }))
      if (solo) return
      insert({ key, value })
        .catch(() => toast.error("That wasn’t saved. Try again in a minute."))
        .finally(() => setPending((p) => Object.fromEntries(Object.entries(p).filter(([k]) => k !== key))))
    },
  }
}

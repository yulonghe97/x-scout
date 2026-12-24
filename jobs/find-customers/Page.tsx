import { useState } from "react"
import { CheckIcon, CopyIcon } from "@phosphor-icons/react"
import { AnimatePresence, motion } from "motion/react"
import { toast } from "sonner"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import type { About, Common, Run } from "./kit"
import { copyText, day, Hero, num, Out, Panel, pressed, Rise, RunLine, useRows, useShared } from "./kit"

export const about: About = {
  name: "Find customers",
  paste: "Use https://github.com/yulonghe97/x-scout to find people on X who are unhappy with <a rival> and might become my customers. I make <one sentence>." }

/** `warm` people wrote to you first. `draft` is the reply you send yourself. */
export interface Person {
  id: string; t: number; handle: string; name: string; bio: string; place: string; followers: number
  quote: string; need: string; why: string; draft: string; warm?: boolean; by: string; avatar?: string
}
type Data = Common & { product: string; run: Run; people: Person[] }

const steps = [
  { id: "todo", name: "To contact" },
  { id: "sent", name: "Sent" },
  { id: "talking", name: "Talking" },
  { id: "won", name: "Won" },
  { id: "skip", name: "Skipped" },
]
const LIMIT = 280

const Face = ({ p, className }: { p: Person; className: string }) => (
  <Avatar className={className}>
    {p.avatar && <AvatarImage src={p.avatar} alt="" />}
    <AvatarFallback className="text-base font-medium">{p.name.slice(0, 1).toUpperCase()}</AvatarFallback>
  </Avatar>
)

export default function Page({ d }: { d: Data }) {
  const { get, set } = useShared()
  const rows = useRows()
  const [tab, setTab] = useState("todo")
  const [sel, setSel] = useState<string | null>(null)
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [opened, setOpened] = useState<string | null>(null)

  const last = rows.filter((r) => r.kind === "run").at(-1)?.data as Run | undefined
  const run = last ?? d.run
  const fresh = new Set(last?.ids)
  const added = rows.filter((r) => r.kind === "lead").map((r) => r.data as Person)
  // People who wrote to you come first, then the ones from the last run.
  const rank = (p: Person) => (p.warm ? 0 : fresh.has(p.id) ? 1 : 2)
  const people = [...new Map([...d.people, ...added].map((p) => [p.id, p])).values()].toSorted((a, b) => rank(a) - rank(b))

  const stepOf = (p: Person) => get(`step:${p.id}`) ?? "todo"
  const count = (step: string) => people.filter((p) => stepOf(p) === step).length
  const list = people.filter((p) => stepOf(p) === tab)
  const p = list.find((x) => x.id === sel) ?? list[0]
  const left = count("todo")

  const move = (step: string) => {
    const i = list.indexOf(p)
    setSel((list[i + 1] ?? list[i - 1])?.id ?? null)
    set(`step:${p.id}`, step)
  }

  return (
    <>
      <Hero title={left ? `${left} ${left === 1 ? "person" : "people"} to contact` : "You’ve contacted everyone"}>
        Each of them posted something {d.product} can help with. Edit the reply, send it, then mark it as sent.
      </Hero>

      <Rise i={1} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <ToggleGroup aria-label="Status" variant="outline" className="flex-wrap" value={[tab]} onValueChange={(v: string[]) => { if (v[0]) { setTab(v[0]); setSel(null) } }}>
          {steps.map((s) => (
            <ToggleGroupItem key={s.id} value={s.id} className={cn("h-11 gap-2 px-4 text-base", pressed)}>
              {s.name} <span className="tabular-nums opacity-70">{count(s.id)}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <RunLine>Last run {run.at}: read {num(run.read)} replies, added {run.added} people.</RunLine>
      </Rise>

      <Rise i={2} className="mt-4 grid items-start gap-4 lg:grid-cols-[360px_1fr]">
        <Panel className="order-2 p-2 sm:p-2 lg:order-1">
          {list.length === 0 && <p className="text-muted-foreground p-4 text-base">No one here yet.</p>}
          <ul>
            <AnimatePresence initial={false}>
              {list.map((x) => (
                <motion.li key={x.id} layout="position" exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
                  <button type="button" aria-pressed={x.id === p.id} onClick={() => setSel(x.id)} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base transition-colors duration-150", x.id === p.id ? "bg-muted" : "hover:bg-muted/60")}>
                    <Face p={x} className="size-11" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate font-medium">{x.name}</span>
                        {x.warm && <Badge variant="outline" className="border-hit text-hit-text h-6 text-sm">Wrote to you</Badge>}
                        {fresh.has(x.id) && <Badge className="h-6 text-sm">New</Badge>}
                      </span>
                      <span className="text-muted-foreground block truncate">{x.need}</span>
                    </span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </Panel>

        <div className="order-1 min-w-0 lg:order-2">
          {p ? (
            <Panel>
              <motion.div key={p.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}>
                <div className="flex items-start gap-4">
                  <Face p={p} className="size-14" />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-semibold tracking-tight">{p.name}</h2>
                    <p className="text-muted-foreground text-base">@{p.handle}{p.place && `, ${p.place}`}, {num(p.followers)} followers</p>
                    {p.bio && <p className="text-base sm:truncate">{p.bio}</p>}
                  </div>
                </div>

                <blockquote className="mt-5 text-2xl leading-snug font-medium tracking-tight text-pretty break-words">{p.quote}</blockquote>
                <p className="text-muted-foreground mt-1.5 text-base">{day(p.t)}{p.by !== p.handle && `, replying to @${p.by}`}</p>
                <p className="mt-4 text-lg text-pretty"><span className="text-hit-text font-semibold">Why them:</span> {p.why}</p>

                {tab === "todo" ? <Reply key={p.id} sample={d.sample} p={p} text={edits[p.id] ?? p.draft} edit={(t) => setEdits({ ...edits, [p.id]: t })} sent={opened === p.id} onOpen={() => setOpened(p.id)} move={move} /> : (
                  <div className="mt-6 flex flex-wrap gap-2 border-t pt-5">
                    <Out sample={d.sample} href={`https://x.com/${p.handle}/status/${p.id}`}>Open on X</Out>
                    {steps.filter((s) => s.id !== tab).map((s) => (
                      <Button key={s.id} variant="ghost" className="h-11 px-4 text-base" onClick={() => move(s.id)}>{s.id === "todo" ? "Back to the list" : s.id === "skip" ? "Skip" : `Move to ${s.name.toLowerCase()}`}</Button>
                    ))}
                  </div>
                )}
              </motion.div>
            </Panel>
          ) : (
            <Panel className="grid min-h-60 place-items-center text-center">
              <p className="text-lg">{tab === "todo" ? "That’s everyone for now. The next run will add more people." : "People you move here will show up in this list."}</p>
            </Panel>
          )}
        </div>
      </Rise>
    </>
  )
}

function Reply({ sample, p, text, edit, sent, onOpen, move }: { sample?: boolean; p: Person; text: string; edit: (t: string) => void; sent: boolean; onOpen: () => void; move: (step: string) => void }) {
  const over = text.length > LIMIT
  return (
    <div className="mt-4 border-t pt-4">
      <div className="flex items-baseline justify-between">
        <Label htmlFor="reply" className="text-base font-semibold">Your reply</Label>
        <span className={cn("text-base tabular-nums", over ? "text-destructive font-medium" : "text-muted-foreground")}>{text.length} of {LIMIT}</span>
      </div>
      <Textarea id="reply" value={text} aria-invalid={over} onChange={(e) => edit(e.target.value)} className="mt-2 min-h-24 px-4 py-3 text-lg leading-normal md:text-lg" />
      <div className="mt-3 flex flex-wrap gap-2">
        <Out sample={sample} variant={sent ? "outline" : "default"} onClick={onOpen} href={`https://x.com/intent/post?in_reply_to=${p.id}&text=${encodeURIComponent(text)}`}>Reply on X</Out>
        <Button variant={sent ? "default" : "outline"} className="h-11 px-4 text-base" onClick={() => move("sent")}><CheckIcon size={18} />Mark as sent</Button>
        <Button variant="ghost" className="h-11 px-4 text-base" onClick={() => copyText(text, () => toast("Reply copied"))}><CopyIcon size={18} />Copy</Button>
        <Button variant="ghost" className="text-muted-foreground h-11 px-4 text-base sm:ml-auto" onClick={() => move("skip")}>Skip</Button>
      </div>
    </div>
  )
}

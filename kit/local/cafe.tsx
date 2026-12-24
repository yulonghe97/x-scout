// Stands in for @artifact-cafe/app when you build a dashboard into one HTML file.
// Clicks stay in this browser. To share them with a team, publish to artifact.cafe.
import type { ReactNode } from "react"
import { useSyncExternalStore } from "react"

export const Screen = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => <section id={id} aria-label={label}>{children}</section>
export const useScreen = () => ({ screen: "main", param: null as string | null, go: () => {} })

type Row = Record<string, unknown> & { id: string; mine: true }
const memory = new Map<string, Row[]>()
const readers = new Set<() => void>()
const where = (name: string) => `${location.pathname}#${name}`
const read = (name: string) => {
  if (!memory.has(name)) {
    let rows: Row[] = []
    try { rows = JSON.parse(localStorage.getItem(where(name)) ?? "[]") } catch { /* storage is off: start empty */ }
    memory.set(name, rows)
  }
  return memory.get(name)!
}
const write = (name: string, rows: Row[]) => {
  memory.set(name, rows)
  try { localStorage.setItem(where(name), JSON.stringify(rows)) } catch { /* storage is off: keep it for this visit */ }
  for (const r of readers) r()
}
const subscribe = (f: () => void) => { readers.add(f); return () => { readers.delete(f) } }

export function useCafeData<T extends object>(name: string) {
  const records = useSyncExternalStore(subscribe, () => read(name)) as unknown as (T & { id: string })[]
  return {
    records, status: "ready" as const, error: null, more: false,
    insert: async (fields: T) => { const row = { ...fields, id: crypto.randomUUID(), mine: true } as unknown as Row; write(name, [...read(name), row]); return row as unknown as T & { id: string } },
    update: async (id: string, fields: Partial<T>) => { write(name, read(name).map((r) => (r.id === id ? { ...r, ...fields } : r))) },
    remove: async (id: string) => { write(name, read(name).filter((r) => r.id !== id)) },
  }
}

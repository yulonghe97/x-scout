import "@fontsource-variable/geist"
import "./app.css"

import { Screen } from "@artifact-cafe/app"
import { IconContext } from "@phosphor-icons/react"
import { MotionConfig } from "motion/react"

import { Toaster } from "@/components/ui/sonner"

import raw from "./data.json"
import type { Common } from "./kit"
import { Footer, Header } from "./kit"
import Page, { about } from "./Page"

const data = raw as unknown as Parameters<typeof Page>[0]["d"] & Common

export default function App() {
  return (
    <IconContext.Provider value={{ weight: "bold", size: 16 }}>
      <MotionConfig reducedMotion="user">
        <Screen id="main" label={about.name}>
          <Header {...about} sample={data.sample} />
          <main className="mx-auto max-w-6xl px-5 pb-10">
            <Page d={data} />
          </main>
          <Footer {...data} paste={about.paste} />
        </Screen>
        <Toaster position="bottom-center" />
      </MotionConfig>
    </IconContext.Provider>
  )
}

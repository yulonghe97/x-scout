# Make a page that has no recipe yet

1. Answer the three questions below.
2. Pick the form that fits the data, and start from the recipe beside it: `node tools/start.mjs <recipe> <new folder>`.
3. Write your own `Page.tsx` and your own `data.json`. You choose the shape. Only `on` (the date) and `source` (where the data comes from and what is missing, in one sentence) must be there.
4. Calculate the data with a small script, never by hand, and keep the script in the folder.

## Decide first

1. **Who opens it, and when?** "The founder, each morning."
2. **What do they do in the first ten seconds?** Answer someone, approve something, pick one. If the answer is "look at it", find the choice behind the look.
3. **Why do they come back?** New people, new prices, a changed rank. If nothing changes, make a one-page answer and do not schedule it.

## The page

- The first screen shows the job and the control that does it. At 1280 × 800, no scrolling to the main button.
- One main thing. Pick its form from the data:

| The data | The form | Start from |
|---|---|---|
| People who each need an action | A list on the left, the one in focus on the right | `find-customers` |
| What happened since one moment, as a launch | One line of time, a row for each kind, a mark for each person | `answer-launch` |
| Things that need a yes, in the order they come | A board with a column for each day | `approve-posts` |
| Opinions, or reasons with counts | Themes with counts on the left, what is behind them on the right | `hear-feedback` |
| What stands out over time | Dots over time, with a line for normal | `study-account` |
| Several accounts side by side | One lane each, size for the amount | `watch-rivals` |
| A choice between options with numbers | Rows with a strip, and an "Add" on each | `check-creators` |

- One accent color, `bg-hit` or `text-hit-text`. It marks what beats normal by a lot, or what needs the reader now. Nothing else gets it.
- Text is 16 px or larger. Only small labels are 14 px. Controls are 44 px high: `h-11`.
- Numbers use `tabular-nums` and their unit. No number appears only on hover.
- Every control works. Remove one that does nothing.
- With no data yet, say why and what to do.
- Give each block that people can talk about an `id` that stays the same between versions: comments hold on to it.

## The parts, from `./kit`

| Part | Use |
|---|---|
| `about` | Export it from `Page.tsx`. `name` is the page. `paste` lets a visitor make their own: leave it out for a private page, and the button and the footer link go away. |
| `Hero` | The title and one line below it |
| `Section`, `Panel`, `Rise` | A titled block, a card, an entrance |
| `Focus` | The item in focus beside a chart, with the top five |
| `Out` | A button that opens a page in a new tab |
| `RunLine` | "Last run …, read …, added …" |
| `useShared()` | What people click: `get(key)`, `set(key, value)`, `list(prefix)`. Keys hold 60 characters, values 40. One person can save ten clicks a minute. |
| `useRows()` | What the agent adds later, with no new version |
| `num`, `short`, `times`, `median`, `day`, `dayYear` | Numbers and dates |

These come from `@/components/ui/<name>` (shadcn): avatar, badge, button, chart, dialog, input, label, slider, table, textarea, toggle-group. Use `toggle-group` for tabs. Charts use `recharts`. Icons come from `@phosphor-icons/react`. Motion comes from `motion/react`.

## Before you show it

Build it, open it at 1280 and at 390 pixels wide, and click everything once with your browser tool. With no browser tool, take two pictures, at "1280,800" and at "390,844": `npx -y playwright install chromium` (about 200 MB, once), then `npx -y playwright screenshot --viewport-size "1280,800" --color-scheme light --wait-for-timeout 1500 file://<full path>/dashboard.html page.png`. A picture clicks nothing: tell the user what you did not try. Read only the title and the numbers. If they do not tell you what to do, start again from "Decide first".

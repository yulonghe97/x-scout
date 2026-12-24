#!/usr/bin/env node
// Reads public X posts through the FxTwitter API. No key, no login, no dependencies. Node 20 or later.
// This file lives in https://github.com/yulonghe97/x-teardown. dashboard-anything has a copy: change it here first.
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir, userInfo } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const API = process.env.X_API ?? "https://api.fxtwitter.com"; // set X_API to use your own FxEmbed
const HANDLES = process.env.X_API ?? "https://api.vxtwitter.com";
const DAY = 86400;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => Math.floor(Date.now() / 1000);

const HELP = `Read public X posts. No key, no login.

  node x.mjs <post link>              the post, its thread, or the full article
  node x.mjs <post link> --replies    the replies too, and which ones the author answered
  node x.mjs @handle                  every original post against a normal one
  node x.mjs @one @two @three         the accounts side by side

  --days 30      how far back to read an account
  --week         with several accounts: also every post from the last 7 days
  --groups f     count your own groups of posts or replies: {"name": ["id", "id"]}
  --max 500      most replies to read
  --seconds 60   stop after this long and say what is missing
  --json         data instead of Markdown

In PowerShell, write a handle without the @.`;

/** "https://x.com/jack/status/20", "20", "@jack", "jack", "x.com/jack", "id:12" */
export function parse(arg) {
  const s = arg.trim();
  const post = s.match(/(?:x|twitter|fxtwitter|vxtwitter|fixupx)\.com\/(?:\w+|i\/web)\/(?:status|article)\/(\d+)/i) ?? s.match(/^(\d+)$/);
  if (post) return { post: post[1] };
  const user = s.match(/^@?(\w{1,15})$/) ?? s.match(/^(id:\d+)$/) ?? s.match(/(?:x|twitter)\.com\/@?(\w{1,15})\/?(?:\?.*)?$/i);
  if (user) return { user: user[1] };
  throw new Error(`Give a post link or an @handle, not "${arg}".`);
}

let blocked = 0;
async function get(url) {
  let r;
  try {
    r = await fetch(url, { headers: { "User-Agent": "x.mjs/1.0" }, signal: AbortSignal.timeout(20000) });
    blocked = 0;
    // The service is free and shared. When it says no, stop: more tries make it worse.
    if (![403, 429].includes(r.status) || !url.startsWith(API)) return { code: r.status, body: await r.json().catch(() => ({})) };
  } catch (e) {
    // The sandbox of an agent often has no network. Say so at once: more tries can't help.
    const why = e.cause?.code;
    if (/^(ENOTFOUND|EAI_AGAIN|EPERM|EACCES|ENETUNREACH|ECONNREFUSED)$/.test(why) && ++blocked > 1) throw new Error(`Can't reach ${new URL(url).host} from here (${why}). If you run in a sandbox, run the same command again with network access.`);
    return { code: 0, body: {} };
  }
  throw new Error(`${new URL(API).host} refuses requests from this network now (${r.status}). It can be too many requests, or the address of a VPN. Don't run this again and again: wait an hour.`);
}

// ---- a copy of each read, in the temporary folder

const file = (name) => join(tmpdir(), `x-teardown-${userInfo().uid}`, `${name.toLowerCase().replace(":", "-")}.json`);
function save(name, data) {
  mkdirSync(dirname(file(name)), { recursive: true });
  writeFileSync(file(name), JSON.stringify(data));
}
function load(name) {
  try { return JSON.parse(readFileSync(file(name), "utf8")); } catch { return null; }
}

// ---- shapes

const media = (s) => {
  const n = s.media?.photos?.length ?? 0;
  return s.media?.videos?.length ? "video" : n ? `${n} image${n > 1 ? "s" : ""}` : "text";
};
const images = (s) => [...(s.media?.photos ?? []).map((p) => p.url), ...(s.media?.videos ?? []).map((v) => v.thumbnail_url)].filter(Boolean);
const place = (a) => (typeof a.location === "string" ? a.location : (a.location?.location ?? ""));
const site = (a) => (typeof a.website === "string" ? a.website : (a.website?.url ?? ""));

export const tidy = (s) => ({
  id: s.id,
  url: `https://x.com/${s.author.screen_name}/status/${s.id}`,
  t: s.created_timestamp,
  // A list of posts gives only the start of an article. Read the post itself for all of it.
  text: s.article ? articleText(s.article) || s.article.preview_text || "" : (s.text ?? ""),
  ...(s.article && { title: s.article.title }),
  views: s.views ?? null,
  saves: s.bookmarks ?? 0,
  likes: s.likes ?? 0,
  replies: s.replies ?? 0,
  reposts: s.reposts ?? 0,
  media: media(s),
  ...(images(s).length && { images: images(s) }),
  ...(s.quote && { quotes: { by: s.quote.author?.screen_name, text: s.quote.text } }),
  ...(s.replying_to?.status && { to: s.replying_to.status }),
  by: {
    handle: s.author.screen_name,
    name: s.author.name,
    bio: (s.author.description ?? "").replace(/\s+/g, " ").trim(),
    place: place(s.author),
    site: site(s.author),
    followers: s.author.followers ?? 0,
    avatar: s.author.avatar_url ?? "",
  },
});

/** X articles come as Draft.js blocks. */
export function articleText({ content, media_entities }) {
  const ents = new Map((Array.isArray(content?.entityMap) ? content.entityMap : Object.entries(content?.entityMap ?? {}).map(([key, value]) => ({ key, value }))).map((e) => [String(e.key), e.value ?? e]));
  const images = new Map((media_entities ?? []).map((m) => [String(m.media_id), m.media_info?.original_img_url]));
  let n = 0;
  const lines = (content?.blocks ?? []).map((b) => {
    n = b.type === "ordered-list-item" ? n + 1 : 0;
    if (b.type === "atomic") {
      const e = ents.get(String(b.entityRanges?.[0]?.key));
      if (e?.type === "MARKDOWN") return e.data.markdown;
      if (e?.type === "TWEET") return `https://x.com/i/status/${e.data.tweetId ?? e.data.tweet_id}`;
      return e?.type === "MEDIA" ? (e.data.mediaItems ?? []).map((m) => `![image](${images.get(String(m.mediaId)) ?? ""})`).join("\n") : "";
    }
    let text = b.text;
    for (const r of [...(b.entityRanges ?? [])].sort((a, z) => z.offset - a.offset)) {
      const url = ents.get(String(r.key))?.data?.url;
      if (url) text = `${text.slice(0, r.offset)}[${text.slice(r.offset, r.offset + r.length)}](${url})${text.slice(r.offset + r.length)}`;
    }
    const lead = { "header-one": "# ", "header-two": "## ", "header-three": "### ", "unordered-list-item": "- ", "ordered-list-item": `${n}. `, blockquote: "> " }[b.type] ?? "";
    return lead + text;
  });
  return lines.filter((l) => l.trim()).join("\n\n");
}

export const median = (xs) => {
  const s = xs.toSorted((a, b) => a - b);
  const h = s.length >> 1;
  return s.length === 0 ? 0 : s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
};

// ---- a post

export async function readPost(id, { seconds = 60 } = {}) {
  const end = Date.now() + seconds * 1000;
  for (let k = 0; ; k++) {
    // The thread route also answers for a single post.
    const { code, body } = await get(`${API}/2/${k % 2 ? "status" : "thread"}/${id}`);
    if (code === 200 && body.status) {
      const thread = (body.thread ?? []).filter((s) => s?.id && s.author).map(tidy);
      const post = tidy(body.status);
      return { post, thread: thread.length > 1 ? thread : [post] };
    }
    if (code === 404 || code === 401) throw new Error(`X has no public post ${id}. It may be deleted or private, or the link has a typo.`);
    if (Date.now() > end || k > 6) throw new Error("The X reader did not answer. Try again in a few minutes.");
    await wait(800 * (k + 1));
  }
}

// ---- its replies

export async function readReplies(id, { max = 500, seconds = 60 } = {}) {
  const end = Date.now() + seconds * 1000;
  const { post, thread } = await readPost(id, { seconds });
  const seen = new Map();
  let failed = 0;
  let ended = false;
  for (const mode of ["likes", "recency"]) {
    let cursor = null;
    let dry = 0;
    while (seen.size < max && Date.now() < end) {
      const { code, body } = await get(`${API}/2/conversation/${id}?ranking_mode=${mode}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`);
      if (code !== 200) {
        if (++failed > 6) break;
        await wait(1000 * failed);
        continue;
      }
      const before = seen.size;
      for (const r of body.replies ?? []) if (r.id !== id) seen.set(r.id, tidy(r));
      dry = seen.size === before ? dry + 1 : 0;
      const next = body.cursor?.bottom;
      // X repeats pages near the end. Three pages with nothing new means there is no more to get.
      if (!next || next === cursor || dry === 3) { ended = true; break; }
      cursor = next;
    }
  }
  const replies = [...seen.values()].sort((a, b) => b.likes - a.likes);
  const me = post.by.handle;
  const answers = new Map(replies.filter((r) => r.by.handle === me).map((r) => [r.to, r.text]).reverse());
  for (const r of replies) if (r.by.handle !== me) r.answer = answers.get(r.id) ?? null;
  const why = replies.length >= post.replies ? "" : seen.size >= max ? `stopped at --max ${max}` : ended ? "X shows no more of them without a login" : "time ran out";
  const d = { post, thread, replies, got: replies.length, of: Math.max(post.replies, replies.length), missing: why };
  save(`post-${id}`, d);
  return d;
}

// ---- an account

async function findUser(name, end) {
  if (name.startsWith("id:")) return name.slice(3);
  const lost = new Error(`No answer for @${name}. Check the spelling. If it is right, try again in a few minutes.`);
  for (let k = 0; Date.now() < end; k++) {
    // Name lookups fail in waves, and the two services fail at different times.
    const a = await get(`${API}/2/profile/${name}`);
    if (a.body.user?.id) return String(a.body.user.id);
    const b = await get(`${HANDLES}/${name}`);
    if (b.body.id) return String(b.body.id);
    if (k === 5) throw lost;
    await wait(1000 * (k + 1));
  }
  throw lost;
}

const own = (r, uid) => String(r.author?.id) === uid && !r.reposted_by && !r.replying_to && !(r.text ?? "").trimStart().startsWith("@");

export async function readUser(name, { days = 30, seconds = 60 } = {}) {
  const end = Date.now() + seconds * 1000;
  const floor = now() - days * DAY;
  const old = load(`${name}-${days}`);
  // A finished read is good for an hour. A read that was cut off continues where it stopped.
  const s = old && now() - old.at < (old.done ? 3600 : 6 * 3600) ? old : { at: 0, uid: null, cursor: null, done: false, read: 0, posts: {}, who: null };
  s.uid ??= await findUser(name, end);
  let failed = 0;
  while (!s.done && Date.now() < end) {
    let page = null;
    // The replies route by number answers most often. The plain route is the second try.
    for (const extra of ["&with_replies=true", ""]) {
      const { code, body } = await get(`${API}/2/profile/id:${s.uid}/statuses?count=100${extra}${s.cursor ? `&cursor=${encodeURIComponent(s.cursor)}` : ""}`);
      if (code === 200 && body.results?.length) { page = body; break; }
    }
    if (!page) {
      if (++failed > 25) break;
      await wait(Math.max(0, Math.min(1500 * failed, 6000, end - Date.now())));
      continue;
    }
    failed = 0;
    let newest = 0;
    for (const r of page.results) {
      s.read++;
      if (String(r.author?.id) !== s.uid || r.reposted_by) continue;
      s.who = tidy(r).by;
      newest = Math.max(newest, r.created_timestamp);
      if (own(r, s.uid)) s.posts[r.id] = tidy(r);
    }
    const next = page.cursor?.bottom;
    s.done = !next || next === s.cursor || (newest > 0 && newest < floor);
    s.cursor = next ?? s.cursor;
    s.at = now();
  }
  save(`${name}-${days}`, s);
  if (!s.who) throw new Error(`No posts came back for ${name.startsWith("id:") ? name : `@${name}`}. The account may be private or empty. If it is not, try again in a few minutes.`);

  const posts = Object.values(s.posts).filter((p) => p.t >= floor).sort((a, b) => b.t - a.t);
  // Views still climb on the first day, so young posts do not count toward the normal post.
  const settled = posts.filter((p) => p.views && p.t < now() - DAY);
  const normal = median(settled.map((p) => p.views));
  for (const p of posts) {
    delete p.by;
    p.times = p.views && normal ? Math.round((p.views / normal) * 100) / 100 : null;
    p.young = p.t >= now() - DAY;
  }
  const sum = (k) => settled.reduce((a, p) => a + p[k], 0);
  const per1k = settled.length ? Math.round((sum("saves") / sum("views")) * 1e5) / 100 : 0;
  return { user: s.who, days, normal, per1k, week: posts.filter((p) => p.t >= now() - 7 * DAY).length, posts, read: s.read, missing: s.done ? "" : `it reaches back to ${date(posts.at(-1)?.t)} only, and the normal post can still change. Run the same command again to continue` };
}

// ---- Markdown

const date = (t) => (t ? new Date(t * 1000).toISOString().slice(0, 10) : "nothing yet");
const n = (x) => (x == null ? "?" : Math.round(x).toLocaleString("en-US"));
const times = (x) => (x == null ? "?" : `${x >= 10 ? n(x) : x >= 0.1 ? x.toFixed(1) : x}×`);
const cut = (t, max) => ([...t].length > max ? `${[...t].slice(0, max).join("").trimEnd()}…` : t);
// Quoted, so text from a post never looks like part of the report.
const quote = (t) => t.split("\n").map((l) => `> ${l}`).join("\n");
const cell = (t) => cut(t.replace(/https?:\S+/g, "").replace(/[|`[\]<>*_#\\\s]+/g, " ").trim(), 70) || "(no words)";
const words = (r) => ({ ...r, text: r.text.replace(/^(@\w+\s*)+/, "") || "(no words)" });
const body = (p) => [p.title && quote(`Article: ${p.title}\n`), quote(p.text), p.quotes && `>\n> Quotes @${p.quotes.by}:\n${quote(quote(p.quotes.text ?? ""))}`, p.images && `\nImages: ${p.images.join(" ")}`].filter(Boolean).join("\n");
const line = (p) => `${date(p.t)}, ${n(p.views)} views, ${n(p.likes)} likes, ${n(p.saves)} saves, ${p.media}${p.young ? ", less than a day old" : ""}`;
// In a list of posts, the start is enough. The link has the rest.
const item = (p) => `### ${times(p.times)} ${p.url}\n${line(p)}\n\n${body({ ...p, text: cut(p.text, 500), images: undefined })}`;
const best = (posts) => posts.filter((p) => p.times != null).toSorted((a, b) => b.times - a.times);
const bio = (d) => `${n(d.user?.followers)} followers.\n\n${quote(`${d.user?.name}. ${d.user?.bio}`)}`;
const head = (d) => `${d.missing ? `**Not complete:** ${d.missing}.\n\n` : ""}Read ${n(d.read)} posts, replies and reposts. ${d.posts.length} of them are original posts from the last ${d.days} days.`;

/** Each post is a mark: later goes right, more views go up. 1 to 5 are the best five. */
export function chart(posts) {
  const all = best(posts.filter((p) => !p.young || p.times > 1));
  if (all.length < 10) return "";
  const wide = 62;
  const up = (p) => Math.max(-1, Math.log10(p.times || 0.1)); // the bottom row takes everything under 0.1×
  const top = Math.max(1, Math.ceil(up(all[0])));
  const [from, to] = [Math.min(...all.map((p) => p.t)), Math.max(...all.map((p) => p.t))];
  const rows = Array.from({ length: (top + 1) * 3 + 1 }, (_, r) => Array(wide).fill(r === top * 3 ? "─" : " "));
  for (const [i, p] of [...all.entries()].reverse()) {
    const row = rows[Math.round((top - up(p)) * 3)];
    let x = Math.round(((p.t - from) / (to - from || 1)) * (wide - 1));
    while (i < 5 && /\d/.test(row[x]) && x < wide - 1) x++;
    row[x] = i < 5 ? String(i + 1) : "•";
  }
  const name = (r) => (r % 3 ? "" : `${n(10 ** (top - r / 3)) === "0" ? "0.1" : n(10 ** (top - r / 3))}×`).padStart(7);
  return [...rows.map((r, i) => `${name(i)} ${r.join("")}${i === top * 3 ? " normal" : ""}`.trimEnd()), `${" ".repeat(8)}${date(from)}${date(to).padStart(wide - 10)}`].join("\n");
}

const table = (posts) => ["| | Against normal | Views | Saves (for 1,000 views) | Post |", "|---|---:|---:|---:|---|", ...best(posts).slice(0, 5).map((p, i) => `| ${i + 1} | ${times(p.times)} | ${n(p.views)} | ${n(p.saves)} (${((1000 * p.saves) / p.views).toFixed(1)}) | [${cell(p.title ?? p.text)}](${p.url}) |`)].join("\n");

function kinds(posts) {
  const of = (p) => (p.title ? "article" : /image/.test(p.media) ? "image" : p.media);
  const all = posts.filter((p) => p.times != null && !p.young);
  return ["article", "video", "image", "text"].map((k) => [k, all.filter((p) => of(p) === k).map((p) => p.times)]).filter(([, g]) => g.length > 2)
    .map(([k, g]) => [k, g.length, median(g)]).sort((a, b) => b[2] - a[2]).map(([k, c, m]) => `${k} ${times(m)} (${c} posts)`).join(", ");
}

function account(d) {
  const drawn = chart(d.posts);
  return [
    `# @${d.user?.handle}: a normal post gets ${n(d.normal)} views`,
    bio(d),
    `${head(d)} Normal is the middle one. ${d.per1k} saves for every 1,000 views.`,
    drawn && `\`\`\`text\n${drawn}\n\`\`\``,
    d.posts.length && table(d.posts),
    kinds(d.posts) && `The middle post of each kind: ${kinds(d.posts)}.`,
    d.posts.length && "## Every post, best first",
    ...d.posts.toSorted((a, b) => (b.times ?? 0) - (a.times ?? 0)).map(item),
  ];
}

const accounts = (ds, week) => [
  `# ${ds.length} accounts side by side`,
  ["| Account | Followers | A normal post | Views for 100 followers | Saves for 1,000 views | Posts in 7 days | Best post |", "|---|---:|---:|---:|---:|---:|---|", ...ds.toSorted((a, b) => b.normal - a.normal).map((d) => { const b = best(d.posts)[0]; return `| @${d.user?.handle} | ${n(d.user?.followers)} | ${n(d.normal)} | ${d.user?.followers ? ((100 * d.normal) / d.user.followers).toFixed(1) : "?"} | ${d.per1k.toFixed(1)} | ${d.week} | ${b ? `[${times(b.times)}, ${n(b.views)} views](${b.url})` : "none"} |`; })].join("\n"),
  ...ds.flatMap((d) => [`## @${d.user?.handle}`, bio(d), head(d), d.posts.length && table(d.posts), ...(week ? [`${d.week || "No"} posts in the last 7 days${d.week ? ":" : "."}`, ...d.posts.filter((p) => p.t >= now() - 7 * DAY).map(item)] : [])]),
];

function post(d) {
  const me = d.post.by.handle;
  const own = new Set([d.post, ...d.thread].map((p) => p.id));
  const parent = d.thread[0].to;
  const out = [`# ${d.post.title ? "Article" : "Post"} by @${me}`, `${line(d.post)}. ${d.post.url}`, parent && `A reply to https://x.com/i/status/${parent}`, ...d.thread.map(body)];
  if (!d.replies) return out;
  const rest = d.replies.filter((r) => !own.has(r.id));
  const direct = rest.filter((r) => own.has(r.to) && r.by.handle !== me);
  const ids = new Set(rest.map((r) => r.id));
  return [
    ...out,
    `## Replies: read ${n(d.got)} of ${n(d.of)}${d.missing ? ` (${d.missing})` : ""}`,
    `${n(direct.length)} of them answer this post directly. @${me} answered ${n(direct.filter((r) => r.answer != null).length)} of those.`,
    // An answer by the author goes under the reply that it belongs to.
    ...rest.filter((r) => r.by.handle !== me || !ids.has(r.to)).map((r) => `@${r.by.handle}, ${n(r.by.followers)} followers, ${n(r.likes)} likes, ${r.url}\n${body(words(r))}${r.answer != null ? `\n\n@${me} answered:\n${quote(words({ text: r.answer }).text)}` : ""}`),
  ];
}

/** Counts groups that a person or an agent made: { "name": ["id", …] }. The reader does the counting, so the numbers are right. */
export function counted(d, groups) {
  const all = new Map((d.posts ?? d.replies).map((p) => [p.id, p]));
  const left = new Set(all.keys());
  const wrong = [];
  const rows = Object.entries(groups).map(([name, ids]) => {
    const list = ids.filter((id) => left.delete(id) || void wrong.push(id)).map((id) => all.get(id));
    return d.posts
      ? { name, posts: list.length, middle: median(list.filter((p) => p.times != null && !p.young).map((p) => p.times)), top: best(list)[0] }
      : { name, replies: list.length, likes: list.reduce((a, r) => a + r.likes, 0), waiting: list.filter((r) => r.answer === null).length, top: list.toSorted((a, b) => b.likes - a.likes)[0] };
  });
  return { rows: rows.sort((a, b) => (d.posts ? b.middle - a.middle : b.replies - a.replies)), left: [...left], wrong };
}

const groupTable = (d, { rows, left, wrong }) => [
  [
    ...(d.posts ? ["| Kind | Posts | Middle post | Best one |", "|---|---:|---:|---|"] : [`| Theme | Replies | Likes | No answer from @${d.post.by.handle} | Most liked |`, "|---|---:|---:|---:|---|"]),
    ...rows.map((r) => `| ${cell(r.name)} | ${d.posts ? `${r.posts} | ${times(r.middle)}` : `${r.replies} | ${n(r.likes)} | ${r.waiting}`} | ${r.top ? `[${cell(words(r.top).text)}](${r.top.url})` : ""} |`),
  ].join("\n"),
  `${left.length} of ${(d.posts ?? d.replies).length} are in no group${left.length ? `: ${left.slice(0, 20).join(" ")}${left.length > 20 ? " …" : ""}` : ""}.`,
  wrong.length && `**Not counted**, because the ID is not in this read or is in two groups: ${wrong.join(" ")}. Write each ID one time, in quotes.`,
].filter(Boolean).join("\n\n");

/** What a read looks like as text: a post, its replies, one account, or a list of accounts. */
export const markdown = (d, { week = false } = {}) => (Array.isArray(d) ? accounts(d, week) : d.posts ? account(d) : post(d)).filter(Boolean).join("\n\n");

// ---- command line

async function main() {
  const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { replies: { type: "boolean" }, week: { type: "boolean" }, groups: { type: "string" }, json: { type: "boolean" }, help: { type: "boolean", short: "h" }, days: { type: "string", default: "30" }, max: { type: "string", default: "500" }, seconds: { type: "string", default: "60" } } });
  if (o.help || !positionals.length) { console.log(HELP); process.exitCode = o.help ? 0 : 1; return; }
  const opt = { days: Number(o.days), max: Number(o.max), seconds: Number(o.seconds) };
  if (Object.values(opt).some((v) => !(v > 0))) throw new Error("--days, --max and --seconds take a number above 0.");
  const asked = positionals.map(parse);
  const groups = o.groups && JSON.parse(readFileSync(o.groups, "utf8"));
  let d;
  if (asked.length === 1) {
    const { user, post: id } = asked[0];
    // Groups count the read that they were made from, so take the copy and not a new read.
    d = user ? await readUser(user, opt) : (groups && load(`post-${id}`)) || (await (o.replies || groups ? readReplies : readPost)(id, opt));
    if (groups) {
      const c = counted(d, groups);
      console.log(o.json ? JSON.stringify(c) : groupTable(d, c));
      return;
    }
  } else {
    if (asked.some((a) => a.post)) throw new Error("Give one post link, or one or more @handles.");
    d = [];
    // The service is free and shared, so four at a time.
    const next = asked.values();
    await Promise.all([1, 2, 3, 4].map(async () => {
      for (const { user } of next) await readUser(user, opt).then((x) => d.push(x), (e) => { console.error(e.message); process.exitCode = 1; });
    }));
    if (!d.length) return;
  }
  console.log(o.json ? JSON.stringify(d) : markdown(d, { week: o.week }));
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e.message); process.exitCode = 1; });

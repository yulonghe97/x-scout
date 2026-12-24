#!/usr/bin/env node
// Reads public X posts through the FxTwitter API. No key, no login, no dependencies. Node 20 or later.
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
  --groups f     count your own groups, by the numbers in the list: {"name": [1, 4, 9]}
  --saved        use the copy of the last run, with no network, so the numbers stay the same
  --max 500      most replies to read
  --seconds 100  stop after this long and say what is missing
  --json         data instead of Markdown. "n" is the number in the list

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
  await wait(300); // One page after the other, with a short rest, fails far less than a rush.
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
  throw new Error(`${new URL(API).host} refuses requests from this network now (${r.status}). It can be too many requests, or the address of a VPN. Wait ten minutes before you run this again.`);
}

/** The same, for the middle of a long read: a half read is worth keeping, so the reason to stop is a value and not an error. */
const ask = (url) => get(url).catch((e) => ({ code: 0, body: {}, stop: e.message }));

// ---- a copy of each read, in the temporary folder

const file = (name) => join(tmpdir(), `x-dashboards-${userInfo().uid}`, `${name.toLowerCase().replace(":", "-")}.json`);
function save(name, data) {
  mkdirSync(dirname(file(name)), { recursive: true });
  writeFileSync(file(name), JSON.stringify(data));
}
function load(name) {
  try { return JSON.parse(readFileSync(file(name), "utf8")); } catch { return null; }
}
const unread = () => new Error("There is no copy of this read. Run the same command without --saved or --groups first.");

// ---- shapes

const media = (s) => {
  const n = s.media?.photos?.length ?? 0;
  return s.media?.videos?.length ? "video" : n ? `${n} image${n > 1 ? "s" : ""}` : "text";
};
const images = (s) => [...(s.media?.photos ?? []).map((p) => p.url), ...(s.media?.videos ?? []).map((v) => v.thumbnail_url)].filter(Boolean);
const place = (a) => (typeof a.location === "string" ? a.location : (a.location?.location ?? ""));
const site = (a) => (typeof a.website === "string" ? a.website : (a.website?.url ?? ""));

export function tidy(s) {
  // A list of posts gives only the start of an article. Read the post itself for all of it.
  const article = s.article ? articleText(s.article) || s.article.preview_text || "" : "";
  const said = (s.text ?? "").replace(/\s*https?:\/\/x\.com\/i\/article\/\d+\s*$/, "");
  return {
    id: s.id,
    url: `https://x.com/${s.author.screen_name}/status/${s.id}`,
    t: s.created_timestamp,
    // A post can be only an article, or its own words and an article.
    text: said || article,
    ...(s.article && { title: s.article.title }),
    ...(said && article && { article }),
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
  };
}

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

export async function readPost(id, { seconds = 100 } = {}) {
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

export async function readReplies(id, { max = 500, seconds = 100, saved = false } = {}) {
  const end = saved ? 0 : Date.now() + seconds * 1000;
  const old = load(`post-${id}`);
  if (saved && !old?.left) throw unread();
  // A read that was cut off continues where it stopped. A finished one starts again: new replies keep coming.
  const s = saved || (old?.left?.length && now() - old.at < 6 * 3600) ? old : { ...(await readPost(id, { seconds })), replies: [], left: [["likes", ""], ["recency", ""]] };
  const seen = new Map(s.replies.map((r) => [r.id, r]));
  let [failed, dry, stop] = [0, 0, ""];
  while (s.left.length && seen.size < max && Date.now() < end) {
    const [mode, cursor] = s.left[0];
    const { code, body, stop: no } = await ask(`${API}/2/conversation/${id}?ranking_mode=${mode}${cursor && `&cursor=${encodeURIComponent(cursor)}`}`);
    if (code !== 200) {
      stop = no ?? "";
      if (stop || ++failed > 6) break;
      await wait(Math.max(0, Math.min(1000 * failed, end - Date.now())));
      continue;
    }
    failed = 0;
    const before = seen.size;
    for (const r of body.replies ?? []) if (r.id !== id) seen.set(r.id, tidy(r));
    dry = seen.size === before ? dry + 1 : 0;
    const next = body.cursor?.bottom;
    // X repeats pages near the end. Three pages with nothing new means there is no more to get.
    if (!next || next === cursor || dry === 3) { s.left.shift(); dry = 0; }
    else s.left[0] = [mode, next];
  }
  if (stop && !seen.size) throw new Error(stop);
  const { post, thread } = s;
  const replies = [...seen.values()].sort((a, b) => b.likes - a.likes);
  const answers = new Map(replies.filter((r) => r.by.handle === post.by.handle).map((r) => [r.to, r.text]).reverse());
  for (const r of replies) if (r.by.handle !== post.by.handle) r.answer = answers.get(r.id) ?? null;
  others({ post, thread, replies }).forEach((r, i) => { r.n = i + 1; });
  if (!saved) save(`post-${id}`, { post, thread, replies, left: s.left, at: now() });
  const all = replies.length >= post.replies || !s.left.length;
  const why = replies.length >= post.replies ? "" : all ? "X shows no more of them without a login" : seen.size >= max ? `stopped at --max ${max}` : `not complete: ${stop || "run the same command again to continue"}`;
  return { post, thread, replies, got: replies.length, of: Math.max(post.replies, replies.length), missing: why };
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

export async function readUser(name, { days = 30, seconds = 100, saved = false } = {}) {
  const end = saved ? 0 : Date.now() + seconds * 1000;
  const old = load(`${name}-${days}`);
  if (saved && !old?.who) throw unread();
  // A finished read is good for an hour. A read that was cut off continues where it stopped.
  const s = saved || (old && now() - old.at < (old.done ? 3600 : 6 * 3600)) ? old : { at: now(), uid: null, cursor: null, done: false, read: 0, back: 0, posts: {}, who: null };
  s.uid ??= await findUser(name, end);
  let [failed, stop] = [0, ""];
  while (!s.done && Date.now() < end) {
    let page = null;
    // The replies route by number answers most often. The plain route is the second try.
    for (const extra of ["&with_replies=true", ""]) {
      const { code, body, stop: no } = await ask(`${API}/2/profile/id:${s.uid}/statuses?count=100${extra}${s.cursor ? `&cursor=${encodeURIComponent(s.cursor)}` : ""}`);
      stop = no ?? "";
      if (code === 200 && body.results?.length) page = body;
      if (page || stop) break;
    }
    if (!page) {
      if (stop || ++failed > 25) break;
      await wait(Math.max(0, Math.min(1500 * failed, 6000, end - Date.now())));
      continue;
    }
    failed = 0;
    let newest = 0;
    for (const r of page.results) {
      s.read++;
      if (String(r.author?.id) !== s.uid || r.reposted_by) continue;
      s.who = tidy(r).by;
      s.back = r.created_timestamp;
      newest = Math.max(newest, r.created_timestamp);
      if (own(r, s.uid)) s.posts[r.id] = tidy(r);
    }
    const next = page.cursor?.bottom;
    s.done = !next || next === s.cursor || (newest > 0 && newest < now() - days * DAY);
    s.cursor = next ?? s.cursor;
    s.at = now();
  }
  save(`${name}-${days}`, s);
  if (!s.who && stop) throw new Error(stop);
  if (!s.who) throw new Error(`No posts came back for ${name.startsWith("id:") ? name : `@${name}`}. The account may be private or empty. If it is not, try again in a few minutes.`);

  // Everything counts from the time of the read, so the same copy gives the same numbers later.
  const since = (d) => (p) => p.t >= s.at - d * DAY;
  const posts = Object.values(s.posts).filter(since(days)).sort((a, b) => b.t - a.t);
  // Views still climb on the first day, so young posts do not count toward the normal post.
  const settled = posts.filter((p) => p.views && !since(1)(p));
  const normal = median(settled.map((p) => p.views));
  for (const p of posts) {
    delete p.by;
    p.times = p.views && normal ? Math.round((p.views / normal) * 100) / 100 : null;
    p.young = since(1)(p);
  }
  ranked(posts).forEach((p, i) => { if (!p.young) p.n = i + 1; });
  const sum = (k) => settled.reduce((a, p) => a + p[k], 0);
  const per1k = settled.length ? Math.round((sum("saves") / sum("views")) * 1e5) / 100 : 0;
  const missing = s.done ? "" : `it reaches back to ${date(s.back)} only, and the normal post can still change. ${stop || "Run the same command again to continue"}`;
  return { user: s.who, days, normal, per1k, week: posts.filter(since(7)).length, posts, read: s.read, back: date(s.back), missing };
}

// ---- Markdown

const date = (t) => (t ? new Date(t * 1000).toISOString().slice(0, 10) : "nothing yet");
const n = (x) => (x == null ? "?" : Math.round(x).toLocaleString("en-US"));
const times = (x) => (x == null ? "?" : `${x >= 10 ? n(x) : x >= 0.1 ? x.toFixed(1) : x}×`);
const cut = (t, max) => ([...t].length > max ? `${[...t].slice(0, max).join("").trimEnd()}…` : t);
// Quoted, so text from a post never looks like part of the report.
const quote = (t) => t.split("\n").map((l) => `> ${l}`).join("\n");
const cell = (t, max = 70) => cut(t.replace(/https?:\S+/g, "").replace(/[|`[\]<>*_#\\\s]+/g, " ").trim(), max) || "(no words)";
const words = (r, none = "(no words)") => ({ ...r, text: r.text.replace(/^(@\w+\s*)+/, "") || none });
const body = (p) => [p.article && quote(`${p.text}\n`), p.title && quote(`Article: ${p.title}\n`), quote(p.article ?? p.text), p.quotes && `>\n> Quotes @${p.quotes.by}:\n${quote(quote(p.quotes.text ?? ""))}`, p.images && `\nImages: ${p.images.join(" ")}`].filter(Boolean).join("\n");
const line = (p) => `${date(p.t)}, ${n(p.views)} views, ${n(p.likes)} likes, ${n(p.saves)} saves, ${p.media}${p.young ? ", less than a day old" : ""}`;
// In a list, each post is one line of facts and one line of words. The link has the rest.
const flat = (t, max) => cut(t.replace(/\s+/g, " ").trim(), max);
const item = (p, i) => [
  `${p.young ? "New " : i == null ? "" : `#${i + 1} `}${times(p.times)} ${date(p.t)}, ${p.media}, ${n(p.views)} views, ${n(p.likes)} likes, ${n(p.saves)} saves, ${p.id}`,
  `> ${p.title && !p.article ? `Article: ${flat(p.title, 120)}. ` : ""}${flat(p.text, 240)}${p.article ? ` [article: ${flat(p.title, 120)}]` : ""}${p.quotes ? ` [quotes @${p.quotes.by}: ${flat(p.quotes.text ?? "", 120)}]` : ""}`,
].join("\n");
/** What a list shows, in the order of its numbers. A post under a day old has no number: it still climbs. */
const ranked = (posts) => [...posts.filter((p) => !p.young).toSorted((a, b) => (b.times ?? -1) - (a.times ?? -1)), ...posts.filter((p) => p.young)];
/** Replies by other people. The author's own words go under the reply that they answer. */
const others = (d) => { const own = new Set([d.post, ...d.thread].map((p) => p.id)); return d.replies.filter((r) => r.by.handle !== d.post.by.handle && !own.has(r.id)); };
const settled = (posts) => posts.filter((p) => !p.young && p.times != null);
const best = (posts) => settled(posts).toSorted((a, b) => b.times - a.times);
const bio = (d) => `${n(d.user?.followers)} followers.\n\n${quote(`${d.user?.name}. ${d.user?.bio}`)}`;
// Views can be bought. A post that many people saw and almost nobody saved is worth a second look.
const thin = (posts) => {
  const big = posts.filter((p) => p.views > 20000);
  const few = big.filter((p) => p.saves * 10000 < p.views);
  return few.length ? ` ${few.length} of the ${big.length} posts with over 20,000 views have under 1 save for every 10,000.` : "";
};
const half = (d) => (d.missing ? `**Not complete:** ${d.missing.replace(/\.$/, "")}.` : "");
const head = (d) => `Read ${n(d.read)} posts, replies and reposts, back to ${d.back}. ${d.posts.length} of them are original posts from the last ${d.days} days.${thin(d.posts)}`;

/** Each post is a mark: later goes right, more views go up. 1 to 5 are the best five. */
export function chart(posts) {
  const all = best(posts);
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
  const key = "Right is later. Up is more views. 1 to 5 are the best five.";
  return [...rows.map((r, i) => `${name(i)} ${r.join("")}${i === top * 3 ? " normal" : ""}`.trimEnd()), `${" ".repeat(8)}${date(from)}${date(to).padStart(wide - 10)}`, "", key].join("\n");
}

const table = (posts) => ["| | Against normal | Views | Saves (for 1,000 views) | Post |", "|---|---:|---:|---:|---|", ...best(posts).slice(0, 5).map((p, i) => `| ${i + 1} | ${times(p.times)} | ${n(p.views)} | ${n(p.saves)} (${((1000 * p.saves) / p.views).toFixed(1)}) | [${cell(p.article ? p.text : (p.title ?? p.text))}](${p.url}) |`)].join("\n");

function kinds(posts) {
  const of = (p) => (p.title ? "article" : /image/.test(p.media) ? "image" : p.media);
  const all = settled(posts);
  return ["article", "video", "image", "text"].map((k) => [k, all.filter((p) => of(p) === k).map((p) => p.times)]).filter(([, g]) => g.length > 2)
    .map(([k, g]) => [k, g.length, median(g)]).sort((a, b) => b[2] - a[2]).map(([k, c, m]) => `${k} ${times(m)} (${c} posts)`).join(", ");
}

function account(d) {
  const drawn = chart(d.posts);
  const young = d.posts.filter((p) => p.young);
  return [
    `# @${d.user?.handle}: a normal post gets ${n(d.normal)} views`,
    half(d),
    bio(d),
    `${head(d)} Normal is the middle one. ${d.per1k} saves for every 1,000 views.`,
    drawn && `\`\`\`text\n${drawn}\n\`\`\``,
    d.posts.length && table(d.posts),
    kinds(d.posts) && `The middle post of each kind: ${kinds(d.posts)}.`,
    young.length && `Under a day old, so not counted yet: ${young.length}. The best of them has ${times(Math.max(...young.map((p) => p.times ?? 0)))} so far.`,
    d.posts.length && `## Every post, best first\n\nThe last number of a line is the post ID. Its link is https://x.com/${d.user?.handle}/status/<ID>`,
    ...ranked(d.posts).map(item),
  ];
}

function accounts(ds, week) {
  const row = (d) => {
    const top = best(d.posts)[0];
    const reach = d.user?.followers ? ((100 * d.normal) / d.user.followers).toFixed(1) : "?";
    return `| @${d.user?.handle}${d.missing ? ", **not complete**" : ""} | ${n(d.user?.followers)} | ${n(d.normal)} | ${reach} | ${d.per1k.toFixed(1)} | ${d.week} | ${top ? `[${times(top.times)}, ${n(top.views)} views, ${date(top.t)}](${top.url})` : "none"} |`;
  };
  return [
    `# ${ds.length} accounts side by side`,
    ...ds.filter((d) => d.missing).map((d) => `@${d.user?.handle}: ${half(d)}`),
    ["| Account | Followers | A normal post | Views for 100 followers | Saves for 1,000 views | Posts in 7 days | Best post |", "|---|---:|---:|---:|---:|---:|---|", ...ds.toSorted((a, b) => b.normal - a.normal).map(row)].join("\n"),
    ...ds.flatMap((d) => [`## @${d.user?.handle}`, bio(d), head(d), d.posts.length && table(d.posts), ...(week ? [`Posts in the last 7 days: ${d.week}.`, ...d.posts.slice(0, d.week).map((p) => item(p))] : [])]),
  ];
}

function post(d) {
  const me = d.post.by.handle;
  const parent = d.thread[0].to;
  const out = [`# ${d.post.title ? "Article" : "Post"} by @${me}`, `${line(d.post)}. ${d.post.url}`, parent && `A reply to https://x.com/i/status/${parent}`, ...d.thread.map(body)];
  if (!d.replies) return out;
  const list = others(d);
  const own = new Set([d.post, ...d.thread].map((p) => p.id));
  const direct = list.filter((r) => own.has(r.to));
  return [
    ...out,
    `## Replies: read ${n(d.got)} of ${n(d.of)}${d.missing ? ` (${d.missing})` : ""}`,
    `${n(direct.length)} of them answer this post directly. @${me} answered ${n(direct.filter((r) => r.answer != null).length)} of those. The last number of a line is the reply ID. Its link is https://x.com/<handle>/status/<ID>`,
    ...list.map((r, i) => [
      `#${i + 1} ${n(r.likes)} likes, @${r.by.handle}, ${n(r.by.followers)} followers, ${date(r.t)}, ${r.id}`,
      `> ${flat(words(r).text, 600)}${r.quotes ? ` [quotes @${r.quotes.by}: ${flat(r.quotes.text ?? "", 120)}]` : ""}`,
      // Few words often come with a picture that says the rest.
      r.images && r.text.length < 60 && `Images: ${r.images.join(" ")}`,
      r.answer != null && `@${me} answered: > ${flat(words({ text: r.answer }).text, 300)}`,
    ].filter(Boolean).join("\n")),
  ];
}

/** Counts groups that a person or an agent made: { "name": [1, 4, 9] }. The reader does the counting, so the numbers are right. */
export function counted(d, groups) {
  const list = d.posts ? ranked(d.posts).filter((p) => !p.young) : others(d);
  const free = new Set(list);
  const wrong = [];
  const rows = Object.entries(groups).map(([name, marks]) => {
    const g = marks.filter((m) => free.delete(list[m - 1]) || void wrong.push(m)).map((m) => list[m - 1]);
    return d.posts
      ? { name, posts: g.length, middle: median(settled(g).map((p) => p.times)), top: best(g)[0] }
      : { name, replies: g.length, likes: g.reduce((a, r) => a + r.likes, 0), waiting: g.filter((r) => r.answer === null).length, top: g.toSorted((a, b) => b.likes - a.likes)[0] };
  });
  const silent = (p) => !d.posts && !/[\p{L}\p{N}]/u.test(words(p, "").text.replace(/https?:\S+/g, ""));
  const left = [...free].filter((p) => !silent(p));
  return { rows: rows.sort((a, b) => (d.posts ? b.middle - a.middle : b.replies - a.replies)), of: list.length, silent: free.size - left.length, left: left.map((p) => list.indexOf(p) + 1), wrong };
}

function groupTable(d, { rows, of, left, silent, wrong }) {
  const answered = d.replies?.some((r) => r.answer != null);
  const waiting = (x) => (answered ? ` ${x} |` : "");
  return [
    [
      ...(d.posts ? ["| Kind | Posts | Middle post | Best one |", "|---|---:|---:|---|"] : [`| Theme | Replies | Likes |${waiting(`No answer from @${d.post.by.handle}`)} Most liked |`, `|---|---:|---:|${waiting("---:").trim()}---|`]),
      ...rows.map((r) => `| ${cell(r.name)} | ${d.posts ? `${r.posts} | ${times(r.middle)} |` : `${r.replies} | ${n(r.likes)} |${waiting(r.waiting)}`} ${r.top ? `[${cell(words(r.top).text, d.posts ? 70 : 140)}](${r.top.url})` : ""} |`),
    ].join("\n"),
    `${of - left.length - silent} of ${of} ${d.posts ? "posts" : "replies by other people"} are in a group.${silent ? ` ${silent} have no words.` : ""}${left.length ? ` Not in a group: ${left.map((i) => `#${i}`).join(" ")}` : ""}`,
    wrong.length && `**Not counted**, because it is not in the list or is in two groups: ${wrong.map((i) => `#${i}`).join(" ")}.`,
  ].filter(Boolean).join("\n\n");
}

/** What a read looks like as text: a post, its replies, one account, or a list of accounts. */
export const markdown = (d, { week = false } = {}) => (Array.isArray(d) ? accounts(d, week) : d.posts ? account(d) : post(d)).filter(Boolean).join("\n\n");

// ---- command line

async function main() {
  const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { replies: { type: "boolean" }, saved: { type: "boolean" }, week: { type: "boolean" }, groups: { type: "string" }, json: { type: "boolean" }, help: { type: "boolean", short: "h" }, days: { type: "string", default: "30" }, max: { type: "string", default: "500" }, seconds: { type: "string", default: "100" } } });
  if (o.help || !positionals.length) { console.log(HELP); process.exitCode = o.help ? 0 : 1; return; }
  const opt = { days: Number(o.days), max: Number(o.max), seconds: Number(o.seconds) };
  if (Object.values(opt).some((v) => !(v > 0))) throw new Error("--days, --max and --seconds take a number above 0.");
  const asked = positionals.map(parse);
  // Groups count the copy that their numbers came from, never a new read.
  const how = { ...opt, saved: Boolean(o.saved || o.groups) };
  let d;
  if (asked.length === 1) {
    const { user, post: id } = asked[0];
    d = user ? await readUser(user, how) : await (o.replies || o.groups ? readReplies : readPost)(id, how);
    if (o.groups) {
      const c = counted(d, JSON.parse(readFileSync(o.groups, "utf8")));
      console.log(o.json ? JSON.stringify(c) : groupTable(d, c));
      return;
    }
  } else {
    if (asked.some((a) => a.post)) throw new Error("Give one post link, or one or more @handles.");
    d = [];
    // The service is free and shared, so two at a time.
    const next = asked.values();
    const end = Date.now() + opt.seconds * 1000;
    await Promise.all([1, 2].map(async () => {
      for (const { user } of next) await readUser(user, { ...how, seconds: (end - Date.now()) / 1000 }).then((x) => d.push(x), (e) => { console.error(e.message); process.exitCode = 1; });
    }));
    if (!d.length) return;
  }
  console.log(o.json ? JSON.stringify(d) : markdown(d, { week: o.week }));
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e.message); process.exitCode = 1; });

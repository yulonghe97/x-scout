#!/usr/bin/env node
// Reads public X posts through the FxTwitter API. No key, no login, no dependencies. Node 20 or later.
import { mkdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from "node:fs";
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

  node x.mjs <post link>                 the post, its thread, or the full article
  node x.mjs <post link> --replies       the replies too, and which ones the author answered
  node x.mjs <post link> --reposts       who reposted it, with their bios
  node x.mjs @handle                     every original post against a normal one
  node x.mjs @one @two --answered        the people that these accounts answer, and what they said
  node x.mjs @handle --following         who it follows, with their bios. Also: --followers
  node x.mjs @one @two @three            the accounts side by side
  node x.mjs @one @two @three --new 48   what they posted in the last 48 hours, fastest first

  --days 30      how far back to read an account
  --week         with several accounts: also every post from the last 7 days
  --groups f     count your own groups, by the numbers in the list: {"name": [1, 4, 9]}
  --saved        use the copy of the last run, with no network, so the numbers stay the same
  --max 500      most replies or people to read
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

/** Some answers give the number of an account as a bare number, and JavaScript rounds a long one. Keep it as text. */
const json = (text) => { try { return JSON.parse(text.replace(/"id":\s*(\d{16,})/g, '"id":"$1"')); } catch { return {}; } };

/** An error that every other request would get too: no network, or a service that says no. */
const wall = (why) => Object.assign(new Error(why), { wall: true });

let blocked = 0;
async function get(url) {
  // One page after the other, with a short rest, fails far less than a rush. Your own server needs no rest.
  if (!process.env.X_API) await wait(300);
  let r;
  try {
    r = await fetch(url, { headers: { "User-Agent": "x.mjs/1.0" }, signal: AbortSignal.timeout(20000) });
    blocked = 0;
    // The service is free and shared. When it says no, stop: more tries make it worse.
    if (![403, 429].includes(r.status) || !url.startsWith(API)) return { code: r.status, body: json(await r.text()) };
  } catch (e) {
    // The sandbox of an agent often has no network. Say so at once: more tries can't help.
    const why = e.cause?.code;
    if (/^(ENOTFOUND|EAI_AGAIN|EPERM|EACCES|ENETUNREACH|ECONNREFUSED)$/.test(why) && ++blocked > 1) throw wall(`Can't reach ${new URL(url).host} from here (${why}). If you run in a sandbox, run the same command again with network access.`);
    return { code: 0, body: {} };
  }
  throw wall(`${new URL(API).host} refuses requests from this network now (${r.status}). It can be too many requests, or the address of a VPN. Wait ten minutes before you run this again.`);
}

/** The same, for the middle of a long read: a half read is worth keeping, so the reason to stop is a value and not an error. */
const ask = (url) => get(url).catch((e) => ({ code: 0, body: {}, stop: e.message }));

// ---- a copy of each read, in the temporary folder

const file = (name) => join(tmpdir(), `x-scout-${userInfo().uid}`, `${name.toLowerCase().replaceAll(":", "-")}.json`);
function save(name, data) {
  mkdirSync(dirname(file(name)), { recursive: true });
  // An agent can run two commands at once on the same account. A rename is never seen half done.
  const part = `${file(name)}.${process.pid}`;
  writeFileSync(part, JSON.stringify(data));
  renameSync(part, file(name));
}
function load(name) {
  try { return JSON.parse(readFileSync(file(name), "utf8")); } catch { return null; }
}
const ids = load("ids") ?? {}; // name lookups fail in waves, so each number is kept
const unread = () => new Error("There is no copy of this read. Run the same command without --saved or --groups first.");

// ---- shapes

const media = (s) => {
  const n = s.media?.photos?.length ?? 0;
  return s.media?.videos?.length ? "video" : n ? `${n} image${n > 1 ? "s" : ""}` : "text";
};
const images = (s) => [...(s.media?.photos ?? []).map((p) => p.url), ...(s.media?.videos ?? []).map((v) => v.thumbnail_url)].filter(Boolean);
const place = (a) => (typeof a.location === "string" ? a.location : (a.location?.location ?? ""));
const site = (a) => (typeof a.website === "string" ? a.website : (a.website?.url ?? ""));

const person = (a) => ({
  handle: a.screen_name,
  name: a.name,
  bio: (a.description ?? "").replace(/\s+/g, " ").trim(),
  place: place(a),
  site: site(a),
  followers: a.followers ?? 0,
  avatar: a.avatar_url ?? "",
});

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
    by: person(s.author),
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
    const { code, body, stop: no } = await ask(`${API}/2/conversation/${id}?ranking_mode=${mode}${at(cursor)}`);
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
  const why = replies.length >= post.replies ? "" : all ? "X shows no more of them without a login" : seen.size >= max ? `ended by --max ${max}` : `not complete: ${stop || "run the same command again to continue"}`;
  return { post, thread, replies, got: replies.length, of: Math.max(post.replies, replies.length), missing: why };
}

// ---- an account

async function findUser(name, end, tries = 6) {
  if (name.startsWith("id:")) return name.slice(3);
  const key = name.toLowerCase();
  for (let k = 0; !ids[key] && k < tries && Date.now() < end; k++) {
    if (k) await wait(1000 * k);
    // Name lookups fail in waves, and the two services fail at different times.
    for (const url of [`${HANDLES}/${name}`, `${API}/2/profile/${name}`]) {
      const { body } = await get(url);
      const id = body.id ?? body.user?.id;
      if (id) { ids[key] = String(id); save("ids", ids); break; }
    }
  }
  if (!ids[key]) throw none(name, end, `No answer for @${name}. Check the spelling. If it is right, try again in a few minutes.`);
  return ids[key];
}

const nick = (name) => (name.startsWith("id:") ? name : `@${name}`);
/** When the time is over, nothing came back because nobody asked. That says nothing about the account. */
const none = (name, end, why) => new Error(Date.now() < end ? why : `No time left for ${nick(name)}. Run the same command again: it continues.`);
const nothing = (why) => `Nothing came back: ${why.replace(/\.$/, "")}.`;
const at = (cursor) => (cursor ? `&cursor=${encodeURIComponent(cursor)}` : "");

/** One page of an account: its posts, its replies, and the posts that it replied to. */
async function timeline(uid, cursor) {
  let empty = 0;
  // The replies route by number answers most often. The plain route is the second try.
  for (const extra of ["&with_replies=true", "", "&with_replies=true"]) {
    const { code, body, stop } = await ask(`${API}/2/profile/id:${uid}/statuses?count=100${extra}${at(cursor)}`);
    if (stop || (code === 200 && body.results?.length)) return { page: stop ? null : body, stop: stop ?? "" };
    // A page that broke is a 500. After the last post comes an empty page, so ask one more time to be sure.
    if (code === 200) empty++;
    if (!extra && !empty) break;
  }
  return { page: null, stop: "", over: Boolean(cursor) && empty > 1 };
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
    const { page, stop: no, over } = await timeline(s.uid, s.cursor);
    stop = no;
    s.done = Boolean(over);
    if (over) break;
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
  if (!saved) save(`${name}-${days}`, s);
  if (!s.who && stop) throw new Error(stop);
  if (!s.who) throw none(name, end, `No posts came back for ${nick(name)}. The account may be private or empty. If it is not, try again in a few minutes.`);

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

// ---- people

/** Who an account follows, who follows it, or who reposted a post. */
export async function readPeople(kind, name, { max = 500, seconds = 100, saved = false } = {}) {
  if (saved) return load(`${kind}-${name}`) ?? (() => { throw unread(); })();
  const end = Date.now() + seconds * 1000;
  const path = kind === "reposts" ? `status/${name}` : `profile/id:${await findUser(name, end)}`;
  const seen = new Map();
  let [cursor, failed, missing] = ["", 0, "stopped at --seconds"];
  while (Date.now() < end) {
    const { code, body, stop } = await ask(`${API}/2/${path}/${kind}?count=100${at(cursor)}`);
    if (code !== 200) {
      missing = stop ?? "the reader did not answer. Try again in a few minutes";
      if (stop || ++failed > 4) break;
      await wait(1000 * failed);
      continue;
    }
    failed = 0;
    const before = seen.size;
    for (const a of body.results ?? []) {
      seen.set(a.id, { ...person(a), posts: a.statuses ?? 0 });
      ids[a.screen_name.toLowerCase()] = String(a.id);
    }
    const next = body.cursor?.bottom;
    missing = seen.size >= max ? `ended by --max ${max}` : "";
    if (missing || !next || next === cursor || seen.size === before) break;
    [cursor, missing] = [next, "stopped at --seconds"];
  }
  if (!seen.size) throw new Error(missing ? `No list came back: ${missing.replace(/\.$/, "")}.` : "The list is empty, or X does not show it.");
  const d = { kind, name, people: [...seen.values()].map((p, i) => ({ n: i + 1, ...p })), missing };
  save("ids", ids);
  save(`${kind}-${name}`, d);
  return d;
}

// ---- who an account answers

/** A help account answers unhappy customers in public. Its replies show what they said, with no search. Several accounts make one list, so one count covers them all. */
export async function readAnswered(names, { days = 30, max = 500, seconds = 100, saved = false } = {}) {
  const key = `answered-${names.join("-")}`.slice(0, 200);
  if (saved) return load(key) ?? (() => { throw unread(); })();
  const end = Date.now() + seconds * 1000;
  const [seen, lost, reads, left] = [new Map(), [], [], new Set(names).values()];
  let [why, stop] = ["", false];
  // The service is free and shared, so two at a time.
  await Promise.all([1, 2].map(async () => {
    for (const name of left) {
      if (stop) lost.push(name);
      else await answered(name, { days, max, end, seen }).then((r) => { reads.push(r); stop ||= r.stop; }, (e) => { lost.push(name); why = e.message; stop ||= e.wall; });
    }
  }));
  // A help account also answers its main account.
  const own = new Set(reads.map((r) => r.uid));
  const replies = [...seen.values()].filter((r) => r.t >= now() - days * DAY && !own.has(ids[r.by.handle.toLowerCase()])).sort((a, b) => b.t - a.t || b.id - a.id);
  // A limit that the user set says less than a read that broke off.
  const missing = reads.map((r) => r.missing).sort((a, b) => /--max/.test(a) - /--max/.test(b)).find(Boolean) ?? "";
  if (!replies.length) throw new Error(why || (missing ? nothing(missing) : `${names.map(nick).join(" and ")} answered nobody in the last ${days} days.`));
  replies.forEach((r, i) => { r.n = i + 1; });
  const d = { kind: "answered", names: names.filter((x) => !lost.includes(x)), lost, days, back: date(Math.max(...reads.map((r) => r.back), now() - days * DAY)), replies, missing };
  save("ids", ids);
  save(key, d);
  return d;
}

async function answered(name, { days, max, end, seen }) {
  const uid = await findUser(name, end);
  let [cursor, failed, back, missing, stop, read] = ["", 0, now(), "stopped at --seconds", "", false];
  while (Date.now() < end) {
    const { page, stop: no, over } = await timeline(uid, cursor);
    stop = no;
    if (over) { missing = ""; break; }
    if (!page) {
      missing = stop || "the reader did not answer. Try again in a few minutes";
      if (stop || ++failed > 6) break;
      await wait(1000 * failed);
      continue;
    }
    [failed, read] = [0, true];
    let newest = 0;
    for (const r of page.results) {
      if (r.reposted_by || !r.author) continue;
      if (String(r.author.id) !== uid) { seen.set(r.id, { ...tidy(r), answeredBy: name }); ids[r.author.screen_name.toLowerCase()] = String(r.author.id); }
      else { back = Math.min(back, r.created_timestamp); newest = Math.max(newest, r.created_timestamp); }
    }
    const next = page.cursor?.bottom;
    missing = seen.size >= max ? `ended by --max ${max}` : "";
    if (missing || !next || next === cursor || (newest && newest < now() - days * DAY)) break;
    [cursor, missing] = [next, "stopped at --seconds"];
  }
  if (!read) throw Object.assign(new Error(nothing(missing)), { wall: Boolean(stop) });
  return { uid, back, missing, stop };
}

// ---- what many accounts posted since yesterday

async function recent(name, hours, end, tries) {
  const uid = await findUser(name, end, tries);
  const since = now() - hours * 3600;
  const [posts, replies] = [new Map(), new Set()];
  let [cursor, oldest] = ["", now()];
  // Three pages hold two days of all but the busiest accounts.
  for (let [k, failed] = [0, 0]; k < 3 && oldest > since && Date.now() < end;) {
    const { page, stop, over } = await timeline(uid, cursor);
    if (stop) throw wall(stop);
    if (!page) { if (over || ++failed >= tries) break; await wait(1000 * failed); continue; }
    k++;
    for (const r of page.results) {
      if (String(r.author?.id) !== uid || r.reposted_by) continue;
      oldest = Math.min(oldest, r.created_timestamp);
      if (own(r, uid)) posts.set(r.id, tidy(r)); else replies.add(r.id);
    }
    const next = page.cursor?.bottom;
    if (!next || next === cursor) break;
    cursor = next;
  }
  if (!posts.size && !replies.size) throw new Error("no answer");
  const answers = Math.round(replies.size / Math.max(1, (now() - oldest) / DAY));
  return [...posts.values()].filter((p) => p.t >= since).map((p) => {
    const age = Math.max(1, (now() - p.t) / 3600);
    return { ...p, age: Math.round(age), pace: Math.round((p.views ?? 0) / age), answers };
  });
}

/** The posts of the last hours from many accounts, the fastest first. */
export async function readNew(names, { hours = 48, seconds = 100, saved = false } = {}) {
  const old = saved && load("new");
  if (saved && old?.names?.join() !== names.join()) throw unread();
  if (saved) return old;
  const end = Date.now() + seconds * 1000;
  const posts = [];
  let [lost, stop] = [[...new Set(names)], ""];
  // One try each, so an account that fails does not cost the others their time. Then more tries for the ones that failed.
  for (const tries of [1, 3]) {
    if (stop) break;
    const left = lost.values();
    lost = [];
    // The service is free and shared, so two at a time.
    await Promise.all([1, 2].map(async () => {
      for (const name of left) {
        if (stop || Date.now() > end) lost.push(name);
        else await recent(name, hours, end, tries).then((p) => posts.push(...p), (e) => { lost.push(name); if (e.wall) stop = e.message; });
      }
    }));
  }
  if (lost.length === names.length) throw new Error(stop || "No account came back. Check the names, or try again in a few minutes.");
  posts.sort((a, b) => b.pace - a.pace).forEach((p, i) => { p.n = i + 1; });
  const d = { kind: "new", names, hours, posts, lost, missing: stop || (Date.now() > end ? "stopped at --seconds. Give fewer accounts, or a higher number" : "") };
  save("new", d);
  return d;
}

// ---- Markdown

const date = (t) => (t ? new Date(t * 1000).toISOString().slice(0, 10) : "nothing yet");
const n = (x) => (x == null ? "?" : Math.round(x).toLocaleString("en-US"));
const times = (x) => (x == null ? "?" : `${x >= 10 ? n(x) : x >= 0.1 ? x.toFixed(1) : x}×`);
const cut = (t, max) => ([...t].length > max ? `${[...t].slice(0, max).join("").trimEnd()}…` : t);
// Quoted, so text from a post never looks like part of the report.
const quote = (t) => t.split("\n").map((l) => `> ${l}`).join("\n");
const cell = (t, max = 70) => cut(t.replace(/https?:\S+/g, "").replace(/[|`[\]<>*_#\\\s]+/g, " ").trim(), max) || "(no words)";
const words = (r, none = "(no words)") => ({ ...r, text: r.text.replace(/^(@\w+[\s,:]*)+/, "") || none });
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
// A limit that the user set is not a failure.
const limit = (d) => (/--max/.test(d.missing) ? `, ${d.missing}` : "");
const half = (d) => (d.missing && !limit(d) ? `**Not complete:** ${d.missing.replace(/\.$/, "")}.` : "");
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
    `# @${d.user?.handle}: ${d.normal ? `a normal post gets ${n(d.normal)} views` : d.posts.length ? "its posts are too new to compare" : `no posts of its own in the last ${d.days} days`}`,
    half(d),
    bio(d),
    `${head(d)}${d.normal ? ` Normal is the middle one. ${d.per1k} saves for every 1,000 views.` : ""}`,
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
  // Above the replies, the start of an article is enough.
  const start = (p) => (d.replies && p.title ? { ...p, text: cut(p.text, 600), ...(p.article && { article: cut(p.article, 600) }) } : p);
  const out = [`# ${d.post.title ? "Article" : "Post"} by @${me}`, `${line(d.post)}. ${d.post.url}`, parent && `A reply to https://x.com/i/status/${parent}`, ...d.thread.map((p) => body(start(p)))];
  if (!d.replies) return out;
  const list = others(d);
  const own = new Set([d.post, ...d.thread].map((p) => p.id));
  const direct = list.filter((r) => own.has(r.to));
  return [
    ...out,
    d.post.title && "This is the start of the article. For all of it, run the same command without --replies.",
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

const who = (a) => `@${a.handle}, ${n(a.followers)} followers`;
const LISTS = { following: (x) => `Who @${x} follows`, followers: (x) => `Who follows @${x}`, reposts: (x) => `Who reposted https://x.com/i/status/${x}` };
const people = (d) => [
  `# ${LISTS[d.kind](d.name)}: ${n(d.people.length)} people`,
  `${d.kind === "reposts" ? "X shows only some of them, in its own order" : "The newest first"}${limit(d)}.`,
  half(d),
  ...d.people.map((p) => `#${p.n} ${who(p)}, ${n(p.posts)} posts${p.place ? `, ${flat(p.place, 40)}` : ""}\n> ${flat(p.bio, 200) || "(no bio)"}`),
];
const lost = (d) => d.lost.length && `Not read: ${d.lost.map(nick).join(" ")}. The service did not answer, or the name is wrong.`;
const asked = (d) => [
  `# Who ${d.names.map(nick).join(" and ")} answer${d.names.length > 1 ? "" : "s"}: ${n(d.replies.length)} posts by ${n(new Set(d.replies.map((r) => r.by.handle)).size)} accounts, back to ${d.back}`,
  half(d),
  lost(d),
  `The newest first${limit(d)}. The last number of a line is the post ID. Its link is https://x.com/<handle>/status/<ID>`,
  ...d.replies.map((r) => `#${r.n} ${date(r.t)}, ${who(r.by)}, ${n(r.likes)} likes, ${d.names.length > 1 ? `answered by ${nick(r.answeredBy)}, ` : ""}${r.id}${r.by.bio ? `\nBio: > ${flat(r.by.bio, 160)}` : ""}\n> ${flat(words(r).text, 600)}`),
];
const fresh = (d) => [
  `# The last ${d.hours} hours: ${n(d.posts.length)} posts from ${n(d.names.length - d.lost.length)} accounts`,
  half(d),
  lost(d),
  'The fastest first. "Answers 12 a day" is how often the author replies to people. The last number of a line is the post ID. Its link is https://x.com/<handle>/status/<ID>',
  ...d.posts.map((p) => `#${p.n} ${n(p.pace)} views an hour, ${p.age} h old, ${n(p.views)} views, ${n(p.replies)} replies, ${p.media}, ${who(p.by)}, answers ${p.answers} a day, ${p.id}\n> ${p.title ? `Article: ${flat(p.title, 120)}. ` : ""}${flat(p.text, 280)}${p.quotes ? ` [quotes @${p.quotes.by}: ${flat(p.quotes.text ?? "", 120)}]` : ""}`),
];

/** Counts groups that a person or an agent made: { "name": [1, 4, 9] }. The reader does the counting, so the numbers are right. */
export function counted(d, groups) {
  const list = d.posts ? ranked(d.posts).filter((p) => !p.young) : d.kind ? d.replies : others(d);
  const free = new Set(list);
  const wrong = [];
  const rows = Object.entries(groups).map(([name, marks]) => {
    const g = marks.filter((m) => free.delete(list[m - 1]) || void wrong.push(m)).map((m) => list[m - 1]);
    return d.posts
      ? { name, posts: g.length, middle: median(settled(g).map((p) => p.times)), top: best(g)[0] }
      : { name, replies: g.length, people: new Set(g.map((r) => r.by.handle)).size, likes: g.reduce((a, r) => a + r.likes, 0), waiting: g.filter((r) => r.answer === null).length, top: g.toSorted((a, b) => b.likes - a.likes)[0] };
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
      ...(d.posts ? ["| Kind | Posts | Middle post | Best one |", "|---|---:|---:|---|"] : d.kind ? ["| Theme | People | Posts | Most liked |", "|---|---:|---:|---|"] : [`| Theme | Replies | Likes |${waiting(`No answer from @${d.post.by.handle}`)} Most liked |`, `|---|---:|---:|${waiting("---:").trim()}---|`]),
      ...rows.map((r) => `| ${cell(r.name)} | ${d.posts ? `${r.posts} | ${times(r.middle)} |` : d.kind ? `${r.people} | ${r.replies} |` : `${r.replies} | ${n(r.likes)} |${waiting(r.waiting)}`} ${r.top ? `[${cell(words(r.top).text, d.posts ? 70 : 140)}](${r.top.url})` : ""} |`),
    ].join("\n"),
    `${of - left.length - silent} of ${of} ${d.posts || d.kind ? "posts" : "replies by other people"} are in a group.${silent ? ` ${silent} have no words.` : ""}${left.length ? ` Not in a group: ${left.map((i) => `#${i}`).join(" ")}` : ""}`,
    wrong.length && `**Not counted**, because it is not in the list or is in two groups: ${wrong.map((i) => `#${i}`).join(" ")}.`,
  ].filter(Boolean).join("\n\n");
}

/** What a read looks like as text: a post, its replies, one account, or a list of accounts. */
export const markdown = (d, { week = false } = {}) => (Array.isArray(d) ? accounts(d, week) : d.people ? people(d) : d.kind === "answered" ? asked(d) : d.kind === "new" ? fresh(d) : d.posts ? account(d) : post(d)).filter(Boolean).join("\n\n");

// ---- command line

async function main() {
  const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { replies: { type: "boolean" }, reposts: { type: "boolean" }, answered: { type: "boolean" }, following: { type: "boolean" }, followers: { type: "boolean" }, new: { type: "string" }, saved: { type: "boolean" }, week: { type: "boolean" }, groups: { type: "string" }, json: { type: "boolean" }, help: { type: "boolean", short: "h" }, days: { type: "string", default: "30" }, max: { type: "string", default: "500" }, seconds: { type: "string", default: "100" } } });
  if (o.help || !positionals.length) { console.log(HELP); process.exitCode = o.help ? 0 : 1; return; }
  const opt = { days: Number(o.days), max: Number(o.max), seconds: Number(o.seconds), hours: Number(o.new ?? 48) };
  if (Object.values(opt).some((v) => !(v > 0))) throw new Error("--days, --max, --seconds and --new take a number above 0.");
  const asked = positionals.map(parse);
  const users = asked.map((a) => a.user);
  const { user, post: id } = asked[0];
  const one = ["replies", "reposts", "answered", "following", "followers"].filter((k) => o[k]);
  const link = ["replies", "reposts"].includes(one[0]);
  if (one.length > 1 || (one.length && o.new)) throw new Error("Ask for one list at a time.");
  if (asked.length > 1 && !users.every(Boolean)) throw new Error("Give one post link, or one or more @handles.");
  if (one.length && ((asked.length > 1 && !o.answered) || (link ? !id : !user))) throw new Error(`--${one[0]} takes ${link ? "one post link" : o.answered ? "one or more @handles" : "one @handle"}.`);
  if (o.new && !user) throw new Error("--new takes one or more @handles.");
  // Groups count the copy that their numbers came from, never a new read.
  const how = { ...opt, saved: Boolean(o.saved || o.groups) };
  let d;
  if (o.new) d = await readNew(users, how);
  else if (o.answered) d = await readAnswered(users, how);
  else if (one.length && !o.replies) d = await readPeople(one[0], user ?? id, how);
  else if (id) d = await (o.replies || o.groups ? readReplies : readPost)(id, how);
  else if (users.length === 1) d = await readUser(user, how);
  else {
    d = [];
    // The service is free and shared, so two at a time.
    const next = users.values();
    const end = Date.now() + opt.seconds * 1000;
    await Promise.all([1, 2].map(async () => {
      for (const u of next) await readUser(u, { ...how, seconds: (end - Date.now()) / 1000 }).then((x) => d.push(x), (e) => { console.error(e.message); process.exitCode = 1; });
    }));
    if (!d.length) return;
  }
  if (o.groups) {
    if (Array.isArray(d) || d.people || d.kind === "new") throw new Error("--groups counts one account, the replies to one post, or --answered.");
    const c = counted(d, JSON.parse(readFileSync(o.groups, "utf8")));
    console.log(o.json ? JSON.stringify(c) : groupTable(d, c));
    return;
  }
  console.log(o.json ? JSON.stringify(d) : markdown(d, { week: o.week }));
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e.message); process.exitCode = 1; });

// usage: node mockshot.mjs <outdir> <width> <lang> <mock: data|empty|error|slow> name=path ...
// Like shot.mjs, but answers backend calls (localhost:8080) with fake data via CDP Fetch interception.
import { spawn } from "node:child_process";
import fs from "node:fs";
const [outDir, width, lang, mock, ...pages] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",
  ["--headless=new","--disable-gpu","--hide-scrollbars","--remote-debugging-port=9334",
   `--user-data-dir=${outDir}/../chrome-prof2`,"about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target;
for (let i = 0; i < 40 && !target; i++) { await sleep(250);
  try { const l = await (await fetch("http://127.0.0.1:9334/json")).json(); target = l.find(t => t.type === "page"); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

const iso = d => d.toISOString().slice(0, 10);
function sessions(from, to) {
  const out = []; let n = 0; const now = Date.now();
  for (let d = new Date(from + "T00:00:00"); iso(d) <= to; d.setDate(d.getDate() + 1)) {
    const day = d.getDay();
    const mk = (h, dur, type, title, cap, booked, pub = true, m = 0) => {
      const s = new Date(d); s.setHours(h, m, 0, 0); const e = new Date(s.getTime() + dur * 3600e3);
      out.push({ id: "s" + (++n), title, sessionType: type, priceAdult: type === "CAMP" ? "€ 249,00" : "€ 39,00", priceChild: "€ 29,00",
        startTime: s.toISOString(), endTime: e.toISOString(), capacity: cap, bookedCount: booked, status: "ACTIVE", isPublic: pub,
        createdAt: s.toISOString(), updatedAt: s.toISOString(), assignedEmployees: [] });
    };
    mk(10, 2, "SESSION", "Morning Session", 10, (day * 3) % 4);
    mk(14, 3, "SESSION", "Afternoon Ride", 10, day % 2 ? 7 : 10);
    if (day === 3 || day === 6) mk(14, 2, "CAMP", "Kids Camp", 8, 2);       // overlap → lanes
    if (day === 5) mk(18, 2, "RENTAL", "Private Rental", 4, 4, false);
    if (day === 0) mk(17, 1, "SESSION", "Sunset Session", 6, 5, true, 30);
    if (day === 4 || day === 1) { mk(12, 1, "SESSION", "Quick Ride", 6, 1); mk(12, 1, "CAMP", "Coaching Hour", 4, 4); }
    if (day === 2) mk(9, 1, "SESSION", "Early Bird", 8, 2);
  }
  return out.filter(() => true);
}
const prices = [
  ["PRIORITY","Priority Ticket","€ 15,00","Skip the line for 2 hours","DIRECT"],
  ["GIFT_VOUCHER","Gift Voucher","€ 50,00","The perfect present for riders","DIRECT"],
  ["VIP_TICKET","VIP Ticket","€ 89,00","All day, all gear, all in","DIRECT"],
  ["THREE_HOURS","3 Hours","€ 39,00","Three hours on the cable","CALENDAR"],
  ["DAY","Day Pass","€ 59,00","Ride all day","CALENDAR"],
  ["LIFT_RENTAL","Lift Rental","€ 250,00","Your own lift","RENTAL"],
].map(([code,name,p,desc,bt],i)=>({ id:"p"+i, code, name, priceAdult:p, priceChild:p, hours:"2h", sortOrder:i, description:desc, bookingType:bt }));
function availability(from, to) {
  const out = []; const st = ["FREE","FREE","LIMITED","FULL","FREE","LIMITED","FREE"];
  for (let d = new Date(from + "T00:00:00"), i = 0; iso(d) <= to; d.setDate(d.getDate() + 1), i++) out.push({ date: iso(d), status: st[i % 7] });
  return out;
}
const cors = [{ name: "Access-Control-Allow-Origin", value: "http://localhost:5180" }, { name: "Access-Control-Allow-Headers", value: "*" },
  { name: "Access-Control-Allow-Methods", value: "GET,POST,PUT,DELETE,OPTIONS" }, { name: "Content-Type", value: "application/json" }];
ws.onmessage = async e => { const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
  if (m.method !== "Fetch.requestPaused") return;
  const { requestId, request } = m.params; const u = new URL(request.url);
  if (request.method === "OPTIONS") return send("Fetch.fulfillRequest", { requestId, responseCode: 204, responseHeaders: cors });
  let code = 200, body = [];
  const q = k => u.searchParams.get(k);
  if (/\/sessions\/range$/.test(u.pathname)) {
    if (mock === "error") code = 500, body = { message: "Internal Server Error" };
    else if (mock === "slow") { await sleep(60000); }
    else body = mock === "empty" ? [] : sessions(q("from"), q("to"));
  } else if (/\/sessions\/rentals\/availability\/range$/.test(u.pathname)) body = availability(q("from"), q("to"));
  else if (/\/prices$/.test(u.pathname)) body = mock === "error" ? (code = 500, {}) : prices;
  else if (/\/events|\/news/.test(u.pathname)) body = [];
  else code = 404, body = {};
  send("Fetch.fulfillRequest", { requestId, responseCode: code, responseHeaders: cors, body: Buffer.from(JSON.stringify(body)).toString("base64") });
};
const w = +width, mobile = w < 768;
await send("Fetch.enable", { patterns: [{ urlPattern: "http://localhost:8080/*" }] });
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile });
await send("Page.navigate", { url: "http://localhost:5180/" }); await sleep(2000);
await send("Runtime.evaluate", { expression: `localStorage.setItem('i18nextLng','${lang}')` });
for (const p of pages) { const name = p.slice(0, p.indexOf("=")), path = p.slice(p.indexOf("=") + 1);
  await send("Page.navigate", { url: "http://localhost:5180" + path }); await sleep(3500);
  const dims = await send("Runtime.evaluate", { expression: `JSON.stringify([document.documentElement.scrollWidth, document.body.scrollHeight])`, returnByValue: true });
  const [sw, sh] = JSON.parse(dims.result.result.value);
  const h = process.env.FIXEDH ? +process.env.FIXEDH : Math.min(Math.max(sh, 900), 4000);
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile }); await sleep(800);
  const r = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(`${outDir}/${name}-${w}-${lang}-${mock}.png`, Buffer.from(r.result.data, "base64"));
  console.log(name, w, lang, mock, "scrollWidth", sw, sw > w ? "OVERFLOW" : "", "height", sh);
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile });
}
ws.close(); chrome.kill(); process.exit(0);

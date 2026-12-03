// usage: node shot.mjs <outdir> <width> <lang> name=path ...
import { spawn } from "node:child_process";
const [outDir, width, lang, ...pages] = process.argv.slice(2);
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",
  ["--headless=new","--disable-gpu","--hide-scrollbars","--remote-debugging-port=9333",
   `--user-data-dir=${outDir}/../chrome-prof`,"about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target;
for (let i = 0; i < 40 && !target; i++) { await sleep(250);
  try { const l = await (await fetch("http://127.0.0.1:9333/json")).json(); target = l.find(t => t.type === "page"); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const w = +width, mobile = w < 768;
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile });
await send("Page.navigate", { url: "http://localhost:5180/" }); await sleep(2500);
await send("Runtime.evaluate", { expression: `localStorage.setItem('i18nextLng','${lang}')` });
const fs = await import("node:fs");
for (const p of pages) { const name = p.slice(0, p.indexOf("=")), path = p.slice(p.indexOf("=") + 1);
  const nav = await send("Page.navigate", { url: "http://localhost:5180" + path }); await sleep(3500);
  const href = await send("Runtime.evaluate", { expression: "location.href", returnByValue: true }); console.log("nav", JSON.stringify(nav), href.result.result.value);
  // scroll through to trigger in-view animations, then back to top
  await send("Runtime.evaluate", { expression: `(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,120))}scrollTo(0,0)})()`, awaitPromise: true });
  await sleep(800);
  const dims = await send("Runtime.evaluate", { expression: `JSON.stringify([document.documentElement.scrollWidth, document.body.scrollHeight])`, returnByValue: true });
  const [sw, sh] = JSON.parse(dims.result.result.value);
  const h = Math.min(sh, 5000);
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
  await sleep(600);
  const r = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(`${outDir}/${name}-${w}-${lang}.png`, Buffer.from(r.result.data, "base64"));
  console.log(name, w, lang, "scrollWidth", sw, sw > w ? "OVERFLOW" : "", "height", sh);
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile });
}
ws.close(); chrome.kill();

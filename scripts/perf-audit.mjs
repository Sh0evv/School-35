import { spawn } from 'node:child_process'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const args = Object.fromEntries(process.argv.slice(2).map((arg) => {
  const [key, ...value] = arg.replace(/^--/, '').split('=')
  return [key, value.join('=') || true]
}))
const url = String(args.url || 'http://127.0.0.1:4173')
const label = String(args.label || 'audit')
const requestedMode = args.mode === 'eco' ? 'eco' : args.mode === 'standard' ? 'standard' : null
const viewports = String(args.viewports || '1920x1080').split(',').map((value) => {
  const [width, height] = value.split('x').map(Number)
  return { width, height }
})
const chromePath = process.env.CHROME_PATH || 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
const port = 9333 + Math.floor(Math.random() * 300)
const profileDir = join(tmpdir(), `school35-perf-${process.pid}`)
const outputDir = resolve('performance')
await mkdir(outputDir, { recursive: true })

const chrome = spawn(chromePath, [
  '--headless=new', '--disable-gpu-vsync', '--disable-background-networking',
  '--disable-default-apps', '--disable-extensions', '--disable-features=Translate',
  '--enable-precise-memory-info', `--remote-debugging-port=${port}`,
  `--user-data-dir=${profileDir}`, 'about:blank',
], { stdio: 'ignore', windowsHide: true })

const delay = (ms) => new Promise((resolveDelay) => setTimeout(resolveDelay, ms))
async function getTarget() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json())
      const page = targets.find((target) => target.type === 'page')
      if (page) return page.webSocketDebuggerUrl
    } catch { /* Chrome is still starting */ }
    await delay(100)
  }
  throw new Error('Chrome DevTools endpoint did not start')
}

const ws = new WebSocket(await getTarget())
await new Promise((resolveOpen, rejectOpen) => {
  ws.addEventListener('open', resolveOpen, { once: true })
  ws.addEventListener('error', rejectOpen, { once: true })
})
let id = 0
const pending = new Map()
const listeners = new Map()
ws.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data)
  if (message.id) {
    const request = pending.get(message.id)
    if (!request) return
    pending.delete(message.id)
    if (message.error) request.reject(new Error(message.error.message))
    else request.resolve(message.result)
    return
  }
  for (const listener of listeners.get(message.method) || []) listener(message.params)
})
function send(method, params = {}) {
  const requestId = ++id
  ws.send(JSON.stringify({ id: requestId, method, params }))
  return new Promise((resolveRequest, reject) => pending.set(requestId, { resolve: resolveRequest, reject }))
}
function on(method, listener) {
  const methodListeners = listeners.get(method) || []
  methodListeners.push(listener)
  listeners.set(method, methodListeners)
  return () => listeners.set(method, methodListeners.filter((item) => item !== listener))
}
async function evaluate(expression, awaitPromise = true) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true })
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text)
  return result.result.value
}
async function navigateAndWait(targetUrl) {
  await new Promise(async (resolveLoad) => {
    const off = on('Page.loadEventFired', () => { off(); resolveLoad() })
    await send('Page.navigate', { url: targetUrl })
  })
  await delay(1800)
}

await send('Page.enable')
await send('Runtime.enable')
await send('Performance.enable')
await send('Log.enable')
const errors = []
on('Runtime.exceptionThrown', ({ exceptionDetails }) => errors.push(exceptionDetails.text || 'Runtime exception'))
on('Log.entryAdded', ({ entry }) => { if (entry.level === 'error') errors.push(entry.text) })

await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  window.__perfAudit = { longTasks: [], shifts: [], lcp: 0, mutations: 0 };
  try { new PerformanceObserver((list) => list.getEntries().forEach((e) => window.__perfAudit.longTasks.push({ start: e.startTime, duration: e.duration }))).observe({ type: 'longtask', buffered: true }); } catch {}
  try { new PerformanceObserver((list) => list.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__perfAudit.shifts.push(e.value) })).observe({ type: 'layout-shift', buffered: true }); } catch {}
  try { new PerformanceObserver((list) => { const entries = list.getEntries(); window.__perfAudit.lcp = entries[entries.length - 1]?.startTime || 0 }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
  addEventListener('DOMContentLoaded', () => new MutationObserver((records) => { window.__perfAudit.mutations += records.length }).observe(document.documentElement, { attributes: true, childList: true, subtree: true }), { once: true });
` })

const results = []
for (const viewport of viewports) {
  await send('Emulation.setDeviceMetricsOverride', { width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: viewport.width <= 500 })
  await navigateAndWait(url)
  if (requestedMode) {
    await evaluate(`localStorage.setItem('school35-performance-mode', ${JSON.stringify(requestedMode)})`)
    await navigateAndWait(url)
  }

  const traceEvents = []
  const offTrace = on('Tracing.dataCollected', ({ value }) => traceEvents.push(...value))
  const tracingDone = new Promise((resolveTrace) => {
    const off = on('Tracing.tracingComplete', () => { off(); resolveTrace() })
  })
  await send('Tracing.start', { categories: 'devtools.timeline,blink.user_timing,loading,disabled-by-default-devtools.timeline.frame,disabled-by-default-devtools.timeline', transferMode: 'ReportEvents' })

  const scroll = await evaluate(`new Promise((resolve) => {
    scrollTo(0, 0);
    const start = performance.now();
    const duration = 5200;
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const frames = [];
    let previous = start;
    function step(now) {
      frames.push(now - previous); previous = now;
      const progress = Math.min(1, (now - start) / duration);
      scrollTo(0, max * progress);
      if (progress < 1) requestAnimationFrame(step);
      else setTimeout(() => {
        const valid = frames.filter((frame) => frame > 0);
        const sorted = [...valid].sort((a, b) => a - b);
        resolve({
          frames: valid.length,
          duration: performance.now() - start,
          averageFps: 1000 / (valid.reduce((sum, frame) => sum + frame, 0) / valid.length),
          p95FrameMs: sorted[Math.floor(sorted.length * .95)] || 0,
          droppedFrames: valid.filter((frame) => frame > 25).length,
          scrollHeight: document.documentElement.scrollHeight,
        });
      }, 300);
    }
    requestAnimationFrame(step);
  })`)
  await send('Tracing.end')
  await tracingDone
  offTrace()

  const audit = await evaluate(`({
    ...window.__perfAudit,
    cls: window.__perfAudit.shifts.reduce((sum, value) => sum + value, 0),
    resourceBytes: performance.getEntriesByType('resource').reduce((sum, entry) => sum + (entry.transferSize || 0), 0),
    decodedImageBytes: [...document.images].reduce((sum, image) => sum + image.naturalWidth * image.naturalHeight * 4, 0),
    imageCount: document.images.length,
    imageDetails: [...document.images].map((image) => ({ source: image.currentSrc, width: image.naturalWidth, height: image.naturalHeight })),
    domNodes: document.getElementsByTagName('*').length,
  })`)
  const performanceMetrics = await send('Performance.getMetrics')
  const metrics = Object.fromEntries(performanceMetrics.metrics.map(({ name, value }) => [name, value]))
  const durationByName = {}
  let traceLongTasks = 0
  let traceLongestTask = 0
  for (const event of traceEvents) {
    if (event.ph !== 'X' || !event.dur) continue
    const durationMs = event.dur / 1000
    durationByName[event.name] = (durationByName[event.name] || 0) + durationMs
    if ((event.name === 'RunTask' || event.name === 'Task') && durationMs > 50) {
      traceLongTasks += 1
      traceLongestTask = Math.max(traceLongestTask, durationMs)
    }
  }

  const interactions = await evaluate(`(async () => {
    const outcome = {};
    const ru = [...document.querySelectorAll('.language-switcher button')].find((button) => button.textContent === 'RU');
    ru?.click(); await new Promise((resolve) => setTimeout(resolve, 100));
    outcome.language = document.documentElement.lang;
    document.querySelector('.gallery-item')?.click(); await new Promise((resolve) => setTimeout(resolve, 100));
    outcome.lightboxOpened = !!document.querySelector('.lightbox');
    dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await new Promise((resolve) => setTimeout(resolve, 450));
    outcome.lightboxClosed = !document.querySelector('.lightbox');
    document.querySelector('.presentation-button')?.click(); await new Promise((resolve) => setTimeout(resolve, 250));
    outcome.presentationMode = !!document.querySelector('.presentation-mode');
    dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' })); await new Promise((resolve) => setTimeout(resolve, 950));
    outcome.presentationAdvanced = scrollY > 0;
    outcome.performanceMode = document.documentElement.dataset.performance;
    if (document.fullscreenElement) await document.exitFullscreen();
    return outcome;
  })()`)

  results.push({
    viewport: `${viewport.width}x${viewport.height}`,
    scroll,
    webVitals: { lcpMs: audit.lcp, cls: audit.cls, longTasks: audit.longTasks.length, longestLongTaskMs: Math.max(0, ...audit.longTasks.map((task) => task.duration)) },
    mainThread: {
      scriptMs: Number(((metrics.ScriptDuration || 0) * 1000).toFixed(1)),
      layoutMs: Number((durationByName.Layout || 0).toFixed(1)),
      styleMs: Number((durationByName.UpdateLayoutTree || 0).toFixed(1)),
      paintMs: Number((durationByName.Paint || 0).toFixed(1)),
      compositeMs: Number(((durationByName.CompositeLayers || 0) + (durationByName.DrawFrame || 0)).toFixed(1)),
      rasterMs: Number((durationByName.RasterTask || 0).toFixed(1)),
      traceLongTasks,
      traceLongestTaskMs: Number(traceLongestTask.toFixed(1)),
    },
    memory: { jsHeapMb: Number(((metrics.JSHeapUsedSize || 0) / 1048576).toFixed(1)), domNodes: audit.domNodes },
    resources: { transferKb: Number((audit.resourceBytes / 1024).toFixed(1)), decodedImagesMb: Number((audit.decodedImageBytes / 1048576).toFixed(1)), images: audit.imageCount, details: audit.imageDetails },
    mutationsDuringRun: audit.mutations,
    interactions,
    consoleErrors: [...new Set(errors)],
  })
  errors.length = 0
}

const report = { label, url, date: new Date().toISOString(), results }
const outputPath = join(outputDir, `${label}.json`)
await writeFile(outputPath, JSON.stringify(report, null, 2))
process.stdout.write(`${JSON.stringify(report, null, 2)}\nSaved ${outputPath}\n`)

ws.close()
chrome.kill()
await Promise.race([new Promise((resolveExit) => chrome.once('exit', resolveExit)), delay(1500)])
for (let attempt = 0; attempt < 4; attempt += 1) {
  try {
    await rm(profileDir, { recursive: true, force: true })
    break
  } catch (error) {
    if (attempt === 3) process.stderr.write(`Temporary Chrome profile cleanup deferred: ${error.message}\n`)
    else await delay(350)
  }
}

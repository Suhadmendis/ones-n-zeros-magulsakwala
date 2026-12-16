// Production build: starts the PHP dev server (so the Vite plugin can inline
// api/content.php into the HTML), runs `vite build`, stops the server, then prerenders.
import { spawn, spawnSync } from 'node:child_process'

const PORT = 8000
const php = spawn('php', ['-S', `localhost:${PORT}`], { stdio: 'ignore' })
let phpFailed = false
php.on('error', () => { phpFailed = true })

async function waitForServer() {
  for (let i = 0; i < 30 && !phpFailed; i++) {
    try {
      await fetch(`http://localhost:${PORT}/api/health.php`, { signal: AbortSignal.timeout(1000) })
      return true
    } catch { await new Promise((r) => setTimeout(r, 200)) }
  }
  return false
}

const up = await waitForServer()
if (!up) console.warn('[build-prod] PHP server did not start — content will NOT be inlined.')

const run = (cmd, args) => spawnSync(cmd, args, { stdio: 'inherit' }).status ?? 1
const buildStatus = run('npx', ['vite', 'build'])
php.kill()
if (buildStatus !== 0) process.exit(buildStatus)
process.exit(run('node', ['scripts/prerender.mjs']))

import { spawn } from 'node:child_process'

const env = {
  ...process.env,
  NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --no-experimental-webstorage`.trim(),
}

// Site (:1337) proxies /api to the comments Worker (:1338).
const children = [
  spawn('pnpm', ['exec', 'nuxt', 'dev'], { stdio: 'inherit', env, detached: process.platform !== 'win32' }),
  spawn('pnpm', ['exec', 'nuxt', 'dev', 'comments', '--dotenv', '../.env'], {
    stdio: 'inherit',
    env,
    detached: process.platform !== 'win32',
  }),
]

const useGroup = process.platform !== 'win32'
let stopping = false

function stop(code = 0) {
  if (stopping) return
  stopping = true

  for (const child of children) {
    if (child.exitCode !== null || child.signalCode !== null) continue
    try {
      if (useGroup) process.kill(-child.pid, 'SIGTERM')
      else child.kill('SIGTERM')
    } catch {}
  }

  const forceExit = setTimeout(() => {
    for (const child of children) {
      if (child.exitCode !== null || child.signalCode !== null) continue
      try {
        if (useGroup) process.kill(-child.pid, 'SIGKILL')
        else child.kill('SIGKILL')
      } catch {}
    }
    process.exit(code)
  }, 3000)
  forceExit.unref()

  Promise.all(
    children.map((child) =>
      child.exitCode !== null || child.signalCode !== null
        ? Promise.resolve()
        : new Promise((resolve) => child.once('exit', resolve))
    )
  ).then(() => process.exit(code))
}

for (const child of children) {
  child.on('error', (error) => {
    console.error(error)
    stop(1)
  })
  child.on('exit', (code, signal) => {
    if (!stopping) stop(code ?? (signal ? 1 : 0))
  })
}

process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))

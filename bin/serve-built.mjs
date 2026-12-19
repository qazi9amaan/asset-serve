#!/usr/bin/env node
// Runs the built viewer (dist/) with plain node, so the Docker image needs no Vite.
import { serve } from 'srvx'
import { staticMiddleware } from 'srvx/static'
import app from '../dist/server/server.js'

// Same rule as `vite preview`: localhost and IPs always pass, other hostnames must be listed.
const allowed = (process.env.ASSET_SERVE_ALLOWED_HOSTS ?? '').split(',').filter(Boolean)
const hostOk = (host) => {
  const name = host.replace(/:\d+$/, '').toLowerCase()
  return name === 'localhost' || name.endsWith('.localhost') || /^[\d.]+$/.test(name) || name.startsWith('[') || allowed.includes(name)
}

serve({
  port: Number(process.env.ASSET_SERVE_PORT ?? 7777),
  hostname: process.env.ASSET_SERVE_HOST ?? '127.0.0.1',
  middleware: [
    (req, next) => (hostOk(req.headers.get('host') ?? '') ? next() : new Response('Blocked host', { status: 403 })),
    staticMiddleware({ dir: new URL('../dist/client', import.meta.url).pathname }),
  ],
  fetch: (req) => app.fetch(req),
})

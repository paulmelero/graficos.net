// shortcut: Nitro 3 exposes bindings on event.req.runtime.cloudflare, while nuxt-comments 0.5.2
// and its Better Auth D1 provider read event.context.cloudflare. Remove once the module supports Nitro 3.
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('request', (event) => {
    if (event.context.cloudflare?.env) return
    const cf = (event.req as { runtime?: { cloudflare?: { env?: unknown; context?: unknown; request?: Request } } })
      .runtime?.cloudflare
    const env = cf?.env ?? (globalThis as { __env__?: unknown }).__env__
    if (!env) return
    event.context.cloudflare = { env, context: cf?.context, request: cf?.request }
  })
})

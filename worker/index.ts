interface Env { ASSETS: { fetch: (req: Request) => Promise<Response> } }

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url)
    if (url.hostname === 'www.theonlywaytocook.com') {
      url.hostname = 'theonlywaytocook.com'
      return Response.redirect(url.toString(), 301)
    }
    const res = await env.ASSETS.fetch(req)
    const out = new Response(res.body, res)
    const h = out.headers
    if (res.status < 400 && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/photos/') || url.pathname.startsWith('/fonts/'))) h.set('Cache-Control', 'public, max-age=31536000, immutable')
    h.set('X-Content-Type-Options', 'nosniff')
    h.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    return out
  },
}

import { ArenaRoom } from './room'

export { ArenaRoom }

type Env = {
  ASSETS: Fetcher
  ARENA: DurableObjectNamespace
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/ws') {
      const stub = env.ARENA.get(env.ARENA.idFromName('global'))
      return stub.fetch(request)
    }
    return env.ASSETS.fetch(request)
  },
} satisfies ExportedHandler<Env>

import { test } from 'node:test'
import assert from 'node:assert/strict'
import factory from '../plugins/xquery/index.js'

const setup = async (signal) => {
  const plugin = await factory({
    server: { addresses: () => ['http://127.0.0.1:12345'] },
    logger: { warn () {} }
  })
  const request = { method: 'GET', headers: {}, query: {}, raw: { url: '/query' }, trifidSignal: signal }
  Object.defineProperty(request, 'signal', { get () { throw new Error('Fastify native signal must not be overwritten or substituted') } })
  const reply = {
    body: undefined,
    hijacked: false,
    header () { return this },
    code () { return this },
    send (body) { this.body = body; return this },
    hijack () { this.hijacked = true }
  }
  return { handler: await plugin.routeHandler(), request, reply }
}

test('query forwarding passes the namespaced Trifid signal to fetch', async (t) => {
  const controller = new AbortController()
  let received
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    received = options.signal
    return new Response('result', { headers: { 'content-type': 'text/plain' } })
  })
  const { handler, request, reply } = await setup(controller.signal)
  await handler(request, reply)
  let body = ''
  for await (const chunk of reply.body) body += chunk
  assert.equal(received, controller.signal)
  assert.equal(body, 'result')
})

test('an aborted forwarding request finishes without attempting another response', async (t) => {
  const controller = new AbortController()
  controller.abort()
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.equal(options.signal, controller.signal)
    throw controller.signal.reason
  })
  const { handler, request, reply } = await setup(controller.signal)
  assert.equal(await handler(request, reply), undefined)
  assert.equal(reply.hijacked, true)
  assert.equal(reply.body, undefined)
})

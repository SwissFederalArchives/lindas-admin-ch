import { test } from 'node:test'
import assert from 'node:assert/strict'
import factory from '../plugins/xquery/index.js'

const cases = [
  { path: '/query', tag: 'default', warn: false },
  { path: '/query/', tag: 'default', warn: false },
  { path: '/query/dataset', tag: 'dataset', warn: false },
  { path: '/query/dataset%0D%0AInjected', tag: 'dataset', warn: true },
  { path: '/query/%ZZ', tag: 'default', warn: true },
  { path: `/query/${'a'.repeat(257)}`, tag: 'default', warn: true }
]

for (const { path, tag, warn } of cases) {
  test(`query cache tag logging for ${path}`, async (t) => {
    t.mock.method(globalThis, 'fetch', async () => new Response('result'))
    const warnings = []
    const plugin = await factory({
      server: { addresses: () => ['http://127.0.0.1:12345'] },
      logger: { warn (...args) { warnings.push(args) } }
    })
    const handler = await plugin.routeHandler()
    const headers = {}
    const query = { query: 'SELECT * WHERE { ?s ?p ?o }' }
    const request = {
      method: 'GET',
      headers: {},
      query,
      raw: { url: `${path}?${new URLSearchParams(query)}` }
    }
    const reply = {
      header (name, value) { headers[name] = value; return this },
      code (status) { this.status = status; return this },
      send (body) { this.body = body; return this }
    }

    await handler(request, reply)
    let body = ''
    for await (const chunk of reply.body) body += chunk
    assert.equal(body, 'result')
    assert.equal(reply.status, 200)
    assert.equal(headers.xkey, tag)
    assert.equal(warnings.length, warn ? 1 : 0)
    if (warn) {
      const [fields, message] = warnings[0]
      assert.equal(message, 'Sanitized xkey header value detected')
      assert.equal(fields.requestUrl, path)
      assert.equal(fields.originalPath, path.slice('/query/'.length))
      assert.equal(fields.sanitizedValue, tag)
    }
  })
}

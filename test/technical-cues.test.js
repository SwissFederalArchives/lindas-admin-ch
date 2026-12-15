import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeEach, describe, test } from 'node:test'
import trifid from '@lindas/trifid-core'
import loadConfig from '@lindas/trifid-core/lib/config/handler.js'
import entityFactory from '@lindas/trifid-entity-renderer'
import rdf from '@lindas/env'

const root = 'http://example.test/resource'
const graph = `<${root}> <http://schema.org/name> "Example"@en ; <http://schema.org/description> "English description"@en, "Deutsche Beschreibung"@de ; <http://schema.org/identifier> "42"^^<http://www.w3.org/2001/XMLSchema#integer> ; <http://schema.org/about> <http://example.test/related> .`
const cues = body => [...body.matchAll(/class="(?:vocab|datatype)"/g)].length
const links = body => [...body.matchAll(/href="([^"]*)"/g)].map(match => match[1]).sort()
const configPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'config.yaml')
const queryResponse = (sparql, options, host = 'example.test') => {
  if (options.ask) return true
  if (options.select) {
    return sparql.includes('AS ?isCollection')
      ? [{ exists: rdf.literal('true', rdf.ns.xsd.boolean), isCollection: rdf.literal('false', rdf.ns.xsd.boolean) }]
      : []
  }
  return { contentType: 'text/turtle', response: Readable.from([sparql.includes('VALUES ?uri') ? '' : graph.replaceAll('example.test', host)]) }
}

describe('LINDAS technical-cue defaults', () => {
  beforeEach(t => {
    const environment = {
      DATASET_BASE_URL: 'https://ld.admin.ch/',
      SPARQL_ENDPOINT_URL: 'http://127.0.0.1:1/query',
      SPARQL_USERNAME: 'public',
      SPARQL_PASSWORD: 'public',
      TRIPLESTORE_BACKEND: 'graphdb'
    }
    const previous = Object.fromEntries(Object.keys(environment).map(key => [key, process.env[key]]))
    t.after(() => {
      for (const [key, value] of Object.entries(previous)) {
        if (value === undefined) delete process.env[key]
        else process.env[key] = value
      }
    })
    Object.assign(process.env, environment)
  })

  test('ordinary HTML keeps language tags while hiding technical cues; overrides preserve RDF and links', async () => {
    const config = await loadConfig({ extends: [configPath] })
    assert.equal(config.globals.technicalCues, false)
    const calls = []
    const query = async (sparql, options) => {
      calls.push(sparql)
      return queryResponse(sparql, options)
    }
    const { server } = await trifid({ server: { logLevel: 'silent' }, globals: config.globals }, {
      entity: {
        module: args => entityFactory({ ...args, query, render: async (_request, _path, context) => JSON.stringify(context) }),
        config: { ...config.plugins['entity-renderer'].config, datasetBaseUrl: '', rewrite: false, followRedirects: false, enrichWithNamedGraph: false, enableSchemaUrlRedirect: false, triplestoreBackend: null }
      }
    })
    try {
      const request = async suffix => {
        const response = await server.inject({ method: 'GET', url: '/resource' + suffix, headers: { host: 'example.test', accept: 'text/html' } })
        assert.equal(response.statusCode, 200)
        return JSON.parse(response.body)
      }
      const ordinary = await request('')
      const expert = await request('?technicalCues=true')
      const explicitOff = await request('?technicalCues=false')
      const fresh = await request('')
      assert.equal(cues(ordinary.dataset), 0)
      assert.ok(ordinary.dataset.includes('class="language"'))
      assert.ok(ordinary.dataset.includes('English description'))
      assert.ok(ordinary.dataset.includes('Deutsche Beschreibung'))
      const german = await request('?lang=de')
      assert.ok(german.dataset.includes('Deutsche Beschreibung'))
      assert.ok(!german.dataset.includes('English description'))
      assert.ok(german.dataset.includes('class="language"'))
      assert.equal(cues(german.dataset), 0)
      assert.equal(german.jsonld, ordinary.jsonld)
      assert.ok(cues(expert.dataset) >= 2)
      assert.equal(cues(explicitOff.dataset), 0)
      assert.equal(cues(fresh.dataset), 0)
      assert.deepEqual(links(ordinary.dataset), links(expert.dataset))
      assert.equal(ordinary.entityLabel, expert.entityLabel)
      assert.equal(ordinary.jsonld, expert.jsonld)
      let rdf
      for (const suffix of ['', '&technicalCues=true', '&technicalCues=false']) {
        const response = await server.inject({ method: 'GET', url: '/resource?format=nt' + suffix, headers: { host: 'example.test' } })
        assert.equal(response.statusCode, 200)
        rdf ??= response.body
        assert.equal(response.body, rdf)
      }
      assert.ok(calls.every(sparql => !sparql.includes('http://127.0.0.1:1/query')))
    } finally { await server.close() }
  })

  test('replacement namespace renderers inherit the readable default and retain explicit overrides', async () => {
    const hosts = ['example.test', 'second.example.test', 'expert.example.test']
    const baseConfig = { datasetBaseUrl: '', rewrite: false, followRedirects: false, enrichWithNamedGraph: false, enableSchemaUrlRedirect: false, triplestoreBackend: false }
    const overlays = Object.fromEntries(hosts.map((host, index) => [index === 0 ? 'entity-renderer' : `entity-renderer-namespace-${index}`, {
      module: '@lindas/trifid-entity-renderer',
      hosts: [host],
      config: { ...baseConfig, ...(index === 2 ? { technicalCues: true } : {}) }
    }]))
    const config = await loadConfig({ extends: [configPath], plugins: overlays })
    const inherited = []
    const plugins = Object.fromEntries(Object.keys(overlays).map((id, index) => [id, {
      ...config.plugins[id],
      module: args => {
        inherited.push(args.config.technicalCues)
        return entityFactory({
          ...args,
          query: async (sparql, options) => queryResponse(sparql, options, hosts[index]),
          render: async (_request, _path, context) => JSON.stringify(context)
        })
      }
    }]))
    const { server } = await trifid({ server: { logLevel: 'silent' }, globals: config.globals }, plugins)
    try {
      assert.deepEqual(inherited, [false, false, true])
      for (const [index, host] of hosts.entries()) {
        const request = async suffix => {
          const response = await server.inject({ method: 'GET', url: '/resource' + suffix, headers: { host, accept: 'text/html' } })
          assert.equal(response.statusCode, 200)
          return JSON.parse(response.body).dataset
        }
        const ordinary = await request('')
        assert.equal(cues(ordinary) > 0, index === 2)
        assert.ok(cues(await request('?technicalCues=true')) > 0)
        assert.equal(cues(await request('?technicalCues=false')), 0)
      }
    } finally { await server.close() }
  })
})

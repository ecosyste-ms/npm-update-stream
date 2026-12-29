const { test } = require('node:test')
const assert = require('node:assert/strict')
const { pingPackage } = require('../package-ping')

test('a scoped package ping sends the stream token separately from the gateway key', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => ({ status: 200 }))
  await pingPackage('@scope/pkg', { ECOSYSTEMS_API_KEY: 'gateway', NPM_UPDATE_STREAM_TOKEN: 'notification' })
  const [url, options] = request.mock.calls[0].arguments
  assert.match(url, /^https:\/\/packages\.ecosyste\.ms\/api\/v1\/registries\/npmjs\.org\/packages\/%40scope%2Fpkg\/ping\?cb=\d+$/)
  assert.equal(options.headers['X-API-Key'], 'gateway')
  assert.equal(options.headers['X-Npm-Update-Token'], 'notification')
  assert.equal(options.redirect, 'error')
})

test('an unconfigured stream sends an ordinary ping', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => ({ status: 200 }))
  await pingPackage('node-forge', {})
  assert.deepEqual(request.mock.calls[0].arguments[1].headers, { 'User-Agent': 'npm.ecosyste.ms' })
})

test('the worker sends a ping for a change and skips deletions', async t => {
  const requests = []
  let page = 0
  t.mock.method(globalThis, 'fetch', async url => {
    if (url === 'https://replicate.npmjs.com/') return { json: async () => ({ update_seq: 1 }) }
    if (url.startsWith('https://replicate.npmjs.com/_changes?')) {
      if (page++) return new Promise(() => {})
      return { json: async () => ({ last_seq: 2, results: [{ id: 'node-forge' }, { id: 'gone', deleted: true }] }) }
    }
    requests.push(new URL(url).pathname)
    return { status: 200 }
  })
  require('../ping')
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(requests, ['/api/v1/registries/npmjs.org/packages/node-forge/ping'])
})

function pingPackage(name, env = process.env) {
  const headers = { 'User-Agent': 'npm.ecosyste.ms' }
  if (env.ECOSYSTEMS_API_KEY) headers['X-API-Key'] = env.ECOSYSTEMS_API_KEY
  if (env.NPM_UPDATE_STREAM_TOKEN) headers['X-Npm-Update-Token'] = env.NPM_UPDATE_STREAM_TOKEN

  const cacheBuster = Math.floor(Math.random() * 1000000)
  const url = 'https://packages.ecosyste.ms/api/v1/registries/npmjs.org/packages/' +
    encodeURIComponent(name) + '/ping?cb=' + cacheBuster
  return fetch(url, { headers, redirect: 'error' })
}

module.exports = { pingPackage }

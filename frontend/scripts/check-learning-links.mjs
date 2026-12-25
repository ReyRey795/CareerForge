import { learningResources } from '../src/data/learningResources.ts'

const allowedHosts = new Set([
  'react.dev', 'www.typescriptlang.org', 'developer.mozilla.org',
  'tailwindcss.com', 'nextjs.org', 'nodejs.org', 'expressjs.com',
  'docs.python.org', 'dev.java', 'learn.microsoft.com',
  'fastapi.tiangolo.com', 'graphql.org', 'git-scm.com',
  'learn.github.com', 'jestjs.io', 'vitest.dev',
  'docs.aws.amazon.com', 'docs.docker.com', 'kubernetes.io',
  'ubuntu.com', 'www.mongodb.com', 'www.postgresql.org',
  'sqlbolt.com', 'docs.github.com', 'agilemanifesto.org', 'scrumguides.org',
])

function isTrustedUrl(url) {
  return url.protocol === 'https:' && !url.username && !url.password &&
    !url.port && allowedHosts.has(url.hostname)
}

async function checkLink(address) {
  let url = new URL(address)

  for (let hop = 0; hop < 5; hop++) {
    if (!isTrustedUrl(url)) return 'Review: unapproved destination'

    const response = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
      headers: {
        Accept: 'text/html',
        'User-Agent': 'SkillTrestle-Link-Monitor/1.0',
      },
    })

    if (response.status >= 300 && response.status < 400) {
      await response.body?.cancel()
      const location = response.headers.get('location')
      if (!location) return 'Review: redirect without destination'

      const next = new URL(location, url)
      if (next.hostname !== url.hostname) return 'Review: redirected to another domain'
      url = next
      continue
    }

    if (!response.ok) {
      await response.body?.cancel()
      return `Review: HTTP ${response.status}`
    }

    const type = response.headers.get('content-type') ?? ''
    if (!type.includes('text/html') || !response.body) {
      await response.body?.cancel()
      return 'Review: unexpected page content'
    }

    // Read a bounded HTML preview as text; never execute page scripts.
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let preview = ''
    let bytes = 0

    try {
      while (bytes < 262144) {
        const { done, value } = await reader.read()
        if (done) break
        const remaining = 262144 - bytes
        const chunk = value.subarray(0, remaining)
        bytes += chunk.byteLength
        preview += decoder.decode(chunk, { stream: true })
        if (/<\/title>/i.test(preview)) break
      }
    } finally {
      await reader.cancel()
    }

    const title = preview.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ''
    if (!title.trim()) return 'Review: missing page title'
    if (/domain.*for sale|buy this domain|parked domain|page not found/i.test(title)) {
      return 'Review: possible parked or missing page'
    }

    return 'OK'
  }

  return 'Review: too many redirects'
}

let flagged = 0

for (const [skill, resource] of Object.entries(learningResources)) {
  let result
  try {
    result = await checkLink(resource.url)
  } catch {
    result = 'Review: network, DNS, certificate, or timeout error'
  }

  console.log(`${skill}: ${result} | ${resource.url}`)
  if (result !== 'OK') flagged++
}

console.log(`\n${flagged} resource(s) require review.`)
if (flagged > 0) process.exitCode = 1
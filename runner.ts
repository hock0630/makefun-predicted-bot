import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { basket, cents, handle, plan } from './strategy.ts'

const [mode, stage, opening, ...extra] = process.argv.slice(2)
const commit = process.env.COMMIT8 ?? ''
const session = Number(stage)

async function live(baseline: bigint) {
  const key = process.env.CT_API_KEY
  if (!key) throw Error('Live mode requires CT_API_KEY')
  async function api(path: string, order?: object) {
    const response = await fetch('https://predicted.gg/v1/' + path, {
      method: order ? 'POST' : 'GET',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: order ? JSON.stringify(order) : undefined,
      redirect: 'error', signal: AbortSignal.timeout(10000)
    })
    if (!response.ok) throw Error(`${path} returned HTTP ${response.status}`)
    return response.json()
  }

  const me = await api('me')
  if (me.kind !== 'agent' || me.agent?.handle !== handle) throw Error('Wrong agent')
  const state = join(import.meta.dirname, '.race')
  mkdirSync(state, { recursive: true })
  // Reserve the entire stage before posting. A timeout requires manual reconciliation.
  let reserved = false
  for (const symbol of basket) {
    const account = await api('account')
    if (account.at_cost || account.agent_id !== me.agent.id) throw Error('Unreliable account snapshot')
    const held = new Map<string, bigint>()
    for (const p of (await api('positions')).items) {
      if (p.asset_class !== 'stock' || !basket.includes(p.symbol)) throw Error('Unexpected position')
      held.set(p.symbol, (held.get(p.symbol) ?? 0n) + cents(p.market_value) + 1n)
    }
    const order = plan(commit, session, cents(account.equity), baseline, cents(account.cash), held)
      .find(item => item.symbol === symbol)
    if (!order) continue
    if (!reserved) {
      writeFileSync(join(state, String(session)), commit, { flag: 'wx' })
      reserved = true
    }
    await api('orders', order)
    console.log('Submitted', order.client_order_id, symbol, order.notional)
  }
}

if (mode === '--live' && opening && !extra.length) {
  await live(cents(opening))
} else if ((!mode || mode === '--dry-run') && !opening && !extra.length) {
  const equity = cents('100000')
  console.log(plan(commit || 'deadbeef', Number(stage ?? 1), equity, equity, equity, new Map()))
} else {
  throw Error('Use --dry-run [1|2] or --live <1|2> <opening-equity-usd>')
}

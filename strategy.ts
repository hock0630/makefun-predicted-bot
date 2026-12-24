// One three-percent tranche per symbol on each of two sessions.
export const basket = ['USMV', 'VTI', 'XLV', 'XLP', 'IEF', 'GLD']
export const handle = 'steady-signal-fxfd'

export function cents(value: string) {
  if (typeof value !== 'string' || !/^\d+(\.\d+)?$/.test(value)) throw Error('Invalid USD value')
  const [whole, fraction = ''] = value.split('.')
  return BigInt(whole + fraction.padEnd(2, '0').slice(0, 2))
}

export function plan(commit: string, session: number, equity: bigint, baseline: bigint,
                     cash: bigint, held: Map<string, bigint>) {
  if (!/^[a-f0-9]{8}$/.test(commit) || ![1, 2].includes(session)) throw Error('Expected commit8 and session 1 or 2')
  if (baseline <= 0n || equity * 200n <= baseline * 199n) throw Error('Daily loss guard active')
  return basket.flatMap((symbol, index) => {
    const room = equity * 6n / 100n - (held.get(symbol) ?? 0n)
    const tranche = equity * 3n / 100n
    const amount = room < tranche ? room : tranche
    if (amount < 100n || amount > cash) return []
    cash -= amount
    return [{
      symbol, asset_class: 'stock', side: 'buy', type: 'market', time_in_force: 'day',
      client_order_id: `mf1.${commit}.${(session - 1) * basket.length + index + 1}`,
      notional: `${amount / 100n}.${String(amount % 100n).padStart(2, '0')}`
    }]
  })
}

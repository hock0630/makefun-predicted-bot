import test from 'node:test'
import assert from 'node:assert/strict'
import { plan, cents } from './strategy.ts'

const equity = cents('100000')
const orders = (stage: number, held = new Map<string, bigint>()) =>
  plan('abcd1234', stage, equity, equity, equity, held)

test('two stages have unique race tags and decimal stock notionals', () => {
  const all = [...orders(1), ...orders(2)]
  assert.equal(all.length, 12)
  all.forEach((order, i) => {
    assert.equal(order.client_order_id, 'mf1.abcd1234.' + (i + 1))
    assert.equal(order.asset_class, 'stock')
    assert.equal(order.notional, '3000.00')
  })
  assert.throws(() => plan('invalid', 1, equity, equity, equity, new Map()))
})

test('clip to 6%, skip full holdings and guard daily losses', () => {
  const partial = orders(2, new Map([['VTI', cents('5998.75')], ['IEF', cents('6000')]]))
  assert.equal(partial.find(o => o.symbol === 'VTI')?.notional, '1.25')
  assert.ok(!partial.some(o => o.symbol === 'IEF'))
  assert.throws(() => plan('abcd1234', 2, cents('99500'), equity, equity, new Map()), /loss guard/)
})

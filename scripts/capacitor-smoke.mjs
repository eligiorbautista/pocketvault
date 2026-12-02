// Capacitor adapter smoke test: bundles the renderer's Capacitor adapter with
// its sqlite module replaced by a better-sqlite3 shim, then exercises the full
// public surface (auth, CRUD, debts math, budgets, savings, reports, account
// wipe) against a real SQLite engine. Verifies the Android data layer logic
// without needing a device/emulator.
import { build } from 'esbuild'
import { writeFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

const require = createRequire(import.meta.url)
const ROOT = path.resolve(import.meta.dirname, '..')

const fsStub = `
const store = new Map()
globalThis.__fsStore = store
export const Directory = { Data: 'DATA', Documents: 'DOCUMENTS', Cache: 'CACHE', External: 'EXTERNAL' }
export const Filesystem = {
  writeFile: async ({ path, data }) => { store.set(path, data); return { uri: 'file:///mock/' + path } },
  readFile: async ({ path }) => ({ data: store.get(path) ?? 'QUJD' }),
  deleteFile: async ({ path }) => { store.delete(path) },
  mkdir: async () => {},
}
`

const shareStub = `
export const Share = { share: async () => ({ activityType: 'mock' }) }
`

const sqliteShim = `
import Database from 'better-sqlite3'
import { MIGRATIONS } from './src/shared/schema.js'

const db = new Database(':memory:')
db.pragma('foreign_keys = ON')
for (const migration of MIGRATIONS) db.exec(migration)

// Mirrors the real plugin: run() defaults to opening its own transaction, and
// opening one while already active must fail (the real one throws "Already in
// transaction"). This makes nested-transaction bugs visible in the smoke test.
let txDepth = 0
function begin() {
  if (txDepth > 0) throw new Error('Already in transaction')
  db.exec('BEGIN'); txDepth += 1
}
function commit() { db.exec('COMMIT'); txDepth -= 1 }
function rollback() { db.exec('ROLLBACK'); txDepth -= 1 }

export async function query(sql, params = []) {
  return db.prepare(sql).all(...params)
}
export async function getOne(sql, params = []) {
  return db.prepare(sql).get(...params) ?? null
}
export async function run(sql, params = [], transactional) {
  const useTransaction = transactional ?? txDepth === 0
  if (useTransaction) {
    begin()
    try {
      const info = db.prepare(sql).run(...params)
      commit()
      return { changes: info.changes, lastId: info.lastInsertRowid }
    } catch (error) {
      if (txDepth > 0) rollback()
      throw error
    }
  }
  const info = db.prepare(sql).run(...params)
  return { changes: info.changes, lastId: info.lastInsertRowid }
}
export async function executeSet(statements, transactional) {
  const useTransaction = transactional ?? txDepth === 0
  const exec = () => {
    for (const entry of statements) db.prepare(entry.statement).run(...(entry.values ?? []))
  }
  if (!useTransaction) return exec()
  begin()
  try { exec(); commit() } catch (error) { if (txDepth > 0) rollback(); throw error }
}
export async function transaction(fn) {
  begin()
  try {
    const result = await fn()
    commit()
    return result
  } catch (error) {
    if (txDepth > 0) rollback()
    throw error
  }
}
export async function paginate({ select, from, where = [], params = [], orderBy = 'id DESC', page = 1, pageSize = 50 }) {
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : ''
  const total = db.prepare('SELECT COUNT(*) AS c FROM ' + from + ' ' + whereSql).get(...params).c
  const offset = (page - 1) * pageSize
  const rows = db.prepare(select + ' FROM ' + from + ' ' + whereSql + ' ORDER BY ' + orderBy + ' LIMIT ? OFFSET ?').all(...params, pageSize, offset)
  return { rows, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) }
}
`

writeFileSync(path.join(ROOT, '.pv-fs-stub.js'), fsStub)
writeFileSync(path.join(ROOT, '.pv-share-stub.js'), shareStub)
writeFileSync(path.join(ROOT, '.pv-sqlite-shim.js'), sqliteShim)

const OUT = path.join(ROOT, '.pv-cap-api.cjs')
await build({
  entryPoints: [path.join(ROOT, 'src/renderer/src/lib/capacitor/api.js')],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node20',
  outfile: OUT,
  external: ['better-sqlite3'],
  alias: {
    '@capacitor/filesystem': path.join(ROOT, '.pv-fs-stub.js'),
    '@capacitor/share': path.join(ROOT, '.pv-share-stub.js')
  },
  plugins: [
    {
      name: 'resolve-shared',
      setup(b) {
        b.onResolve({ filter: /^@shared\// }, (args) => ({
          path: path.join(ROOT, 'src/shared', args.path.slice('@shared/'.length))
        }))
        b.onResolve({ filter: /\.\/sqlite(\.js)?$/ }, () => ({ path: path.join(ROOT, '.pv-sqlite-shim.js') }))
      }
    }
  ]
})

const { createCapacitorApi } = require(OUT)

// Minimal DOM + FileReader stubs so the adapter's hidden <input type="file">
// picker and file reads can run head-lessly. The picker returns
// globalThis.__pickFile when set (used by the backup round-trip test).
globalThis.document = {
  createElement() {
    const input = { style: {}, files: globalThis.__pickFile ? [globalThis.__pickFile] : null, remove() {} }
    input.click = () => input.onchange?.(input)
    return input
  },
  body: { appendChild() {} }
}
globalThis.FileReader = class {
  readAsArrayBuffer(file) {
    Promise.resolve()
      .then(() => file.arrayBuffer())
      .then((buffer) => {
        this.result = buffer
        this.onload?.()
      })
      .catch((error) => this.onerror?.(error))
  }
}

let passed = 0
const failures = []
async function check(name, fn) {
  try {
    const result = await fn()
    if (result === false) throw new Error('returned false')
    passed += 1
  } catch (error) {
    failures.push(`${name}: ${error.message}`)
  }
}
async function expectThrow(name, fn, expected) {
  try {
    await fn()
    failures.push(`${name}: expected an error but none was thrown`)
  } catch (error) {
    if (expected && !String(error.message).includes(expected)) {
      failures.push(`${name}: wrong error "${error.message}" (expected to include "${expected}")`)
    } else {
      passed += 1
    }
  }
}
const near = (a, b) => Math.abs(a - b) < 0.001

const api = createCapacitorApi()

await check('register creates a session', async () => {
  const res = await api.auth.register('alice', 'secret123')
  return res.user.username === 'alice'
})
const wallets = await api.wallets.list()
  const walletId = wallets[0].id
  await expectThrow('duplicate username rejected', () => api.auth.register('alice', 'secret123'), 'already taken')
await expectThrow('bad username rejected', () => api.auth.register('ab', 'secret123'), 'username must be')
await expectThrow('weak password rejected', () => api.auth.register('bob', 'x'), 'at least 6 characters')
await expectThrow('login with wrong password throws', () => api.auth.login('alice', 'nope'), 'Invalid username or password')
await check('login works', async () => (await api.auth.login('alice', 'secret123')).user.id === 1)
await check('current returns session', async () => (await api.auth.current()).user.username === 'alice')

await check('settings default', async () => {
  const s = await api.settings.get()
  return (
    s.currency === 'PHP' &&
    s.requirePasswordOnStart === false &&
    s.remindersEnabled === false &&
    s.reminderLeadDays === 3
  )
})
await check('settings update', async () => {
  const s = await api.settings.update({ currency: 'USD', requirePasswordOnStart: true })
  return s.currency === 'USD' && s.requirePasswordOnStart === true
})
await check('settings reminders persist + validate', async () => {
  const s = await api.settings.update({ remindersEnabled: true, reminderLeadDays: 5 })
  return s.remindersEnabled === true && s.reminderLeadDays === 5
})
await check('settings allow zero lead days', async () => {
  const s = await api.settings.update({ reminderLeadDays: 0 })
  return s.reminderLeadDays === 0
})
await expectThrow(
  'settings out-of-range lead days rejected',
  () => api.settings.update({ reminderLeadDays: 99 }),
  'reminderLeadDays'
)
await expectThrow(
  'settings invalid currency rejected',
  () => api.settings.update({ currency: 'NOPE' }),
  'Unsupported currency'
)
await expectThrow(
  'restore blocked when password required on start',
  () => api.auth.restore(1),
  'Password required'
)
await check('restore works after disabling the requirement', async () => {
  await api.auth.login('alice', 'secret123')
  await api.settings.update({ requirePasswordOnStart: false })
  const restored = await api.auth.restore(1)
  return restored.user.id === 1
})

let incomeId
await check('income create', async () => {
  const row = await api.income.create({ wallet_id: walletId, amount: 1000.555, date: '2026-09-05', source: 'Salary', notes: 'pay', receipt_path: null })
  incomeId = row.id
  return row.amount === 1000.56 && row.source === 'Salary'
})
await check('income list paginates', async () => {
  const res = await api.income.list({ page: 1 })
  return res.total === 1 && res.rows.length === 1 && res.totalPages === 1
})
await check('income update', async () => {
  const row = await api.income.update(incomeId, { wallet_id: walletId, amount: 2000, date: '2026-09-06', source: 'Salary', notes: null, receipt_path: null })
  return row.amount === 2000
})
await check('income can be marked cleared', async () => {
  const row = await api.income.setCleared(incomeId, true)
  const unset = await api.income.setCleared(incomeId, false)
  return row.is_cleared === 1 && unset.is_cleared === 0
})
await check('income all', async () => (await api.income.all({ from: '2026-01-01', to: '2026-12-31' })).length === 1)

await check('expense create + custom category', async () => {
  const row = await api.expenses.create({ wallet_id: walletId, category: 'Pet care', amount: 300, date: '2026-09-07', notes: 'vet' })
  return row.category === 'Pet care'
})
await expectThrow('expense bad category rejected', () => api.expenses.create({ wallet_id: walletId, category: '@@', amount: 1, date: '2026-09-07' }), 'category is not recognized')
await expectThrow('expense bad date rejected', () => api.expenses.create({ wallet_id: walletId, category: 'food', amount: 1, date: '09/07/2026' }), 'YYYY-MM-DD')
await expectThrow('expense zero amount rejected', () => api.expenses.create({ wallet_id: walletId, category: 'food', amount: 0, date: '2026-09-07' }), 'greater than zero')

let debtId
await check('debt create (monthly)', async () => {
  const row = await api.debts.create({ wallet_id: walletId, creditor: 'Home Credit', total_amount: 30000, due_date: '2026-12-15', payment_type: 'monthly', monthly_amount: 2500, first_payment_date: '2026-09-15', notes: null })
  debtId = row.id
  return row.remaining_amount === 30000 && row.effective_status === 'unpaid'
})
await check('add payment recomputes balance', async () => {
  const row = await api.debts.addPayment(debtId, { wallet_id: walletId, amount: 2500, date: '2026-09-15', notes: null, installment_due: '2026-09-15' })
  return row.paid_amount === 2500 && row.remaining_amount === 27500 && row.effective_status === 'partial'
})
await check('add second payment', async () => {
  const row = await api.debts.addPayment(debtId, { wallet_id: walletId, amount: 2500, date: '2026-09-16', notes: 'extra', installment_due: '2026-10-15' })
  return row.paid_amount === 5000 && row.remaining_amount === 25000 && row.effective_status === 'partial'
})
await check('remove payment recomputes balance', async () => {
  const payments = await api.debts.payments(debtId)
  const row = await api.debts.removePayment(payments[1].id)
  return row.paid_amount === 2500 && row.remaining_amount === 27500
})
await check('debt list decorates status', async () => {
  const res = await api.debts.list({ status: 'partial' })
  return res.total === 1 && res.rows[0].effective_status === 'partial'
})
await check('monthly debt stores derived payment_day', async () => {
  const row = await api.debts.get(debtId)
  return row.first_payment_date === '2026-09-15' && row.payment_day === 15
})
await expectThrow(
  'monthly debt without first payment date rejected',
  () => api.debts.create({ wallet_id: walletId, creditor: 'X', total_amount: 1000, payment_type: 'monthly', monthly_amount: 100 }),
  'first payment date'
)
await expectThrow(
  'fixed-date debt without due date rejected',
  () => api.debts.create({ wallet_id: walletId, creditor: 'X', total_amount: 1000, payment_type: 'fixed-date' }),
  'due date'
)
await expectThrow(
  'debt with bad receipt reference rejected',
  () => api.debts.create({ wallet_id: walletId, creditor: 'X', total_amount: 1000, payment_type: 'no-schedule', receipt_path: '../evil.png' }),
  'Invalid receipt'
)

await check('record-only debt and payment edit preserve wallet math', async () => {
  const balanceOf = async () =>
    (await api.wallets.summary()).wallets.find((wallet) => wallet.id === walletId)?.balance ?? 0
  const before = await balanceOf()
  const debt = await api.debts.create({ wallet_id: null, creditor: 'Record only', total_amount: 1000, payment_type: 'no-schedule', notes: null })
  const afterCreate = await balanceOf()
  await api.debts.addPayment(debt.id, { wallet_id: walletId, amount: 100, date: '2026-09-10', notes: null })
  const [payment] = await api.debts.payments(debt.id)
  const edited = await api.debts.updatePayment(payment.id, {
    wallet_id: walletId,
    amount: 250,
    date: '2026-09-11',
    notes: 'edited',
    installment_due: null,
    receipt_path: null
  })
  const afterEdit = await balanceOf()
  await api.debts.remove(debt.id)
  const afterArchive = await balanceOf()
  return (
    debt.wallet_id === null &&
    near(afterCreate, before) &&
    edited.paid_amount === 250 &&
    edited.remaining_amount === 750 &&
    near(afterEdit, before - 250) &&
    near(afterArchive, before)
  )
})

await check('budget upsert + monthly spend', async () => {
  await api.budgets.upsert({ category: 'food', monthly_limit: 1000 })
  await api.expenses.create({ wallet_id: walletId, category: 'food', amount: 1200, date: '2026-09-08', notes: null })
  const list = await api.budgets.list('2026-09')
  return list.length === 1 && list[0].spent === 1200 && list[0].over === true
})
await expectThrow('budget upsert rejects bad limit', () => api.budgets.upsert({ category: 'food', monthly_limit: 0 }), 'greater than zero')

let goalId
await check('savings goal + contribution sync', async () => {
  const goal = await api.savings.create({ goal_name: 'Emergency fund', target_amount: 50000, deadline: null })
  goalId = goal.id
  const after = await api.savings.addContribution(goalId, { amount: 12000, income_id: incomeId, date: '2026-09-09', notes: null })
  return after.current_amount === 12000 && after.percent === 24
})
await check('remove contribution syncs down', async () => {
  const contribs = await api.savings.contributions(goalId)
  const after = await api.savings.removeContribution(contribs[0].id)
  return after.current_amount === 0
})
await check('savings list decorates', async () => (await api.savings.list())[0].complete === false)

let recurringId
await check('recurring bill posts one expense and advances', async () => {
  const rule = await api.recurring.create({
    name: 'Rent',
    kind: 'bill',
    wallet_id: walletId,
    category: 'housing',
    amount: 100,
    frequency: 'monthly',
    next_due: '2026-09-30',
    reminder_days: 3
  })
  recurringId = rule.id
  const after = await api.recurring.post(rule.id)
  const rows = await api.expenses.list({ page: 1 })
  const posted = rows.rows.find((row) => row.notes === 'Recurring: Rent' && row.amount === 100)
  if (posted) await api.expenses.remove(posted.id)
  return after.next_due === '2026-10-30' && Boolean(posted)
})
await check('recurring bill skips to the next period', async () => {
  const after = await api.recurring.skip(recurringId)
  return after.next_due === '2026-11-30'
})
await check('recurring bill archives and restores', async () => {
  await api.recurring.remove(recurringId)
  const archived = await api.recurring.archived()
  return archived.some((row) => row.id === recurringId) && (await api.recurring.restore(recurringId)) === true
})

await check('dashboard month / range / all', async () => {
  const month = await api.reports.dashboard({ mode: 'month', month: '2026-09' })
  const range = await api.reports.dashboard({ mode: 'range', from: '2026-09-01', to: '2026-09-30' })
  const all = await api.reports.dashboard({ mode: 'all' })
  return near(month.totalIncome, 2000) && near(range.totalExpenses, 1500) && all.budgetMonth === new Date().toISOString().slice(0, 7)
})
await check('dashboard rejects inverted range', async () => {
  try {
    await api.reports.dashboard({ mode: 'range', from: '2026-09-30', to: '2026-09-01' })
    return false
  } catch {
    return true
  }
})
await check('monthlyTotals year = 12 buckets', async () => (await api.reports.monthlyTotals('2026')).length === 12)
await check('monthlyTotals range = data-bounded buckets', async () => (await api.reports.monthlyTotals({ from: '2026-01-01', to: '2026-12-31' })).length === 1)
await check('categoryBreakdown + incomeBySource + debtSummary', async () => {
  const cats = await api.reports.categoryBreakdown({ from: '2026-01-01', to: '2026-12-31' })
  const sources = await api.reports.incomeBySource({ from: '2026-01-01', to: '2026-12-31' })
  const debts = await api.reports.debtSummary()
  return cats.length === 2 && sources.length === 1 && debts.outstanding === 27500
})

await check('receipt read returns dataUrl', async () => (await api.files.readReceipt('abc.png')).dataUrl.startsWith('data:image/png;base64,'))
await check('saveExport writes via filesystem', async () => (await api.files.saveExport({ defaultName: 'report.csv', data: new Uint8Array([1, 2, 3]) })).saved === true)
await check('backup export builds a zip and shares', async () => {
  const result = await api.backup.export('smoke-passphrase')
  return result.saved === true && result.counts && result.counts.income >= 1
})
await check('backup import can be cancelled', async () => {
  globalThis.__pickFile = null
  return (await api.backup.import('smoke-passphrase')).imported === false
})
await check('backup export/import round-trips', async () => {
  const exported = await api.backup.export('smoke-passphrase')
  const zipPath = [...globalThis.__fsStore.keys()].reverse().find((p) => p.endsWith('.pvbak'))
  const encrypted = globalThis.__fsStore.get(zipPath)
  const bytes = Buffer.from(encrypted, 'base64')
  globalThis.__pickFile = {
    name: 'backup.pvbak',
    arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
  }
  const imported = await api.backup.import('smoke-passphrase')
  globalThis.__pickFile = null
  return (
    imported.imported === true &&
    imported.username === 'alice' &&
    imported.counts.income === exported.counts.income &&
    imported.counts.debts === exported.counts.debts
  )
})
await expectThrow('openReceipt reports unsupported', () => api.files.openReceipt('abc.png'), 'not supported on mobile')

// ---------- wallets ----------
await check('wallet list starts with Cash', () => wallets[0]?.name === 'Cash' && wallets[0]?.type === 'cash')
const walletRowsNow = await api.wallets.list()
const freshCashId = walletRowsNow[0].id
const bdoWallet = await api.wallets.create({
  name: 'BDO Android',
  type: 'bank',
  style: 'bdo',
  opening_balance: 0,
  last4: '4218',
  interest_enabled: true,
  interest_rate: 4,
  interest_crediting: 'monthly',
  interest_withholding: true
})
await check(
  'wallet interest settings are persisted',
  () =>
    bdoWallet.interest_enabled === 1 &&
    bdoWallet.interest_rate === 4 &&
    bdoWallet.interest_crediting === 'monthly'
)
const creditWallet = await api.wallets.create({
  name: 'Visa Android',
  type: 'credit',
  style: 'generic',
  opening_balance: 1000,
  credit_limit: 5000,
  statement_day: 5,
  due_day: 20,
  minimum_payment: 500,
  apr: 24.9
})
const creditSummary = await api.wallets.summary()
const creditRow = creditSummary.wallets.find((wallet) => wallet.id === creditWallet.id)
await check(
  'credit card balance is negative and summarized as owed',
  () => creditRow?.balance === -1000 && creditSummary.creditOwed >= 1000
)
const trackOnly = await api.wallets.create({
  name: 'Old account',
  type: 'bank',
  style: 'bdo',
  opening_balance: 500,
  track_only: true
})
await check('track-only balance is excluded', async () => {
  const summary = await api.wallets.summary()
  return summary.wallets.find((wallet) => wallet.id === trackOnly.id)?.balance === 0
})
await expectThrow(
  'track-only wallets cannot transfer',
  () =>
    api.wallets.transfer({
      from_wallet_id: trackOnly.id,
      to_wallet_id: freshCashId,
      amount: 5,
      date: '2026-09-21'
    }),
  'track-only'
)
const transferRow = await api.wallets.transfer({
  from_wallet_id: freshCashId,
  to_wallet_id: bdoWallet.id,
  amount: 10,
  date: '2026-09-20',
  notes: 'move'
})
await check('wallet transfer is recorded', () => transferRow?.amount === 10)
const walletSummary = await api.wallets.summary()
const bdoAfterTransfer = walletSummary.wallets.find((wallet) => wallet.id === bdoWallet.id)
await check(
  'wallet summary derives the transferred balance',
  () => Math.abs((bdoAfterTransfer?.balance ?? 0) - 10) < 0.001
)
const pixel =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
const customWallet = await api.wallets.create({
  name: 'Android custom',
  type: 'other',
  style: 'custom',
  opening_balance: 0,
  color: '#3b3b40',
  card_image: pixel
})
await check('wallet get returns the custom image, list omits it', async () => {
  const full = await api.wallets.get(customWallet.id)
  const listRow = (await api.wallets.list()).find((wallet) => wallet.id === customWallet.id)
  return full.card_image === pixel && listRow?.card_image === undefined
})
await check('wallet activity explains a transfer', async () => {
  const rows = await api.wallets.activity(bdoWallet.id)
  return rows.some((row) => row.kind === 'transfer')
})
await api.wallets.removeTransfer(transferRow.id)
await check('archived transfer can be restored', async () => {
  const archived = await api.wallets.archivedTransfers()
  return archived.some((row) => row.id === transferRow.id) && (await api.wallets.restoreTransfer(transferRow.id)) === true
})
await check('wallet archive and restore work', async () => {
  const removed = await api.wallets.remove(customWallet.id)
  const archived = await api.wallets.archived()
  const restored = await api.wallets.restore(customWallet.id)
  return removed === true && archived.some((wallet) => wallet.id === customWallet.id) && restored === true
})
await expectThrow(
  'the default Cash wallet cannot be archived',
  () => api.wallets.remove(freshCashId),
  'The default Cash wallet cannot be archived'
)
await expectThrow(
  'duplicate wallet name and type are rejected',
  () =>
    api.wallets.create({
      name: 'cash',
      type: 'cash',
      style: 'cash',
      opening_balance: 0,
      last4: null
    }),
  'A wallet with this name and type already exists'
)
await expectThrow(
  'the default Cash type cannot change',
  () =>
    api.wallets.update(freshCashId, {
      name: 'Cash',
      type: 'bank',
      style: 'bdo',
      opening_balance: 0,
      last4: null
    }),
  'The default Cash wallet must stay a cash wallet'
)

await expectThrow('deleteData rejects wrong password', () => api.account.deleteData('nope'), 'Password is incorrect')
await check('deleteData wipes records but keeps account', async () => {
  const res = await api.account.deleteData('secret123')
  const dashboard = await api.reports.dashboard({ mode: 'all' })
  const stillLoggedIn = await api.auth.current()
  return res.deleted === true && dashboard.totalIncome === 0 && stillLoggedIn.user.username === 'alice'
})
await check('login still works after deleteData', async () => (await api.auth.login('alice', 'secret123')).user.id === 1)
await check('deleteData recreates Cash', async () => {
  const rows = await api.wallets.list()
  return rows.length === 1 && rows[0].name === 'Cash'
})

rmSync(OUT, { force: true })
rmSync(path.join(ROOT, '.pv-fs-stub.js'), { force: true })
rmSync(path.join(ROOT, '.pv-sqlite-shim.js'), { force: true })

console.log(`\nCapacitor adapter audit: ${passed} passed, ${failures.length} failed`)
for (const f of failures) console.log('  FAIL - ' + f)
process.exit(failures.length ? 1 : 0)

const { test, expect, _electron: electron } = require('@playwright/test')
const { source } = require('axe-core')
const { mkdtempSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')

async function expectNoSeriousViolations(page) {
  await page.evaluate(source)
  const results = await page.evaluate(async () => {
    return window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }
    })
  })
  const serious = results.violations.filter((violation) =>
    ['critical', 'serious'].includes(violation.impact)
  )
  expect(serious, JSON.stringify(serious, null, 2)).toEqual([])
}

// Record-only debts and payment editing through the real preload/IPC/SQLite path.
test('record-only debt leaves cash alone and payments can be edited', async () => {
  const userData = mkdtempSync(join(tmpdir(), 'pocketvault-debt-e2e-'))
  const app = await electron.launch({
    args: ['.'],
    env: {
      ...process.env,
      POCKETVAULT_E2E: '1',
      POCKETVAULT_USER_DATA: userData
    }
  })

  try {
    const page = await app.firstWindow()
    await page.getByRole('link', { name: 'Create one' }).click()
    await page.getByLabel('Username').fill('debte2e')
    await page.getByLabel('Password', { exact: true }).fill('secret123')
    await page.getByLabel('Confirm password').fill('secret123')
    await page.getByRole('button', { name: 'Create account' }).click()

    await page.getByRole('link', { name: 'Bills & Debts' }).click()
    await page.getByRole('button', { name: 'Add debt' }).first().click()
    const debtDialog = page.getByRole('dialog', { name: 'Add debt' })
    await expect(debtDialog.getByLabel('Received into wallet')).toHaveValue('')
    await expectNoSeriousViolations(page)
    await debtDialog.getByLabel('Creditor').fill('Record only')
    await debtDialog.getByLabel('Total amount').fill('500')
    await debtDialog.getByRole('button', { name: 'Add debt' }).click()
    await expect(debtDialog).toBeHidden()

    await page.getByRole('button', { name: 'Row actions' }).click()
    await page.getByRole('menuitem', { name: 'View' }).click()
    const detail = page.getByRole('dialog', { name: 'Debt details' })
    await expect(detail).toBeVisible()
    await expectNoSeriousViolations(page)

    await detail.getByLabel('Amount').fill('100')
    await detail.getByRole('button', { name: 'Add payment' }).click()
    await expect(detail.getByRole('button', { name: 'Edit payment' })).toBeVisible()

    await detail.getByRole('button', { name: 'Edit payment' }).click()
    const editDialog = page.getByRole('dialog', { name: 'Edit payment' })
    await expectNoSeriousViolations(page)
    await editDialog.getByLabel('Amount').fill('50')
    await editDialog.getByRole('button', { name: 'Save changes' }).click()
    await expect(editDialog).toBeHidden()
    await expect(detail.getByText(/50\.00/).first()).toBeVisible()

    await detail.getByRole('button', { name: 'Close dialog' }).click()
    await page.getByRole('link', { name: 'Wallet', exact: true }).click()
    await expect(page.getByRole('button', { name: /^Cash, balance/ })).toHaveAttribute(
      'aria-label',
      /50\.00/
    )
  } finally {
    await app.close()
    rmSync(userData, { recursive: true, force: true })
  }
})

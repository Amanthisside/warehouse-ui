import type { Page } from '@playwright/test'
import { newPallet, TEST_PALLET_PREFIX } from './support/data.ts'
import { expect, openMapAs, removeTestPallets, test } from './support/fixtures.ts'

const panel = (page: Page) => page.getByRole('region', { name: 'Selected location' })
const dialog = (page: Page) => page.getByRole('dialog')

async function fillLoadForm(page: Page, pallet: ReturnType<typeof newPallet>) {
  await dialog(page).getByLabel('Pallet number').fill(pallet.pallet_number)
  await dialog(page).getByLabel('Barcode').fill(pallet.barcode)
  await dialog(page).getByLabel('Item or product').fill(pallet.product)
  await dialog(page).getByLabel('Quantity').fill(String(pallet.quantity))
}

test.afterAll(async ({ technician }) => {
  await removeTestPallets(technician, TEST_PALLET_PREFIX)
})

test.describe('floor map', () => {
  test('shows a 5 by 5 grid with A1 as the transfer point and 24 storage locations', async ({ page, technician }) => {
    await openMapAs(page, 'technician')
    await expect(page.locator('[data-testid^="cell-"]')).toHaveCount(25)
    await expect(page.getByTestId('cell-A1')).toHaveAttribute('data-state', 'transfer')
    await expect(page.locator('[data-testid^="cell-"]:not([data-state="transfer"])')).toHaveCount(24)

    const { summary } = await technician.map()
    expect(summary.total_storage).toBe(24)
    expect(summary.occupied + summary.free).toBe(24)
  })
})

test.describe('loading a pallet', () => {
  test('a technician loads a pallet into a chosen free location', async ({ page, stock, technician }) => {
    const target = await stock.freeLocation()
    const pallet = newPallet()
    await openMapAs(page, 'technician')

    await page.getByRole('button', { name: 'Load pallet' }).click()
    await expect(dialog(page)).toBeVisible()
    await fillLoadForm(page, pallet)
    await dialog(page).getByLabel('Destination').click()
    await page.locator('.ant-select-item-option', { hasText: new RegExp(`^${target}$`) }).click()
    await dialog(page).getByRole('button', { name: 'Load pallet' }).click()

    await expect(page.getByText(`Pallet ${pallet.pallet_number} was loaded to ${target}.`)).toBeVisible()
    await expect(page.getByTestId(`cell-${target}`)).toHaveAttribute('data-state', 'occupied')
    await expect(panel(page)).toContainText(pallet.pallet_number)

    const stored = (await technician.map()).cells.find((cell) => cell.label === target)?.pallet
    expect(stored?.pallet_number).toBe(pallet.pallet_number)
    expect(stored?.quantity).toBe(pallet.quantity)
    expect(stored?.status).toBe('stored')
  })

  test('a duplicate pallet number is refused and the first pallet is untouched', async ({ page, stock, technician }) => {
    const existing = await stock.add()
    const target = await stock.freeLocation()
    await openMapAs(page, 'technician')

    await page.getByTestId(`cell-${target}`).click()
    await page.getByRole('button', { name: 'Load a pallet here' }).click()
    await fillLoadForm(page, { ...newPallet(), pallet_number: existing.pallet_number })
    await dialog(page).getByRole('button', { name: 'Load pallet' }).click()

    await expect(dialog(page)).toBeVisible()
    await expect(dialog(page).locator('.ant-form-item-explain-error').first()).toBeVisible()
    await expect(page.getByTestId(`cell-${target}`)).toHaveAttribute('data-state', 'free')
    const map = await technician.map()
    expect(map.cells.find((cell) => cell.label === existing.location)?.pallet?.pallet_number).toBe(existing.pallet_number)
  })

  test('A1 cannot be used as a storage destination', async ({ technician }) => {
    const attempt = await technician.post('/api/warehouse/pallets/load/', { ...newPallet(), location: 'A1' })
    expect(attempt.status()).toBe(400)
    expect((await technician.map()).cells.find((cell) => cell.label === 'A1')?.pallet).toBeNull()
  })

  test('two operators racing for one location, only one wins', async ({ technician, admin, stock }) => {
    const target = await stock.freeLocation()
    const [first, second] = await Promise.all([
      technician.post('/api/warehouse/pallets/load/', { ...newPallet(), location: target }),
      admin.post('/api/warehouse/pallets/load/', { ...newPallet(), location: target }),
    ])
    const statuses = [first.status(), second.status()].sort()
    expect(statuses[0]).toBe(201)
    expect(statuses[1]).toBeGreaterThanOrEqual(400)
    const stored = (await technician.map()).cells.find((cell) => cell.label === target)?.pallet
    expect(stored).not.toBeNull()
  })
})

test.describe('unloading a pallet', () => {
  test('unloading asks for confirmation and then frees the location', async ({ page, stock, technician }) => {
    const pallet = await stock.add()
    await openMapAs(page, 'technician')
    await page.getByTestId(`cell-${pallet.location}`).click()
    await page.getByRole('button', { name: 'Unload to A1' }).click()

    await expect(dialog(page)).toContainText(`Unload ${pallet.pallet_number} from ${pallet.location}?`)
    await dialog(page).getByRole('button', { name: 'Unload to A1' }).click()

    await expect(page.getByText(`Pallet ${pallet.pallet_number} was returned to A1 and removed from stock.`)).toBeVisible()
    await expect(page.getByTestId(`cell-${pallet.location}`)).toHaveAttribute('data-state', 'free')

    const unloaded = await technician.get(`/api/warehouse/pallets/${pallet.id}/`)
    expect((await unloaded.json()).status).toBe('unloaded')
    expect((await technician.map()).cells.find((cell) => cell.label === pallet.location)?.pallet).toBeNull()
  })
})


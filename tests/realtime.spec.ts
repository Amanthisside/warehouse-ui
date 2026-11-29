import { expect, openMapAs, test } from './support/fixtures.ts'

test.describe('two people at once', () => {
  test('a pallet loaded by a technician shows up for an auditor without a reload', async ({ browser, stock }) => {
    const auditorContext = await browser.newContext()
    const auditorPage = await auditorContext.newPage()
    try {
      await openMapAs(auditorPage, 'auditor')
      const target = await stock.freeLocation()
      await expect(auditorPage.getByTestId(`cell-${target}`)).toHaveAttribute('data-state', 'free')

      const technicianContext = await browser.newContext()
      const technicianPage = await technicianContext.newPage()
      await openMapAs(technicianPage, 'technician')
      await technicianPage.getByTestId(`cell-${target}`).click()
      await technicianPage.getByRole('button', { name: 'Load a pallet here' }).click()
      const dialog = technicianPage.getByRole('dialog')
      const id = Date.now().toString(36).toUpperCase()
      await dialog.getByLabel('Pallet number').fill(`PW-LIVE-${id}`)
      await dialog.getByLabel('Barcode').fill(`PWLIVE${Date.now()}`)
      await dialog.getByLabel('Item or product').fill('Live update crate')
      await dialog.getByLabel('Quantity').fill('7')
      await dialog.getByRole('button', { name: 'Load pallet' }).click()
      await expect(technicianPage.getByTestId(`cell-${target}`)).toHaveAttribute('data-state', 'occupied')

      await expect(auditorPage.getByTestId(`cell-${target}`)).toHaveAttribute('data-state', 'occupied', { timeout: 15_000 })

      await technicianPage.getByRole('button', { name: 'Unload to A1' }).click()
      await technicianPage.getByRole('dialog').getByRole('button', { name: 'Unload to A1' }).click()
      await expect(technicianPage.getByTestId(`cell-${target}`)).toHaveAttribute('data-state', 'free')
      await expect(auditorPage.getByTestId(`cell-${target}`)).toHaveAttribute('data-state', 'free', { timeout: 15_000 })
      await technicianContext.close()
    } finally {
      await auditorContext.close()
    }
  })
})

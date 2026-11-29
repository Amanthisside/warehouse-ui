import { ApiClient } from './support/api.ts'
import { newPallet } from './support/data.ts'
import { expect, openMapAs, signInThroughUi, test } from './support/fixtures.ts'

test.describe('role based pages', () => {
  test('a technician is redirected away from the dashboard and users pages', async ({ page }) => {
    await signInThroughUi(page, 'technician')
    await expect(page.getByRole('heading', { name: 'Floor map' })).toBeVisible()

    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByText('not part of your role')).toBeVisible()

    await page.goto('/users')
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { name: 'Floor map' })).toBeVisible()
  })
})

test.describe('auditor is read only in the interface', () => {
  test('there is no way to load or unload', async ({ page, stock }) => {
    const pallet = await stock.add()
    await openMapAs(page, 'auditor')

    await expect(page.getByRole('button', { name: 'Load pallet' })).toHaveCount(0)

    await page.getByTestId(`cell-${pallet.location}`).click()
    await expect(page.getByRole('region', { name: 'Selected location' })).toContainText(pallet.pallet_number)
    await expect(page.getByRole('button', { name: 'Unload to A1' })).toHaveCount(0)

    const free = await stock.freeLocation()
    await page.getByTestId(`cell-${free}`).click()
    await expect(page.getByRole('button', { name: 'Load a pallet here' })).toHaveCount(0)
  })
})

test.describe('roles are enforced by the API, not only by the interface', () => {
  test('requests without a token are rejected', async ({ playwright }) => {
    const anonymous = await ApiClient.anonymous(playwright.request)
    for (const path of ['/api/warehouse/map/', '/api/shuttle/', '/api/dashboard/', '/api/users/', '/api/auth/me/']) {
      expect((await anonymous.get(path)).status(), path).toBe(401)
    }
    await anonymous.dispose()
  })

  test('an auditor cannot change stock', async ({ auditor, stock }) => {
    const pallet = await stock.add()
    const attempt = await auditor.post('/api/warehouse/pallets/load/', {
      ...newPallet(),
      location: await stock.freeLocation(),
    })
    expect(attempt.status()).toBe(403)
    expect((await auditor.unload(pallet.location)).status()).toBe(403)
  })
})

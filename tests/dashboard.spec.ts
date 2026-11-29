import { TEST_PALLET_PREFIX } from './support/data.ts'
import { expect, openMapAs, removeTestPallets, test } from './support/fixtures.ts'

test.afterAll(async ({ technician }) => {
  await removeTestPallets(technician, TEST_PALLET_PREFIX)
})

async function openDashboard(page: Parameters<typeof openMapAs>[0], role: 'auditor' | 'admin') {
  await openMapAs(page, role)
  await page.getByRole('navigation', { name: 'Main' }).first().getByRole('link', { name: 'Dashboard' }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible()
}

test.describe('auditor dashboard', () => {
  test('the occupancy chart covers seven days and ends with a live today', async ({ page, auditor }) => {
    const { history, current } = await (await auditor.get('/api/dashboard/')).json()
    expect(history).toHaveLength(7)
    expect(history[6].occupied).toBe(current.occupied)

    await openDashboard(page, 'auditor')
    await expect(page.getByRole('heading', { name: 'Occupancy, last 7 days' })).toBeVisible()
    const chart = page.getByRole('img', { name: /Occupied storage locations per day/ })
    await expect(chart).toBeVisible()
    await expect(chart.getByText('Today')).toBeVisible()
  })
})

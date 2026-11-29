import { credentialsFor, type RoleName } from './support/env.ts'
import { expect, signInAs, signInThroughUi, test } from './support/fixtures.ts'

const NAV_BY_ROLE: Record<RoleName, string[]> = {
  admin: ['Floor map', 'Dashboard', 'Shuttle', 'Users'],
  auditor: ['Floor map', 'Dashboard', 'Shuttle'],
  technician: ['Floor map', 'Shuttle'],
}

test.describe('sign in', () => {
  test('an anonymous visitor is sent to the sign-in page', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()
  })

  test('protected pages also redirect, and the visitor returns there after signing in', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login$/)
    await signInThroughUi(page, 'admin')
    await expect(page).toHaveURL(/\/dashboard$/)
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  })

  test('a wrong password shows one clear error and stays on the page', async ({ page }) => {
    const { username } = credentialsFor('technician')
    await signInAs(page, username, 'definitely-not-the-password')
    await expect(page.getByRole('alert')).toContainText('The username or password is incorrect')
    await expect(page).toHaveURL(/\/login$/)
  })

  for (const role of Object.keys(NAV_BY_ROLE) as RoleName[]) {
    test(`${role} lands on the floor map and sees only the matching navigation`, async ({ page }) => {
      await signInThroughUi(page, role)
      await expect(page.getByRole('heading', { name: 'Floor map' })).toBeVisible()
      const nav = page.getByRole('navigation', { name: 'Main' }).first()
      for (const label of NAV_BY_ROLE[role]) {
        await expect(nav.getByRole('link', { name: label })).toBeVisible()
      }
      const everything = ['Floor map', 'Dashboard', 'Shuttle', 'Users']
      for (const label of everything.filter((item) => !NAV_BY_ROLE[role].includes(item))) {
        await expect(nav.getByRole('link', { name: label })).toHaveCount(0)
      }
    })
  }
})

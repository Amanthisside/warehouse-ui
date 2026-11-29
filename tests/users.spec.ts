import type { Page } from '@playwright/test'
import { newPassword, newUsername } from './support/data.ts'
import { expect, openMapAs, signInAs, test } from './support/fixtures.ts'

const dialog = (page: Page) => page.getByRole('dialog')

async function openUsers(page: Page) {
  await openMapAs(page, 'admin')
  await page.getByRole('navigation', { name: 'Main' }).first().getByRole('link', { name: 'Users' }).click()
  await expect(page.getByRole('heading', { name: 'Users', level: 1 })).toBeVisible()
}

function rowFor(page: Page, username: string) {
  return page.getByRole('row').filter({ hasText: username })
}

test.describe('user administration', () => {
  test('creating a user lets them sign in straight away with the right role', async ({ page, browser, admin }) => {
    const username = newUsername()
    const password = newPassword()
    await openUsers(page)

    await page.getByRole('button', { name: 'Add user' }).click()
    await dialog(page).getByLabel('Username').fill(username)
    await dialog(page).getByLabel('Password', { exact: true }).fill(password)
    await dialog(page).getByLabel('Confirm password').fill(password)
    await dialog(page).getByRole('button', { name: 'Create user' }).click()

    await expect(page.getByText(`${username} can now sign in as technician.`)).toBeVisible()
    await expect(rowFor(page, username)).toBeVisible()

    const created = (await admin.listUsers()).find((user) => user.username === username)
    expect(created?.role).toBe('technician')

    const context = await browser.newContext()
    const other = await context.newPage()
    await signInAs(other, username, password)
    await expect(other.getByRole('heading', { name: 'Floor map' })).toBeVisible()
    await expect(other.getByRole('button', { name: 'Load pallet' })).toBeVisible()
    await context.close()
  })

  test('removing access signs the person out and blocks sign in, restoring brings it back', async ({
    page,
    admin,
    browser,
  }) => {
    const username = newUsername()
    const password = newPassword()
    await admin.createUser({ username, password, role: 'auditor' })

    const context = await browser.newContext()
    const victim = await context.newPage()
    await signInAs(victim, username, password)
    await expect(victim.getByRole('heading', { name: 'Floor map' })).toBeVisible()

    await openUsers(page)
    await rowFor(page, username).getByRole('button', { name: 'Remove access' }).click()
    await dialog(page).getByRole('button', { name: 'Remove access' }).click()
    await expect(page.getByText(`${username} can no longer sign in.`)).toBeVisible()
    await expect(rowFor(page, username)).toContainText('Access removed')

    await victim.reload()
    await expect(victim).toHaveURL(/\/login$/)
    await signInAs(victim, username, password)
    await expect(victim.getByRole('alert')).toContainText('The username or password is incorrect')

    await rowFor(page, username).getByRole('button', { name: 'Restore access' }).click()
    await expect(page.getByText(`${username} can sign in again.`)).toBeVisible()
    await signInAs(victim, username, password)
    await expect(victim.getByRole('heading', { name: 'Floor map' })).toBeVisible()
    await context.close()
  })
})

import { expect, test as base, type Page } from '@playwright/test'
import { ApiClient, type LoadInput, type PalletRecord } from './api.ts'
import { newPallet } from './data.ts'
import { credentialsFor, type RoleName } from './env.ts'

export async function signInThroughUi(page: Page, role: RoleName) {
  const { username, password } = credentialsFor(role)
  await signInAs(page, username, password)
}

export async function signInAs(page: Page, username: string, password: string) {
  await page.goto('/login')
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

export async function openMapAs(page: Page, role: RoleName) {
  await signInThroughUi(page, role)
  await expect(page.getByRole('heading', { name: 'Floor map' })).toBeVisible()
  await page.getByText('Top view').click()
  await expect(page.getByTestId('cell-A1')).toBeVisible()
}

interface Fixtures {
  admin: ApiClient
  technician: ApiClient
  auditor: ApiClient
  stock: {
    /** Loads a pallet through the API into a free storage location and removes it again after the test. */
    add: (overrides?: Partial<Omit<LoadInput, 'location'>>) => Promise<PalletRecord>
    freeLocation: () => Promise<string>
  }
}

export const test = base.extend<Fixtures>({
  admin: async ({ playwright }, use) => {
    const client = await ApiClient.asRole(playwright.request, 'admin')
    await use(client)
    await client.dispose()
  },
  technician: async ({ playwright }, use) => {
    const client = await ApiClient.asRole(playwright.request, 'technician')
    await use(client)
    await client.dispose()
  },
  auditor: async ({ playwright }, use) => {
    const client = await ApiClient.asRole(playwright.request, 'auditor')
    await use(client)
    await client.dispose()
  },
  stock: async ({ technician }, use) => {
    const created: string[] = []
    const freeLocation = async () => {
      const free = await technician.freeLocations()
      if (!free.length) throw new Error('The warehouse is full, so the test cannot load another pallet.')
      return free[Math.floor(Math.random() * free.length)]
    }
    await use({
      freeLocation,
      add: async (overrides = {}) => {
        const pallet = await technician.load({ ...newPallet(overrides), location: await freeLocation() })
        created.push(pallet.pallet_number)
        return pallet
      },
    })
    const { cells } = await technician.map()
    for (const cell of cells) {
      if (cell.pallet && created.includes(cell.pallet.pallet_number)) await technician.unload(cell.label)
    }
  },
})

/** Removes every pallet whose number starts with the prefix, whatever the test left behind. */
export async function removeTestPallets(client: ApiClient, prefix: string) {
  const { cells } = await client.map()
  for (const cell of cells) {
    if (cell.pallet?.pallet_number.startsWith(prefix)) await client.unload(cell.label)
  }
}

export { expect }

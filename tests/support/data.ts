import type { LoadInput } from './api.ts'

let sequence = 0

export const TEST_PALLET_PREFIX = 'PW-'
export const TEST_USER_PREFIX = 'pw_'

export function newPallet(overrides: Partial<Omit<LoadInput, 'location'>> = {}): Omit<LoadInput, 'location'> {
  sequence += 1
  const stamp = Date.now()
  return {
    pallet_number: `${TEST_PALLET_PREFIX}${stamp.toString(36).toUpperCase()}-${sequence}`,
    barcode: `PW${stamp}${sequence}`,
    product: `Playwright crate ${sequence}`,
    quantity: 12,
    ...overrides,
  }
}

export function newUsername() {
  sequence += 1
  return `${TEST_USER_PREFIX}${Date.now().toString(36)}_${sequence}`
}

export function newPassword() {
  sequence += 1
  return `Pw-test-${Date.now().toString(36)}-${sequence}-xYz`
}

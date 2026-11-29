export type RoleName = 'admin' | 'auditor' | 'technician'

export const API_BASE_URL = (process.env.API_BASE_URL ?? 'http://127.0.0.1:8000').replace(/\/+$/, '')

const ENV_PREFIX: Record<RoleName, string> = {
  admin: 'ADMIN',
  auditor: 'AUDITOR',
  technician: 'TECHNICIAN',
}

export function credentialsFor(role: RoleName) {
  const prefix = ENV_PREFIX[role]
  const username = process.env[`EVAL_${prefix}_USERNAME`]
  const password = process.env[`EVAL_${prefix}_PASSWORD`]
  if (!username || !password) {
    throw new Error(`Set EVAL_${prefix}_USERNAME and EVAL_${prefix}_PASSWORD before running the tests.`)
  }
  return { username, password }
}

import type { FormRule } from 'antd'

export const PASSWORD_RULES: FormRule[] = [
  { required: true, message: 'Enter a password' },
  { min: 12, message: 'Use at least 12 characters' },
  { max: 128, message: 'Use at most 128 characters' },
  { pattern: /^\S*$/, message: 'Passwords cannot contain spaces' },
]

export function confirmRule(field: string): FormRule {
  return ({ getFieldValue }) => ({
    validator(_rule, value) {
      if (!value || getFieldValue(field) === value) return Promise.resolve()
      return Promise.reject(new Error('The passwords do not match'))
    },
  })
}

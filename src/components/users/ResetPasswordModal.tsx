import { useState } from 'react'
import { Alert, App, Form, Input, Modal } from 'antd'
import { KeyOutlined } from '@ant-design/icons'
import { ApiError } from '../../api/client'
import { resetUserPassword } from '../../api/users'
import type { ManagedUser } from '../../types'
import { PASSWORD_RULES, confirmRule } from './passwordRules'

interface Props {
  user: ManagedUser | null
  onClose: () => void
  onDone: () => void
}

export function ResetPasswordModal({ user, onClose, onDone }: Props) {
  const [form] = Form.useForm<{ password: string; confirm: string }>()
  const { message } = App.useApp()
  const [submitting, setSubmitting] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const handleSubmit = async () => {
    if (!user) return
    let values: { password: string }
    try {
      values = await form.validateFields()
    } catch {
      return
    }
    setSubmitting(true)
    setProblem(null)
    try {
      await resetUserPassword(user.id, values.password)
      message.success(`The password for ${user.username} was changed. Their open sessions were signed out.`)
      onDone()
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors.password) {
        form.setFields([{ name: 'password', errors: error.fieldErrors.password }])
      } else {
        setProblem(error instanceof Error ? error.message : 'The password could not be changed.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={user !== null}
      title={user ? `Reset password for ${user.username}` : 'Reset password'}
      okText="Set new password"
      okButtonProps={{ icon: <KeyOutlined /> }}
      confirmLoading={submitting}
      onOk={handleSubmit}
      onCancel={onClose}
      afterClose={() => {
        form.resetFields()
        setProblem(null)
      }}
      destroyOnHidden
    >
      <p className="mb-[18px] leading-normal text-muted">
        Any device where this person is signed in will be signed out. They will need the new password to continue.
      </p>
      {problem && <Alert type="error" showIcon title={problem} style={{ marginBottom: 16 }} />}
      <Form form={form} layout="vertical" requiredMark={false} disabled={submitting}>
        <Form.Item label="New password" name="password" rules={PASSWORD_RULES} hasFeedback>
          <Input.Password autoComplete="new-password" autoFocus />
        </Form.Item>
        <Form.Item
          label="Confirm new password"
          name="confirm"
          dependencies={['password']}
          rules={[{ required: true, message: 'Repeat the password' }, confirmRule('password')]}
          hasFeedback
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
      </Form>
    </Modal>
  )
}

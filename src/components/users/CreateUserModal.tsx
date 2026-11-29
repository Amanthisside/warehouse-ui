import { useState } from 'react'
import { Alert, App, Form, Input, Modal, Select } from 'antd'
import { UserAddOutlined } from '@ant-design/icons'
import { ApiError } from '../../api/client'
import { createUser } from '../../api/users'
import { ROLE_LABELS, type Role } from '../../types'
import { PASSWORD_RULES, confirmRule } from './passwordRules'

interface Values {
  username: string
  role: Role
  password: string
  confirm: string
}

interface Props {
  open: boolean
  onClose: () => void
  onCreated: () => void
}

const ROLE_HINTS: Record<Role, string> = {
  admin: 'Full access, including user management',
  auditor: 'Read-only map, dashboard and history',
  technician: 'Loads and unloads pallets',
}

export function CreateUserModal({ open, onClose, onCreated }: Props) {
  const [form] = Form.useForm<Values>()
  const { message } = App.useApp()
  const [submitting, setSubmitting] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const handleSubmit = async () => {
    let values: Values
    try {
      values = await form.validateFields()
    } catch {
      return
    }
    setSubmitting(true)
    setProblem(null)
    try {
      const user = await createUser({ username: values.username.trim(), role: values.role, password: values.password })
      message.success(`${user.username} can now sign in as ${ROLE_LABELS[user.role].toLowerCase()}.`)
      onCreated()
    } catch (error) {
      if (error instanceof ApiError) {
        const fields = (['username', 'role', 'password'] as const)
          .filter((field) => error.fieldErrors[field])
          .map((field) => ({ name: field, errors: error.fieldErrors[field] }))
        if (fields.length) form.setFields(fields)
        else setProblem(error.message)
      } else {
        setProblem('The user could not be created. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title="Add a user"
      okText="Create user"
      okButtonProps={{ icon: <UserAddOutlined /> }}
      confirmLoading={submitting}
      onOk={handleSubmit}
      onCancel={onClose}
      afterClose={() => {
        form.resetFields()
        setProblem(null)
      }}
      destroyOnHidden
    >
      <p className="mb-[18px] leading-normal text-muted">Share the password with the person directly. They can sign in straight away.</p>
      {problem && <Alert type="error" showIcon title={problem} style={{ marginBottom: 16 }} />}
      <Form form={form} layout="vertical" requiredMark={false} disabled={submitting} initialValues={{ role: 'technician' }}>
        <Form.Item
          label="Username"
          name="username"
          rules={[
            { required: true, whitespace: true, message: 'Enter a username' },
            { pattern: /^\s*[A-Za-z0-9_.-]{3,30}\s*$/, message: 'Use 3 to 30 letters, numbers, dots, dashes or underscores' },
          ]}
        >
          <Input autoComplete="off" spellCheck={false} autoFocus />
        </Form.Item>
        <Form.Item label="Role" name="role" rules={[{ required: true, message: 'Choose a role' }]}>
          <Select
            options={(Object.keys(ROLE_LABELS) as Role[]).map((role) => ({
              value: role,
              label: (
                <span className="grid leading-[1.3]">
                  <strong>{ROLE_LABELS[role]}</strong>
                  <small className="text-xs text-muted">{ROLE_HINTS[role]}</small>
                </span>
              ),
            }))}
            labelRender={({ value }) => ROLE_LABELS[value as Role]}
          />
        </Form.Item>
        <div className="grid grid-cols-1 gap-x-4 min-[521px]:grid-cols-2">
          <Form.Item label="Password" name="password" rules={PASSWORD_RULES} hasFeedback>
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item
            label="Confirm password"
            name="confirm"
            dependencies={['password']}
            rules={[{ required: true, message: 'Repeat the password' }, confirmRule('password')]}
            hasFeedback
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  )
}

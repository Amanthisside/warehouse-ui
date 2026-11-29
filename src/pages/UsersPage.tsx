import { useState } from 'react'
import { App, Button, Select, Table, Tooltip } from 'antd'
import {
  CheckCircleFilled,
  KeyOutlined,
  StopOutlined,
  UndoOutlined,
  UserAddOutlined,
} from '@ant-design/icons'
import { ApiError } from '../api/client'
import { fetchUsers, removeUserAccess, updateUser } from '../api/users'
import { useAuth } from '../auth/useAuth'
import { PageHeader } from '../components/PageHeader'
import { ErrorState } from '../components/StatePanels'
import { CreateUserModal } from '../components/users/CreateUserModal'
import { ResetPasswordModal } from '../components/users/ResetPasswordModal'
import { useNow } from '../hooks/useNow'
import { usePolling } from '../hooks/usePolling'
import { ROLE_LABELS, type ManagedUser, type Role } from '../types'
import { formatDateTime, formatRelative, initials } from '../utils/format'
import './UsersPage.css'

const POLL_INTERVAL_MS = 15000

export function UsersPage() {
  const { user: me } = useAuth()
  const { modal, message } = App.useApp()
  const now = useNow(30000)
  const { data, error, refresh } = usePolling(fetchUsers, POLL_INTERVAL_MS)
  const [creating, setCreating] = useState(false)
  const [resetting, setResetting] = useState<ManagedUser | null>(null)
  const [pendingId, setPendingId] = useState<number | null>(null)

  const run = async (user: ManagedUser, action: () => Promise<unknown>, success: string) => {
    setPendingId(user.id)
    try {
      await action()
      message.success(success)
    } catch (caught) {
      message.error(caught instanceof ApiError ? caught.message : 'That change could not be saved.')
    } finally {
      setPendingId(null)
      refresh()
    }
  }

  const changeRole = (user: ManagedUser, role: Role) =>
    run(user, () => updateUser(user.id, { role }), `${user.username} is now ${ROLE_LABELS[role].toLowerCase()}.`)

  const confirmRemove = (user: ManagedUser) => {
    modal.confirm({
      title: `Remove access for ${user.username}?`,
      content:
        'They are signed out everywhere and can no longer sign in. Their past loads and unloads stay in the records. You can restore access later.',
      okText: 'Remove access',
      okButtonProps: { danger: true },
      cancelText: 'Keep access',
      onOk: () => run(user, () => removeUserAccess(user.id), `${user.username} can no longer sign in.`),
    })
  }

  const restore = (user: ManagedUser) =>
    run(user, () => updateUser(user.id, { is_active: true }), `${user.username} can sign in again.`)

  if (!data && error) {
    return (
      <>
        <PageHeader title="Users" />
        <ErrorState title="Users could not be loaded" error={error} onRetry={refresh} />
      </>
    )
  }

  const activeCount = data?.filter((user) => user.is_active).length ?? 0

  return (
    <>
      <PageHeader
        title="Users"
        description="Create accounts, assign roles and manage who can sign in."
        meta={data && <span className="users-count">{activeCount} active of {data.length}</span>}
        actions={
          <Button type="primary" icon={<UserAddOutlined />} onClick={() => setCreating(true)}>
            Add user
          </Button>
        }
      />

      <section className="users-panel">
        <Table<ManagedUser>
          rowKey="id"
          loading={!data}
          dataSource={data ?? []}
          pagination={false}
          scroll={{ x: 820 }}
          rowClassName={(user) => (user.is_active ? '' : 'is-inactive')}
          columns={[
            {
              title: 'User',
              dataIndex: 'username',
              render: (_value, user) => (
                <span className="user-cell">
                  <span className={`user-avatar is-${user.role}`} aria-hidden="true">
                    {initials(user.username)}
                  </span>
                  <span>
                    <strong>{user.username}</strong>
                    {user.id === me?.id && <span className="you-mark">You</span>}
                  </span>
                </span>
              ),
            },
            {
              title: 'Role',
              dataIndex: 'role',
              width: 210,
              render: (role: Role, user) =>
                user.id === me?.id ? (
                  <Tooltip title="You cannot change your own role">
                    <span className="role-static">{ROLE_LABELS[role]}</span>
                  </Tooltip>
                ) : (
                  <Select<Role>
                    value={role}
                    onChange={(next) => changeRole(user, next)}
                    disabled={pendingId === user.id || !user.is_active}
                    options={(Object.keys(ROLE_LABELS) as Role[]).map((value) => ({ value, label: ROLE_LABELS[value] }))}
                    style={{ width: 170 }}
                    aria-label={`Role for ${user.username}`}
                  />
                ),
            },
            {
              title: 'Access',
              dataIndex: 'is_active',
              render: (active: boolean) =>
                active ? (
                  <span className="access is-active">
                    <CheckCircleFilled /> Can sign in
                  </span>
                ) : (
                  <span className="access is-removed">
                    <StopOutlined /> Access removed
                  </span>
                ),
            },
            {
              title: 'Last sign-in',
              dataIndex: 'last_login',
              render: (value: string | null) =>
                value ? <span title={formatDateTime(value)}>{formatRelative(value, now)}</span> : 'Never',
            },
            {
              title: '',
              key: 'actions',
              align: 'right',
              render: (_value, user) => {
                const isMe = user.id === me?.id
                return (
                  <span className="user-actions">
                    <Button
                      size="small"
                      icon={<KeyOutlined />}
                      onClick={() => setResetting(user)}
                      disabled={pendingId === user.id}
                    >
                      Reset password
                    </Button>
                    {user.is_active ? (
                      <Button
                        size="small"
                        danger
                        icon={<StopOutlined />}
                        onClick={() => confirmRemove(user)}
                        disabled={isMe || pendingId === user.id}
                        title={isMe ? 'You cannot remove your own access' : undefined}
                      >
                        Remove access
                      </Button>
                    ) : (
                      <Button
                        size="small"
                        icon={<UndoOutlined />}
                        onClick={() => restore(user)}
                        loading={pendingId === user.id}
                      >
                        Restore access
                      </Button>
                    )}
                  </span>
                )
              },
            },
          ]}
        />
      </section>

      <CreateUserModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={() => {
          setCreating(false)
          refresh()
        }}
      />
      <ResetPasswordModal user={resetting} onClose={() => setResetting(null)} onDone={() => setResetting(null)} />
    </>
  )
}

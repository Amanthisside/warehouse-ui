import { useEffect, useMemo, useState } from 'react'
import { Alert, Input, Segmented, Table } from 'antd'
import type { SortOrder } from 'antd/es/table/interface'
import { SearchOutlined } from '@ant-design/icons'
import { fetchPallets } from '../../api/warehouse'
import type { Page, Pallet, PalletStatus } from '../../types'
import { useNow } from '../../hooks/useNow'
import { formatDateTime, formatNumber, formatRelative } from '../../utils/format'
import './PalletInventory.css'

const PAGE_SIZE = 10

interface Query {
  status: PalletStatus
  search: string
  ordering: string
  page: number
}

interface Props {
  refreshToken: number | null
  onOpenPallet: (id: number) => void
}

function sortOrderFor(ordering: string, field: string): SortOrder {
  if (ordering === field) return 'ascend'
  if (ordering === `-${field}`) return 'descend'
  return null
}

export function PalletInventory({ refreshToken, onOpenPallet }: Props) {
  const now = useNow(30000)
  const [query, setQuery] = useState<Query>({ status: 'stored', search: '', ordering: '-loaded_at', page: 1 })
  const [searchText, setSearchText] = useState('')
  const [result, setResult] = useState<{ key: string; page: Page<Pallet> } | null>(null)
  const [failure, setFailure] = useState<{ key: string; message: string } | null>(null)
  const queryKey = useMemo(() => JSON.stringify(query), [query])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery((current) => (current.search === searchText.trim() ? current : { ...current, search: searchText.trim(), page: 1 }))
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchText])

  useEffect(() => {
    const controller = new AbortController()
    fetchPallets({ ...query, pageSize: PAGE_SIZE }, controller.signal)
      .then((page) => {
        setResult({ key: queryKey, page })
        setFailure(null)
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setFailure({ key: queryKey, message: error instanceof Error ? error.message : 'The pallets could not be loaded.' })
      })
    return () => controller.abort()
  }, [query, queryKey, refreshToken])

  const loading = result?.key !== queryKey && failure?.key !== queryKey
  const stored = query.status === 'stored'

  return (
    <section className="inventory-panel" aria-labelledby="inventory-title">
      <header className="inventory-head">
        <h2 id="inventory-title">Pallet inventory</h2>
        <div className="inventory-controls">
          <Segmented<PalletStatus>
            value={query.status}
            onChange={(status) => setQuery((current) => ({ ...current, status, page: 1 }))}
            options={[
              { label: 'In stock', value: 'stored' },
              { label: 'Unloaded', value: 'unloaded' },
            ]}
            aria-label="Pallet status"
          />
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search pallet, barcode, product or location"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            aria-label="Search pallets"
            className="inventory-search"
          />
        </div>
      </header>

      {failure?.key === queryKey && <Alert type="error" showIcon title={failure.message} style={{ marginBottom: 12 }} />}

      <Table<Pallet>
        rowKey="id"
        size="middle"
        loading={loading}
        dataSource={result?.page.results ?? []}
        scroll={{ x: 760 }}
        locale={{
          emptyText: query.search
            ? `No pallets match "${query.search}".`
            : stored
              ? 'No pallets are in stock.'
              : 'No pallets have been unloaded yet.',
        }}
        onRow={(pallet) => ({
          onClick: () => onOpenPallet(pallet.id),
          className: 'inventory-row',
        })}
        pagination={{
          current: query.page,
          pageSize: PAGE_SIZE,
          total: result?.page.count ?? 0,
          showSizeChanger: false,
          hideOnSinglePage: true,
        }}
        onChange={(pagination, _filters, sorter) => {
          const single = Array.isArray(sorter) ? sorter[0] : sorter
          const field = typeof single?.field === 'string' ? single.field : null
          const ordering = field && single.order ? `${single.order === 'descend' ? '-' : ''}${field}` : '-loaded_at'
          setQuery((current) => ({
            ...current,
            ordering,
            page: ordering === current.ordering ? pagination.current ?? 1 : 1,
          }))
        }}
        columns={[
          {
            title: 'Pallet',
            dataIndex: 'pallet_number',
            sorter: true,
            sortOrder: sortOrderFor(query.ordering, 'pallet_number'),
            render: (value: string) => <strong>{value}</strong>,
          },
          { title: 'Product', dataIndex: 'product', sorter: true, sortOrder: sortOrderFor(query.ordering, 'product') },
          {
            title: 'Quantity',
            dataIndex: 'quantity',
            align: 'right',
            sorter: true,
            sortOrder: sortOrderFor(query.ordering, 'quantity'),
            render: (value: number) => <span className="tabular">{formatNumber(value)}</span>,
          },
          {
            title: 'Location',
            dataIndex: 'location',
            sorter: true,
            sortOrder: sortOrderFor(query.ordering, 'location'),
            render: (value: string) => <span className="location-code">{value}</span>,
          },
          { title: 'Barcode', dataIndex: 'barcode', render: (value: string) => <span className="tabular">{value}</span> },
          {
            title: stored ? 'Loaded' : 'Unloaded',
            dataIndex: stored ? 'loaded_at' : 'unloaded_at',
            sorter: stored,
            sortOrder: stored ? sortOrderFor(query.ordering, 'loaded_at') : null,
            render: (value: string) => <span title={formatDateTime(value)}>{formatRelative(value, now)}</span>,
          },
          {
            title: stored ? 'Loaded by' : 'Unloaded by',
            dataIndex: stored ? 'loaded_by' : 'unloaded_by',
            render: (value: string | null) => value ?? 'Not recorded',
          },
        ]}
      />
    </section>
  )
}

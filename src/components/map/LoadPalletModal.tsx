import { useEffect, useState } from 'react'
import { Alert, App, Form, Input, InputNumber, Modal, Select } from 'antd'
import { ImportOutlined } from '@ant-design/icons'
import { ApiError } from '../../api/client'
import { loadPallet, type LoadPalletInput, type StockChangeResult } from '../../api/warehouse'

interface Props {
  open: boolean
  destination: string | null
  freeLocations: string[]
  onClose: () => void
  onLoaded: (result: StockChangeResult) => void
}

const FIELDS: Array<keyof LoadPalletInput> = ['pallet_number', 'barcode', 'product', 'quantity', 'location']

export function LoadPalletModal({ open, destination, freeLocations, onClose, onLoaded }: Props) {
  const [form] = Form.useForm<LoadPalletInput>()
  const { message } = App.useApp()
  const [submitting, setSubmitting] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const warehouseFull = freeLocations.length === 0

  useEffect(() => {
    if (open) form.setFieldsValue({ location: destination ?? undefined })
  }, [open, destination, form])

  const handleSubmit = async () => {
    let values: LoadPalletInput
    try {
      values = await form.validateFields()
    } catch {
      return
    }

    setSubmitting(true)
    setProblem(null)
    try {
      const result = await loadPallet({ ...values, product: values.product.trim() })
      message.success(result.detail)
      onLoaded(result)
    } catch (error) {
      if (error instanceof ApiError) {
        const fieldErrors = FIELDS.filter((field) => error.fieldErrors[field]).map((field) => ({
          name: field,
          errors: error.fieldErrors[field],
        }))
        if (fieldErrors.length) form.setFields(fieldErrors)
        else setProblem(error.message)
      } else {
        setProblem('The pallet could not be loaded. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title="Load a pallet"
      okText="Load pallet"
      okButtonProps={{ icon: <ImportOutlined />, disabled: warehouseFull }}
      confirmLoading={submitting}
      onOk={handleSubmit}
      onCancel={onClose}
      afterClose={() => {
        form.resetFields()
        setProblem(null)
      }}
      destroyOnHidden
      mask={{ closable: !submitting }}
    >
      <p className="mb-[18px] leading-normal text-muted">
        The pallet is built at A1 and the shuttle moves it to the destination you choose.
      </p>

      {warehouseFull && (
        <Alert
          type="warning"
          showIcon
          title="Every storage location is occupied. Unload a pallet before loading another."
          style={{ marginBottom: 16 }}
        />
      )}
      {problem && <Alert type="error" showIcon title={problem} role="alert" style={{ marginBottom: 16 }} />}

      <Form form={form} layout="vertical" requiredMark={false} disabled={submitting} onFinish={handleSubmit}>
        <div className="grid grid-cols-1 gap-x-4 min-[521px]:grid-cols-2">
          <Form.Item
            label="Pallet number"
            name="pallet_number"
            normalize={(value: string) => value?.toUpperCase()}
            rules={[
              { required: true, whitespace: true, message: 'Enter the pallet number' },
              {
                pattern: /^\s*[A-Z0-9][A-Z0-9._/-]{0,39}\s*$/,
                message: 'Use letters, numbers and . _ / - only, up to 40 characters',
              },
            ]}
          >
            <Input placeholder="PLT-1042" autoComplete="off" spellCheck={false} autoFocus />
          </Form.Item>
          <Form.Item
            label="Barcode"
            name="barcode"
            rules={[
              { required: true, whitespace: true, message: 'Enter the barcode' },
              { pattern: /^\s*[A-Za-z0-9-]{4,64}\s*$/, message: 'Use 4 to 64 letters, numbers or dashes' },
            ]}
          >
            <Input placeholder="4006381333931" autoComplete="off" spellCheck={false} inputMode="text" />
          </Form.Item>
        </div>

        <Form.Item
          label="Item or product"
          name="product"
          rules={[
            { required: true, whitespace: true, message: 'Enter the product name' },
            { max: 120, message: 'Keep it under 120 characters' },
          ]}
        >
          <Input placeholder="Steel bolts M8" autoComplete="off" />
        </Form.Item>

        <div className="grid grid-cols-1 gap-x-4 min-[521px]:grid-cols-2">
          <Form.Item
            label="Quantity"
            name="quantity"
            rules={[{ required: true, message: 'Enter how many units are on the pallet' }]}
          >
            <InputNumber min={1} max={1000000} precision={0} placeholder="480" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            label="Destination"
            name="location"
            rules={[{ required: true, message: 'Choose a free storage location' }]}
          >
            <Select
              placeholder="Choose a free location"
              options={freeLocations.map((label) => ({ value: label, label }))}
              showSearch
              notFoundContent="No free locations"
            />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  )
}

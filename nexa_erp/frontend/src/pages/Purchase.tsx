import { useState } from 'react'
import { useFrappeGetDocList, useFrappeCreateDoc } from 'frappe-react-sdk'
import { Plus } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import StatusBadge from '@/components/StatusBadge'
import { formatCurrency, formatDate } from '@/lib/utils'

interface NexaPurchaseOrder {
  name: string
  supplier: string
  order_date: string
  total_amount: number
  status: string
  expected_delivery: string
}

export default function Purchase() {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ supplier: '', order_date: new Date().toISOString().slice(0, 10), status: 'Draft' })

  const { data: orders, isLoading, mutate } = useFrappeGetDocList<NexaPurchaseOrder>('Nexa Purchase Order', {
    fields: ['name', 'supplier', 'order_date', 'total_amount', 'status', 'expected_delivery'],
    orderBy: { field: 'creation', order: 'desc' },
    limit: 100,
  })

  const { createDoc, loading: creating } = useFrappeCreateDoc()

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    await createDoc('Nexa Purchase Order', form)
    setOpen(false)
    mutate()
  }

  return (
    <div className="p-6">
      <PageHeader title="Purchase" subtitle={`${orders?.length ?? 0} purchase orders`}
        action={<button onClick={() => setOpen(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"><Plus size={16} /> New PO</button>} />

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>{['PO #', 'Supplier', 'Date', 'Amount', 'Delivery', 'Status'].map(h => (
              <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>{Array.from({ length: 6 }).map((_, j) => (
                <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
              ))}</tr>
            )) : orders?.map(o => (
              <tr key={o.name} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs text-blue-600">{o.name}</td>
                <td className="px-4 py-3 font-medium">{o.supplier}</td>
                <td className="px-4 py-3 text-gray-500">{formatDate(o.order_date)}</td>
                <td className="px-4 py-3 font-medium">{formatCurrency(o.total_amount)}</td>
                <td className="px-4 py-3 text-gray-500">{formatDate(o.expected_delivery)}</td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold mb-4">New Purchase Order</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier Name *</label>
                <input required value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Order Date</label>
                <input type="date" value={form.order_date} onChange={e => setForm({ ...form, order_date: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
                <button type="submit" disabled={creating} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg disabled:opacity-50">
                  {creating ? 'Creating…' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

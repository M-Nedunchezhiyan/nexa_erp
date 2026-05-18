import { useState } from 'react'
import { useFrappeGetDocList, useFrappeCreateDoc } from 'frappe-react-sdk'
import { Plus } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import StatusBadge from '@/components/StatusBadge'
import { formatCurrency, formatDate } from '@/lib/utils'

interface NexaSalesOrder {
  name: string
  customer: string
  order_date: string
  total_amount: number
  status: string
}

export default function Sales() {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ customer: '', order_date: new Date().toISOString().slice(0, 10), status: 'Draft' })

  const { data: orders, isLoading, mutate } = useFrappeGetDocList<NexaSalesOrder>('Nexa Sales Order', {
    fields: ['name', 'customer', 'order_date', 'total_amount', 'status'],
    orderBy: { field: 'creation', order: 'desc' },
    limit: 100,
  })

  const { createDoc, loading: creating } = useFrappeCreateDoc()

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    await createDoc('Nexa Sales Order', form)
    setOpen(false)
    mutate()
  }

  return (
    <div className="p-6">
      <PageHeader title="Sales & CRM" subtitle={`${orders?.length ?? 0} orders`}
        action={<button onClick={() => setOpen(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"><Plus size={16} /> New Order</button>} />

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>{['Order #', 'Customer', 'Date', 'Amount', 'Status'].map(h => (
              <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>{Array.from({ length: 5 }).map((_, j) => (
                <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
              ))}</tr>
            )) : orders?.map(o => (
              <tr key={o.name} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs text-blue-600">{o.name}</td>
                <td className="px-4 py-3 font-medium">{o.customer}</td>
                <td className="px-4 py-3 text-gray-500">{formatDate(o.order_date)}</td>
                <td className="px-4 py-3 font-medium">{formatCurrency(o.total_amount)}</td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold mb-4">New Sales Order</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name *</label>
                <input required value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })}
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

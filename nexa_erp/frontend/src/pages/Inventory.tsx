import { useState } from 'react'
import { useFrappeGetDocList, useFrappeCreateDoc } from 'frappe-react-sdk'
import { Plus, AlertTriangle } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import { formatCurrency } from '@/lib/utils'

interface NexaItem {
  name: string
  item_code: string
  item_name: string
  category: string
  current_stock: number
  reorder_level: number
  selling_price: number
  unit_of_measure: string
}

export default function Inventory() {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ item_code: '', item_name: '', category: '', selling_price: '', reorder_level: '10' })

  const { data: items, isLoading, mutate } = useFrappeGetDocList<NexaItem>('Nexa Item', {
    fields: ['name', 'item_code', 'item_name', 'category', 'current_stock', 'reorder_level', 'selling_price', 'unit_of_measure'],
    orderBy: { field: 'modified', order: 'desc' },
    limit: 100,
  })

  const { createDoc, loading: creating } = useFrappeCreateDoc()

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    await createDoc('Nexa Item', { ...form, selling_price: parseFloat(form.selling_price), reorder_level: parseFloat(form.reorder_level) })
    setOpen(false)
    setForm({ item_code: '', item_name: '', category: '', selling_price: '', reorder_level: '10' })
    mutate()
  }

  const lowStock = items?.filter(i => i.current_stock <= i.reorder_level) ?? []

  return (
    <div className="p-6">
      <PageHeader
        title="Inventory"
        subtitle={`${items?.length ?? 0} items · ${lowStock.length} low stock`}
        action={
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
            <Plus size={16} /> New Item
          </button>
        }
      />

      {lowStock.length > 0 && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm">
          <AlertTriangle size={16} />
          {lowStock.length} item(s) at or below reorder level: {lowStock.map(i => i.item_name).join(', ')}
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['Code', 'Name', 'Category', 'Stock', 'Reorder', 'Price', 'UOM'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>{Array.from({ length: 7 }).map((_, j) => (
                  <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                ))}</tr>
              ))
            ) : items?.map(item => (
              <tr key={item.name} className={`hover:bg-gray-50 ${item.current_stock <= item.reorder_level ? 'bg-red-50' : ''}`}>
                <td className="px-4 py-3 font-mono text-xs">{item.item_code}</td>
                <td className="px-4 py-3 font-medium">{item.item_name}</td>
                <td className="px-4 py-3 text-gray-500">{item.category || '—'}</td>
                <td className="px-4 py-3">
                  <span className={item.current_stock <= item.reorder_level ? 'text-red-600 font-semibold' : ''}>
                    {item.current_stock}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500">{item.reorder_level}</td>
                <td className="px-4 py-3">{formatCurrency(item.selling_price)}</td>
                <td className="px-4 py-3 text-gray-500">{item.unit_of_measure || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold mb-4">New Item</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              {[
                { label: 'Item Code *', key: 'item_code', required: true },
                { label: 'Item Name *', key: 'item_name', required: true },
                { label: 'Category', key: 'category' },
                { label: 'Selling Price', key: 'selling_price', type: 'number' },
                { label: 'Reorder Level', key: 'reorder_level', type: 'number' },
              ].map(({ label, key, required, type }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input type={type ?? 'text'} required={required} value={form[key as keyof typeof form]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              ))}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={creating} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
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

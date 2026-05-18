import { useState } from 'react'
import { useFrappeGetDocList, useFrappeCreateDoc } from 'frappe-react-sdk'
import { Plus } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import StatusBadge from '@/components/StatusBadge'
import { formatCurrency, formatDate } from '@/lib/utils'

interface NexaExpense {
  name: string
  title: string
  category: string
  amount: number
  expense_date: string
  status: string
  payment_mode: string
}

export default function Finance() {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ title: '', category: '', amount: '', expense_date: new Date().toISOString().slice(0, 10), payment_mode: 'Cash' })

  const { data: expenses, isLoading, mutate } = useFrappeGetDocList<NexaExpense>('Nexa Expense Entry', {
    fields: ['name', 'title', 'category', 'amount', 'expense_date', 'status', 'payment_mode'],
    orderBy: { field: 'expense_date', order: 'desc' },
    limit: 100,
  })

  const { createDoc, loading: creating } = useFrappeCreateDoc()
  const totalPending = expenses?.filter(e => e.status === 'Pending').reduce((s, e) => s + e.amount, 0) ?? 0
  const totalApproved = expenses?.filter(e => e.status === 'Approved').reduce((s, e) => s + e.amount, 0) ?? 0

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    await createDoc('Nexa Expense Entry', { ...form, amount: parseFloat(form.amount) })
    setOpen(false)
    setForm({ title: '', category: '', amount: '', expense_date: new Date().toISOString().slice(0, 10), payment_mode: 'Cash' })
    mutate()
  }

  return (
    <div className="p-6">
      <PageHeader title="Finance" subtitle="Expense tracking"
        action={<button onClick={() => setOpen(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"><Plus size={16} /> New Expense</button>} />

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4">
          <p className="text-xs text-yellow-700 uppercase font-medium">Pending Approval</p>
          <p className="text-2xl font-bold text-yellow-700 mt-1">{formatCurrency(totalPending)}</p>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-xl p-4">
          <p className="text-xs text-green-700 uppercase font-medium">Approved Total</p>
          <p className="text-2xl font-bold text-green-700 mt-1">{formatCurrency(totalApproved)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>{['Ref', 'Title', 'Category', 'Date', 'Amount', 'Mode', 'Status'].map(h => (
              <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>{Array.from({ length: 7 }).map((_, j) => (
                <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
              ))}</tr>
            )) : expenses?.map(exp => (
              <tr key={exp.name} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs text-gray-400">{exp.name}</td>
                <td className="px-4 py-3 font-medium">{exp.title}</td>
                <td className="px-4 py-3 text-gray-500">{exp.category || '—'}</td>
                <td className="px-4 py-3 text-gray-500">{formatDate(exp.expense_date)}</td>
                <td className="px-4 py-3 font-medium">{formatCurrency(exp.amount)}</td>
                <td className="px-4 py-3 text-gray-500">{exp.payment_mode}</td>
                <td className="px-4 py-3"><StatusBadge status={exp.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold mb-4">New Expense</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              {[
                { label: 'Title *', key: 'title', required: true },
                { label: 'Category', key: 'category' },
                { label: 'Amount *', key: 'amount', type: 'number', required: true },
                { label: 'Date', key: 'expense_date', type: 'date' },
              ].map(({ label, key, required, type }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input type={type ?? 'text'} required={required} value={form[key as keyof typeof form]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
                <select value={form.payment_mode} onChange={e => setForm({ ...form, payment_mode: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option>Cash</option><option>Bank Transfer</option><option>Credit Card</option><option>UPI</option>
                </select>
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

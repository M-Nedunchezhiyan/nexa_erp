import { useState } from 'react'
import { useFrappeGetDocList, useFrappeCreateDoc, useFrappeDeleteDoc } from 'frappe-react-sdk'
import { Plus, Trash2 } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import StatusBadge from '@/components/StatusBadge'
import { formatDate } from '@/lib/utils'

interface NexaEmployee {
  name: string
  employee_name: string
  designation: string
  department: string
  status: string
  email: string
  date_of_joining: string
}

interface NewEmployee {
  employee_name: string
  designation: string
  department: string
  email: string
  status: string
}

export default function HR() {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<NewEmployee>({ employee_name: '', designation: '', department: '', email: '', status: 'Active' })

  const { data: employees, isLoading, mutate } = useFrappeGetDocList<NexaEmployee>('Nexa Employee', {
    fields: ['name', 'employee_name', 'designation', 'department', 'status', 'email', 'date_of_joining'],
    orderBy: { field: 'creation', order: 'desc' },
    limit: 100,
  })

  const { createDoc, loading: creating } = useFrappeCreateDoc()
  const { deleteDoc } = useFrappeDeleteDoc()

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    await createDoc('Nexa Employee', form)
    setOpen(false)
    setForm({ employee_name: '', designation: '', department: '', email: '', status: 'Active' })
    mutate()
  }

  async function handleDelete(name: string) {
    if (!confirm('Delete this employee?')) return
    await deleteDoc('Nexa Employee', name)
    mutate()
  }

  return (
    <div className="p-6">
      <PageHeader
        title="HR Management"
        subtitle={`${employees?.length ?? 0} employees`}
        action={
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
            <Plus size={16} /> New Employee
          </button>
        }
      />

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['ID', 'Name', 'Designation', 'Department', 'Status', 'Email', 'Joined', ''].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 8 }).map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-4 bg-gray-100 rounded animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : employees?.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-12 text-gray-400">No employees yet. Add your first employee.</td></tr>
            ) : (
              employees?.map(emp => (
                <tr key={emp.name} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{emp.name}</td>
                  <td className="px-4 py-3 font-medium">{emp.employee_name}</td>
                  <td className="px-4 py-3 text-gray-600">{emp.designation || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{emp.department || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={emp.status} /></td>
                  <td className="px-4 py-3 text-gray-600">{emp.email || '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(emp.date_of_joining)}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(emp.name)} className="text-red-400 hover:text-red-600 p-1">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold mb-4">New Employee</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              {[
                { label: 'Full Name *', key: 'employee_name', required: true },
                { label: 'Designation', key: 'designation' },
                { label: 'Department', key: 'department' },
                { label: 'Email', key: 'email', type: 'email' },
              ].map(({ label, key, required, type }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input
                    type={type ?? 'text'}
                    required={required}
                    value={form[key as keyof NewEmployee]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option>Active</option><option>Inactive</option><option>On Leave</option>
                </select>
              </div>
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

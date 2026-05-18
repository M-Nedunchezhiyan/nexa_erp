import { useFrappeGetCall } from 'frappe-react-sdk'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { Users, ShoppingCart, Package, AlertTriangle, Truck, DollarSign } from 'lucide-react'
import KPICard from '@/components/KPICard'
import PageHeader from '@/components/PageHeader'

interface DashboardStats {
  total_employees: number
  total_customers: number
  total_suppliers: number
  low_stock_items: number
  pending_orders: number
  pending_expenses: number
}

interface MonthlySales {
  month: number
  month_name: string
  total: number
}

interface ExpenseBreakdown {
  category: string
  total: number
}

const COLORS = ['#2563eb', '#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b']

export default function Dashboard() {
  const { data: statsRes } = useFrappeGetCall<{ message: DashboardStats }>(
    'nexa_erp.api.dashboard.get_dashboard_stats'
  )
  const { data: salesRes } = useFrappeGetCall<{ message: MonthlySales[] }>(
    'nexa_erp.api.dashboard.get_monthly_sales'
  )
  const { data: expensesRes } = useFrappeGetCall<{ message: ExpenseBreakdown[] }>(
    'nexa_erp.api.dashboard.get_expense_breakdown'
  )

  const stats = statsRes?.message
  const sales = salesRes?.message ?? []
  const expenses = expensesRes?.message ?? []

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Dashboard" subtitle="Business overview at a glance" />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KPICard title="Employees" value={stats?.total_employees} icon={Users} color="blue" />
        <KPICard title="Customers" value={stats?.total_customers} icon={ShoppingCart} color="green" />
        <KPICard title="Suppliers" value={stats?.total_suppliers} icon={Truck} color="purple" />
        <KPICard title="Pending Orders" value={stats?.pending_orders} icon={Package} color="yellow" />
        <KPICard title="Low Stock" value={stats?.low_stock_items} icon={AlertTriangle} alert />
        <KPICard title="Pending Expenses" value={stats?.pending_expenses} icon={DollarSign} color="yellow" alert />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Sales Bar Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Monthly Sales ({new Date().getFullYear()})</h2>
          {sales.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-gray-400 text-sm">No sales data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={sales}>
                <XAxis dataKey="month_name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val: number) => `₹${val.toLocaleString('en-IN')}`} />
                <Bar dataKey="total" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Expense Breakdown Pie */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Expense Breakdown</h2>
          {expenses.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-gray-400 text-sm">No expense data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={expenses} dataKey="total" nameKey="category" cx="50%" cy="50%" outerRadius={80} label>
                  {expenses.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: number) => `₹${val.toLocaleString('en-IN')}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import Dashboard from './pages/Dashboard'
import HR from './pages/HR'
import Inventory from './pages/Inventory'
import Sales from './pages/Sales'
import Finance from './pages/Finance'
import Purchase from './pages/Purchase'

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/hr" element={<HR />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/purchase" element={<Purchase />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}

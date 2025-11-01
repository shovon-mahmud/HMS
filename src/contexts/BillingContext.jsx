/* eslint react-refresh/only-export-components: off */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { usePatients } from './PatientsContext.jsx'

const STORAGE_KEY = 'hms.billing'
const NEXT_ID_KEY = 'hms.billing.nextId'
const SEEDED_KEY = 'hms.billing.seeded'

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}
function save(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}
function loadNextId() {
  const raw = localStorage.getItem(NEXT_ID_KEY)
  const n = raw ? parseInt(raw, 10) : 1
  return Number.isFinite(n) ? n : 1
}
function saveNextId(n) {
  localStorage.setItem(NEXT_ID_KEY, String(n))
}

const BillingContext = createContext(null)

export function BillingProvider({ children }) {
  const [bills, setBills] = useState(() => load())
  const [nextId, setNextId] = useState(() => loadNextId())
  const { patients } = usePatients()

  useEffect(() => save(bills), [bills])
  useEffect(() => saveNextId(nextId), [nextId])

  // Seed some invoices
  useEffect(() => {
    try {
      if (!localStorage.getItem(SEEDED_KEY) && bills.length === 0 && patients.length) {
        const sample = [
          { patientId: patients[0].id, invoiceNumber: 'INV-1001', date: dayjs().subtract(2, 'day').format('YYYY-MM-DD'), amount: 200, status: 'Unpaid', notes: 'Initial consultation' },
          { patientId: patients[1]?.id ?? patients[0].id, invoiceNumber: 'INV-1002', date: dayjs().subtract(1, 'day').format('YYYY-MM-DD'), amount: 450, status: 'Paid', notes: 'Lab tests' },
        ]
        let id = nextId
        const withIds = sample.map((s) => ({ id: id++, createdAt: new Date().toISOString(), ...s }))
        setBills(withIds)
        setNextId(id)
        localStorage.setItem(SEEDED_KEY, '1')
      }
    } catch {
      // ignore seed errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patients])

  const addBill = useCallback((data) => {
    const id = nextId
    setNextId(id + 1)
    const b = { id, createdAt: new Date().toISOString(), ...data }
    setBills((prev) => [...prev, b])
    return b
  }, [nextId])

  const updateBill = useCallback((id, patch) => {
    setBills((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch, updatedAt: new Date().toISOString() } : b)))
  }, [])

  const deleteBill = useCallback((id) => {
    setBills((prev) => prev.filter((b) => b.id !== id))
  }, [])

  const value = useMemo(() => ({ bills, addBill, updateBill, deleteBill }), [bills, addBill, updateBill, deleteBill])

  return <BillingContext.Provider value={value}>{children}</BillingContext.Provider>
}

export function useBilling() {
  const ctx = useContext(BillingContext)
  if (!ctx) throw new Error('useBilling must be used within BillingProvider')
  return ctx
}

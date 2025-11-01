/* eslint react-refresh/only-export-components: off */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'hms.doctors'
const NEXT_ID_KEY = 'hms.doctors.nextId'
const SEEDED_KEY = 'hms.doctors.seeded'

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

const DoctorsContext = createContext(null)

export function DoctorsProvider({ children }) {
  const [doctors, setDoctors] = useState(() => load())
  const [nextId, setNextId] = useState(() => loadNextId())

  useEffect(() => save(doctors), [doctors])
  useEffect(() => saveNextId(nextId), [nextId])

  // Seed
  useEffect(() => {
    try {
      if (!localStorage.getItem(SEEDED_KEY) && doctors.length === 0) {
        const sample = [
          { firstName: 'Emily', lastName: 'Brown', specialty: 'Cardiology', department: 'Heart Center', phone: '555-1001', email: 'emily.brown@hospital.test', licenseNumber: 'LIC-2001' },
          { firstName: 'Michael', lastName: 'Lee', specialty: 'Neurology', department: 'Neuro', phone: '555-1002', email: 'michael.lee@hospital.test', licenseNumber: 'LIC-2002' },
        ]
        let id = nextId
        const withIds = sample.map((s) => ({ id: id++, createdAt: new Date().toISOString(), ...s }))
        setDoctors(withIds)
        setNextId(id)
        localStorage.setItem(SEEDED_KEY, '1')
      }
    } catch {
      // ignore seed errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const addDoctor = useCallback((data) => {
    const id = nextId
    setNextId(id + 1)
    const d = { id, createdAt: new Date().toISOString(), ...data }
    setDoctors((prev) => [...prev, d])
    return d
  }, [nextId])

  const updateDoctor = useCallback((id, patch) => {
    setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch, updatedAt: new Date().toISOString() } : d)))
  }, [])

  const deleteDoctor = useCallback((id) => {
    setDoctors((prev) => prev.filter((d) => d.id !== id))
  }, [])

  const value = useMemo(() => ({ doctors, addDoctor, updateDoctor, deleteDoctor }), [doctors, addDoctor, updateDoctor, deleteDoctor])

  return <DoctorsContext.Provider value={value}>{children}</DoctorsContext.Provider>
}

export function useDoctors() {
  const ctx = useContext(DoctorsContext)
  if (!ctx) throw new Error('useDoctors must be used within DoctorsProvider')
  return ctx
}

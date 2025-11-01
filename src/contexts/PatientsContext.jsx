/* eslint react-refresh/only-export-components: off */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'hms.patients'
const NEXT_ID_KEY = 'hms.patients.nextId'
const SEEDED_KEY = 'hms.patients.seeded'

function loadPatients() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function savePatients(list) {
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

const PatientsContext = createContext(null)

export function PatientsProvider({ children }) {
  const [patients, setPatients] = useState(() => loadPatients())
  const [nextId, setNextId] = useState(() => loadNextId())

  useEffect(() => savePatients(patients), [patients])
  useEffect(() => saveNextId(nextId), [nextId])

  // One-time seeding for demo purposes
  useEffect(() => {
    try {
      const seeded = localStorage.getItem(SEEDED_KEY)
      if (!seeded && patients.length === 0) {
        const sample = [
          { firstName: 'John', lastName: 'Doe', dateOfBirth: '1985-04-12', gender: 'Male', phone: '555-0101', email: 'john.doe@example.com', address: '123 Main St', medicalRecordNumber: 'MRN-1001' },
          { firstName: 'Jane', lastName: 'Smith', dateOfBirth: '1990-09-30', gender: 'Female', phone: '555-0202', email: 'jane.smith@example.com', address: '456 Oak Ave', medicalRecordNumber: 'MRN-1002' },
          { firstName: 'Alex', lastName: 'Johnson', dateOfBirth: '1978-01-22', gender: 'Other', phone: '555-0303', email: 'alex.j@example.com', address: '789 Pine Rd', medicalRecordNumber: 'MRN-1003' },
        ]
        let id = nextId
        const withIds = sample.map((s) => ({ id: id++, createdAt: new Date().toISOString(), ...s }))
        setPatients(withIds)
        setNextId(id)
        localStorage.setItem(SEEDED_KEY, '1')
      }
    } catch {
      // ignore
    }
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const addPatient = useCallback((data) => {
    const id = nextId
    setNextId(id + 1)
    const newPatient = { id, createdAt: new Date().toISOString(), ...data }
    setPatients((prev) => [...prev, newPatient])
    return newPatient
  }, [nextId])

  const updatePatient = useCallback((id, patch) => {
    setPatients((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p)))
  }, [])

  const deletePatient = useCallback((id) => {
    setPatients((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const value = useMemo(
    () => ({ patients, addPatient, updatePatient, deletePatient }),
    [patients, addPatient, updatePatient, deletePatient]
  )

  return <PatientsContext.Provider value={value}>{children}</PatientsContext.Provider>
}

export function usePatients() {
  const ctx = useContext(PatientsContext)
  if (!ctx) throw new Error('usePatients must be used within PatientsProvider')
  return ctx
}

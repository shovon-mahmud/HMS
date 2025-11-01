/* eslint react-refresh/only-export-components: off */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { usePatients } from './PatientsContext.jsx'
import { useDoctors } from './DoctorsContext.jsx'

const STORAGE_KEY = 'hms.appointments'
const NEXT_ID_KEY = 'hms.appointments.nextId'
const SEEDED_KEY = 'hms.appointments.seeded'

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

const AppointmentsContext = createContext(null)

export function AppointmentsProvider({ children }) {
  const [appointments, setAppointments] = useState(() => load())
  const [nextId, setNextId] = useState(() => loadNextId())

  useEffect(() => save(appointments), [appointments])
  useEffect(() => saveNextId(nextId), [nextId])

  const { patients } = usePatients()
  const { doctors } = useDoctors()

  // Seed when empty and we have some patients and doctors
  useEffect(() => {
    try {
      if (!localStorage.getItem(SEEDED_KEY) && appointments.length === 0 && patients.length && doctors.length) {
        const sample = [
          { patientId: patients[0].id, doctorId: doctors[0].id, datetime: dayjs().add(1, 'day').hour(10).minute(0).second(0).millisecond(0).toISOString(), reason: 'General check-up', status: 'Scheduled' },
          { patientId: patients[1]?.id ?? patients[0].id, doctorId: doctors[1]?.id ?? doctors[0].id, datetime: dayjs().add(2, 'day').hour(14).minute(30).second(0).millisecond(0).toISOString(), reason: 'Consultation', status: 'Scheduled' },
        ]
        let id = nextId
        const withIds = sample.map((s) => ({ id: id++, createdAt: new Date().toISOString(), ...s }))
        setAppointments(withIds)
        setNextId(id)
        localStorage.setItem(SEEDED_KEY, '1')
      }
    } catch {
      // ignore seed errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patients, doctors])

  const addAppointment = useCallback((data) => {
    const id = nextId
    setNextId(id + 1)
    const a = { id, createdAt: new Date().toISOString(), ...data }
    setAppointments((prev) => [...prev, a])
    return a
  }, [nextId])

  const updateAppointment = useCallback((id, patch) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch, updatedAt: new Date().toISOString() } : a)))
  }, [])

  const deleteAppointment = useCallback((id) => {
    setAppointments((prev) => prev.filter((a) => a.id !== id))
  }, [])

  const value = useMemo(() => ({ appointments, addAppointment, updateAppointment, deleteAppointment }), [appointments, addAppointment, updateAppointment, deleteAppointment])

  return <AppointmentsContext.Provider value={value}>{children}</AppointmentsContext.Provider>
}

export function useAppointments() {
  const ctx = useContext(AppointmentsContext)
  if (!ctx) throw new Error('useAppointments must be used within AppointmentsProvider')
  return ctx
}

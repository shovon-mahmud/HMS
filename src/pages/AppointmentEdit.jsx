import { useMemo } from 'react'
import AppointmentForm from '../components/AppointmentForm.jsx'
import { useAppointments } from '../contexts/AppointmentsContext.jsx'
import { usePatients } from '../contexts/PatientsContext.jsx'
import { useDoctors } from '../contexts/DoctorsContext.jsx'
import { Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useNavigate, useParams } from 'react-router-dom'

export default function AppointmentEdit() {
  const { id } = useParams()
  const aid = Number(id)
  const { appointments, updateAppointment } = useAppointments()
  const { patients } = usePatients()
  const { doctors } = useDoctors()
  const navigate = useNavigate()

  const appointment = useMemo(() => appointments.find((a) => a.id === aid), [appointments, aid])
  if (!appointment) return <p>Appointment not found.</p>

  const patientsOptions = patients.map((p) => ({ value: String(p.id), label: `${p.lastName}, ${p.firstName} (#${p.id})` }))
  const doctorsOptions = doctors.map((d) => ({ value: String(d.id), label: `${d.lastName}, ${d.firstName} – ${d.specialty}` }))

  return (
    <div>
      <Title order={2} mb="md">Edit Appointment #{appointment.id}</Title>
      <AppointmentForm
        initialValues={{ ...appointment, patientId: String(appointment.patientId), doctorId: String(appointment.doctorId), datetime: new Date(appointment.datetime) }}
        patientsOptions={patientsOptions}
        doctorsOptions={doctorsOptions}
        submitLabel="Update"
        onSubmit={(data) => {
          updateAppointment(appointment.id, data)
          notifications.show({ color: 'green', title: 'Appointment updated', message: 'Saved changes' })
          navigate('/appointments')
        }}
      />
    </div>
  )
}

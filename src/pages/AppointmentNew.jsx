import AppointmentForm from '../components/AppointmentForm.jsx'
import { useAppointments } from '../contexts/AppointmentsContext.jsx'
import { usePatients } from '../contexts/PatientsContext.jsx'
import { useDoctors } from '../contexts/DoctorsContext.jsx'
import { Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'

export default function AppointmentNew() {
  const { addAppointment } = useAppointments()
  const { patients } = usePatients()
  const { doctors } = useDoctors()

  const patientsOptions = patients.map((p) => ({ value: String(p.id), label: `${p.lastName}, ${p.firstName} (#${p.id})` }))
  const doctorsOptions = doctors.map((d) => ({ value: String(d.id), label: `${d.lastName}, ${d.firstName} – ${d.specialty}` }))

  return (
    <div>
      <Title order={2} mb="md">New Appointment</Title>
      <AppointmentForm
        patientsOptions={patientsOptions}
        doctorsOptions={doctorsOptions}
        submitLabel="Create"
        onSubmit={(data) => {
          addAppointment(data)
          notifications.show({ color: 'green', title: 'Appointment created', message: 'Appointment scheduled' })
          history.back()
        }}
      />
    </div>
  )
}

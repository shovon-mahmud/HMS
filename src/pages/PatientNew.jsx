import { useNavigate } from 'react-router-dom'
import PatientForm from '../components/PatientForm.jsx'
import { usePatients } from '../contexts/PatientsContext.jsx'
import { Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'

export default function PatientNew() {
  const { addPatient } = usePatients()
  const navigate = useNavigate()

  return (
    <div>
      <Title order={2} mb="md">New Patient</Title>
      <PatientForm
        submitLabel="Create"
        onSubmit={(data) => {
          const p = addPatient(data)
          notifications.show({ color: 'green', title: 'Patient created', message: `${p.lastName}, ${p.firstName}` })
          navigate('/patients')
        }}
      />
    </div>
  )
}

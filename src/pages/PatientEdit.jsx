import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PatientForm from '../components/PatientForm.jsx'
import { usePatients } from '../contexts/PatientsContext.jsx'
import { Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'

export default function PatientEdit() {
  const { id } = useParams()
  const pid = Number(id)
  const { patients, updatePatient } = usePatients()
  const navigate = useNavigate()

  const patient = useMemo(() => patients.find((p) => p.id === pid), [patients, pid])

  if (!patient) return <p>Patient not found.</p>

  return (
    <div>
      <Title order={2} mb="md">Edit Patient #{patient.id}</Title>
      <PatientForm
        initialValues={patient}
        submitLabel="Update"
        onSubmit={(data) => {
          updatePatient(patient.id, data)
          notifications.show({ color: 'green', title: 'Patient updated', message: `${data.lastName}, ${data.firstName}` })
          navigate('/patients')
        }}
      />
    </div>
  )
}

import { useMemo } from 'react'
import DoctorForm from '../components/DoctorForm.jsx'
import { useDoctors } from '../contexts/DoctorsContext.jsx'
import { Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useNavigate, useParams } from 'react-router-dom'

export default function DoctorEdit() {
  const { id } = useParams()
  const did = Number(id)
  const { doctors, updateDoctor } = useDoctors()
  const navigate = useNavigate()

  const doctor = useMemo(() => doctors.find((d) => d.id === did), [doctors, did])
  if (!doctor) return <p>Doctor not found.</p>

  return (
    <div>
      <Title order={2} mb="md">Edit Doctor #{doctor.id}</Title>
      <DoctorForm
        initialValues={doctor}
        submitLabel="Update"
        onSubmit={(data) => {
          updateDoctor(doctor.id, data)
          notifications.show({ color: 'green', title: 'Doctor updated', message: `${data.lastName}, ${data.firstName}` })
          navigate('/doctors')
        }}
      />
    </div>
  )
}

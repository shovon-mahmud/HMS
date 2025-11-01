import DoctorForm from '../components/DoctorForm.jsx'
import { useDoctors } from '../contexts/DoctorsContext.jsx'
import { Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'

export default function DoctorNew() {
  const { addDoctor } = useDoctors()

  return (
    <div>
      <Title order={2} mb="md">New Doctor</Title>
      <DoctorForm
        submitLabel="Create"
        onSubmit={(data) => {
          const d = addDoctor(data)
          notifications.show({ color: 'green', title: 'Doctor created', message: `${d.lastName}, ${d.firstName}` })
          history.back()
        }}
      />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Button, Grid, Stack, TextInput } from '@mantine/core'

export default function DoctorForm({ initialValues, onSubmit, submitLabel = 'Save' }) {
  const initial = useMemo(() => (
    initialValues ?? {
      firstName: '',
      lastName: '',
      specialty: '',
      department: '',
      phone: '',
      email: '',
      licenseNumber: '',
    }
  ), [initialValues])

  const [form, setForm] = useState(initial)
  const update = (name, value) => setForm((f) => ({ ...f, [name]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit?.(form)
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        <Grid>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput label="First name" value={form.firstName} onChange={(e) => update('firstName', e.currentTarget.value)} required />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput label="Last name" value={form.lastName} onChange={(e) => update('lastName', e.currentTarget.value)} required />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput label="Specialty" value={form.specialty} onChange={(e) => update('specialty', e.currentTarget.value)} required />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput label="Department" value={form.department} onChange={(e) => update('department', e.currentTarget.value)} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput label="Phone" value={form.phone} onChange={(e) => update('phone', e.currentTarget.value)} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput label="Email" type="email" value={form.email} onChange={(e) => update('email', e.currentTarget.value)} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput label="License" value={form.licenseNumber} onChange={(e) => update('licenseNumber', e.currentTarget.value)} />
          </Grid.Col>
        </Grid>
        <div>
          <Button type="submit">{submitLabel}</Button>
        </div>
      </Stack>
    </form>
  )
}

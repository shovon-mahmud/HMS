import { useMemo, useState } from 'react'
import { Button, Grid, Select, Stack, TextInput } from '@mantine/core'
import { DateInput } from '@mantine/dates'
import dayjs from 'dayjs'

export default function PatientForm({ initialValues, onSubmit, submitLabel = 'Save' }) {
  const initial = useMemo(() => {
    const v = initialValues ?? {
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      gender: 'Other',
      phone: '',
      email: '',
      address: '',
      medicalRecordNumber: '',
    }
    return {
      ...v,
      dateOfBirth: v.dateOfBirth ? dayjs(v.dateOfBirth).toDate() : null,
    }
  }, [initialValues])

  const [form, setForm] = useState(initial)

  const update = (name, value) => setForm((f) => ({ ...f, [name]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      dateOfBirth: form.dateOfBirth ? dayjs(form.dateOfBirth).format('YYYY-MM-DD') : '',
    }
    onSubmit?.(payload)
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
            <DateInput label="Date of birth" value={form.dateOfBirth} onChange={(v) => update('dateOfBirth', v)} required />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <Select label="Gender" data={["Male", "Female", "Other"]} value={form.gender} onChange={(v) => update('gender', v)} allowDeselect={false} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput label="Phone" value={form.phone} onChange={(e) => update('phone', e.currentTarget.value)} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput label="Email" type="email" value={form.email} onChange={(e) => update('email', e.currentTarget.value)} />
          </Grid.Col>
          <Grid.Col span={12}>
            <TextInput label="Address" value={form.address} onChange={(e) => update('address', e.currentTarget.value)} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <TextInput label="MRN" value={form.medicalRecordNumber} onChange={(e) => update('medicalRecordNumber', e.currentTarget.value)} />
          </Grid.Col>
        </Grid>
        <div>
          <Button type="submit">{submitLabel}</Button>
        </div>
      </Stack>
    </form>
  )
}

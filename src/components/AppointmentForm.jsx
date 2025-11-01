import { useMemo, useState } from 'react'
import { Button, Grid, Select, Stack, TextInput, Textarea } from '@mantine/core'
import { DateTimePicker } from '@mantine/dates'

export default function AppointmentForm({ initialValues, onSubmit, submitLabel = 'Save', patientsOptions, doctorsOptions }) {
  const initial = useMemo(() => (
    initialValues ?? {
      patientId: '',
      doctorId: '',
      datetime: null,
      reason: '',
      status: 'Scheduled',
    }
  ), [initialValues])

  const [form, setForm] = useState(initial)
  const update = (name, value) => setForm((f) => ({ ...f, [name]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit?.({
      ...form,
      patientId: Number(form.patientId),
      doctorId: Number(form.doctorId),
      datetime: form.datetime ? new Date(form.datetime).toISOString() : new Date().toISOString(),
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack>
        <Grid>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <Select label="Patient" data={patientsOptions} value={String(form.patientId)} onChange={(v) => update('patientId', v)} required allowDeselect={false} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <Select label="Doctor" data={doctorsOptions} value={String(form.doctorId)} onChange={(v) => update('doctorId', v)} required allowDeselect={false} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <DateTimePicker label="Date & time" value={form.datetime} onChange={(v) => update('datetime', v)} required />
          </Grid.Col>
          <Grid.Col span={12}>
            <Textarea label="Reason" value={form.reason} minRows={2} onChange={(e) => update('reason', e.currentTarget.value)} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <Select label="Status" data={[ 'Scheduled', 'Completed', 'Cancelled' ]} value={form.status} onChange={(v) => update('status', v)} allowDeselect={false} />
          </Grid.Col>
        </Grid>
        <div>
          <Button type="submit">{submitLabel}</Button>
        </div>
      </Stack>
    </form>
  )
}

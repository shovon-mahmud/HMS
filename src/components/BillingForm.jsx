import { useMemo, useState } from 'react'
import { Button, Grid, NumberInput, Select, Stack, TextInput, Textarea } from '@mantine/core'
import { DateInput } from '@mantine/dates'

export default function BillingForm({ initialValues, onSubmit, submitLabel = 'Save', patientsOptions }) {
  const initial = useMemo(() => (
    initialValues ?? {
      patientId: '',
      invoiceNumber: '',
      date: null,
      amount: 0,
      status: 'Unpaid',
      notes: '',
    }
  ), [initialValues])

  const [form, setForm] = useState(initial)
  const update = (name, value) => setForm((f) => ({ ...f, [name]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit?.({
      ...form,
      patientId: Number(form.patientId),
      date: form.date ? new Date(form.date).toISOString().slice(0, 10) : '',
      amount: Number(form.amount) || 0,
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
            <TextInput label="Invoice #" value={form.invoiceNumber} onChange={(e) => update('invoiceNumber', e.currentTarget.value)} required />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <DateInput label="Date" value={form.date} onChange={(v) => update('date', v)} required />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <NumberInput label="Amount" value={form.amount} onChange={(v) => update('amount', v)} min={0} step={10} prefix="$ " clampBehavior="strict" />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <Select label="Status" data={[ 'Unpaid', 'Paid', 'Overdue' ]} value={form.status} onChange={(v) => update('status', v)} allowDeselect={false} />
          </Grid.Col>
          <Grid.Col span={12}>
            <Textarea label="Notes" value={form.notes} minRows={2} onChange={(e) => update('notes', e.currentTarget.value)} />
          </Grid.Col>
        </Grid>
        <div>
          <Button type="submit">{submitLabel}</Button>
        </div>
      </Stack>
    </form>
  )
}

import BillingForm from '../components/BillingForm.jsx'
import { useBilling } from '../contexts/BillingContext.jsx'
import { usePatients } from '../contexts/PatientsContext.jsx'
import { Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'

export default function BillNew() {
  const { addBill } = useBilling()
  const { patients } = usePatients()

  const patientsOptions = patients.map((p) => ({ value: String(p.id), label: `${p.lastName}, ${p.firstName} (#${p.id})` }))

  return (
    <div>
      <Title order={2} mb="md">New Invoice</Title>
      <BillingForm
        patientsOptions={patientsOptions}
        submitLabel="Create"
        onSubmit={(data) => {
          const b = addBill(data)
          notifications.show({ color: 'green', title: 'Invoice created', message: `${b.invoiceNumber}` })
          history.back()
        }}
      />
    </div>
  )
}

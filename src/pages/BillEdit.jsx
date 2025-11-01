import { useMemo } from 'react'
import BillingForm from '../components/BillingForm.jsx'
import { useBilling } from '../contexts/BillingContext.jsx'
import { usePatients } from '../contexts/PatientsContext.jsx'
import { Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useNavigate, useParams } from 'react-router-dom'

export default function BillEdit() {
  const { id } = useParams()
  const bid = Number(id)
  const { bills, updateBill } = useBilling()
  const { patients } = usePatients()
  const navigate = useNavigate()

  const bill = useMemo(() => bills.find((b) => b.id === bid), [bills, bid])
  if (!bill) return <p>Invoice not found.</p>

  const patientsOptions = patients.map((p) => ({ value: String(p.id), label: `${p.lastName}, ${p.firstName} (#${p.id})` }))

  return (
    <div>
      <Title order={2} mb="md">Edit Invoice {bill.invoiceNumber}</Title>
      <BillingForm
        initialValues={{ ...bill, patientId: String(bill.patientId), date: new Date(bill.date) }}
        patientsOptions={patientsOptions}
        submitLabel="Update"
        onSubmit={(data) => {
          updateBill(bill.id, data)
          notifications.show({ color: 'green', title: 'Invoice updated', message: `${data.invoiceNumber}` })
          navigate('/billing')
        }}
      />
    </div>
  )
}

import { Link, useNavigate } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { useBilling } from '../contexts/BillingContext.jsx'
import { usePatients } from '../contexts/PatientsContext.jsx'
import { Table, TextInput, Select, Button, Group, Pagination, Title, Paper, Badge, Center, Stack, Text } from '@mantine/core'
import DetailsDrawer from '../components/DetailsDrawer.jsx'
import { modals } from '@mantine/modals'
import dayjs from 'dayjs'
import { IconPlus, IconReceipt, IconDownload } from '@tabler/icons-react'
import { DatePickerInput } from '@mantine/dates'

export default function Billing() {
  const { bills, deleteBill } = useBilling()
  const { patients } = usePatients()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [sortKey, setSortKey] = useState('date')
  const [sortDir, setSortDir] = useState('desc')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateRange, setDateRange] = useState([null, null])

  const pMap = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = bills
    if (statusFilter !== 'all') {
      list = list.filter((b) => b.status === statusFilter)
    }
    const [from, to] = dateRange
    if (from || to) {
      list = list.filter((b) => {
        const d = dayjs(b.date)
        if (from && d.isBefore(dayjs(from), 'day')) return false
        if (to && d.isAfter(dayjs(to), 'day')) return false
        return true
      })
    }
    if (!q) return list
    return list.filter((b) => {
      const p = pMap[b.patientId]
      return [b.invoiceNumber, b.status, p?.firstName, p?.lastName]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    })
  }, [bills, query, pMap, statusFilter, dateRange])

  const sorted = useMemo(() => {
    const copy = [...filtered]
    copy.sort((a, b) => {
      const va = a[sortKey] ?? ''
      const vb = b[sortKey] ?? ''
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return copy
  }, [filtered, sortKey, sortDir])

  const total = sorted.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * pageSize
  const rows = sorted.slice(start, start + pageSize)

  const [opened, setOpened] = useState(false)
  const [selected, setSelected] = useState(null)
  const openDetails = (b) => { setSelected(b); setOpened(true) }
  const closeDetails = () => { setOpened(false); setSelected(null) }

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  const confirmDelete = (id) => {
    modals.openConfirmModal({
      title: 'Delete invoice',
      children: 'Are you sure you want to delete this invoice?',
      labels: { confirm: 'Delete', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: () => deleteBill(id),
    })
  }

  const StatusBadge = ({ status }) => (
    <Badge color={status === 'Paid' ? 'green' : status === 'Overdue' ? 'red' : 'yellow'}>{status}</Badge>
  )

  return (
    <Paper p="md" radius="md" withBorder>
      <Group justify="space-between" align="center" wrap="wrap" mb="md">
        <Title order={2}>Billing</Title>
        <Group>
          <Button size="sm" variant="subtle" leftSection={<IconDownload size={16} />} onClick={async () => {
            const { exportToCsv } = await import('../utils/csv.js')
            exportToCsv('billing.csv', sorted, [
              { key: 'invoiceNumber', label: 'Invoice #' },
              { key: 'patientId', label: 'Patient', map: (b) => (pMap[b.patientId] ? `${pMap[b.patientId].lastName}, ${pMap[b.patientId].firstName}` : b.patientId) },
              { key: 'date', label: 'Date' },
              { key: 'amount', label: 'Amount' },
              { key: 'status', label: 'Status' },
            ])
          }}>Export</Button>
          <TextInput placeholder="Search invoices..." value={query} onChange={(e) => { setQuery(e.currentTarget.value); setPage(1) }} />
          <Select
            data={[{ value: 'all', label: 'All statuses' }, { value: 'Paid', label: 'Paid' }, { value: 'Unpaid', label: 'Unpaid' }, { value: 'Overdue', label: 'Overdue' }]}
            value={statusFilter}
            onChange={(v) => { setStatusFilter(v ?? 'all'); setPage(1) }}
            allowDeselect={false}
          />
          <DatePickerInput type="range" placeholder="Date range" value={dateRange} onChange={setDateRange} allowSingleDateInRange />
          <Select data={[{ value: '5', label: '5/page' }, { value: '10', label: '10/page' }, { value: '20', label: '20/page' }, { value: '50', label: '50/page' }]} value={String(pageSize)} onChange={(v) => { const n = Number(v ?? 10); setPageSize(n); setPage(1) }} allowDeselect={false} />
          <Button component={Link} to="/billing/new" size="sm" leftSection={<IconPlus size={16} />}>Create</Button>
        </Group>
      </Group>

      {bills.length === 0 ? (
        <Center mih={200}>
          <Stack align="center" gap="xs">
            <IconReceipt size={40} style={{ opacity: 0.5 }} />
            <Text c="dimmed">No invoices yet.</Text>
            <Button component={Link} to="/billing/new" size="sm" leftSection={<IconPlus size={16} />}>Create</Button>
          </Stack>
        </Center>
      ) : (
        <>
          <Table highlightOnHover withTableBorder withColumnBorders stickyHeader stickyHeaderOffset={0}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th onClick={() => toggleSort('invoiceNumber')} style={{ cursor: 'pointer' }}>Invoice # {sortKey==='invoiceNumber' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th>Patient</Table.Th>
                <Table.Th onClick={() => toggleSort('date')} style={{ cursor: 'pointer' }}>Date {sortKey==='date' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th onClick={() => toggleSort('amount')} style={{ cursor: 'pointer' }}>Amount {sortKey==='amount' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th onClick={() => toggleSort('status')} style={{ cursor: 'pointer' }}>Status {sortKey==='status' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map((b) => (
                <Table.Tr key={b.id}>
                  <Table.Td>{b.invoiceNumber}</Table.Td>
                  <Table.Td>{pMap[b.patientId] ? `${pMap[b.patientId].lastName}, ${pMap[b.patientId].firstName}` : b.patientId}</Table.Td>
                  <Table.Td>{dayjs(b.date).format('YYYY-MM-DD')}</Table.Td>
                  <Table.Td>${Number(b.amount).toFixed(2)}</Table.Td>
                  <Table.Td><StatusBadge status={b.status} /></Table.Td>
                  <Table.Td style={{ textAlign: 'right' }}>
                    <Group justify="right" gap="xs">
                      <Button size="xs" variant="subtle" onClick={() => openDetails(b)}>View</Button>
                      <Button size="xs" variant="light" onClick={() => navigate(`/billing/${b.id}/edit`)}>Edit</Button>
                      <Button size="xs" color="red" variant="light" onClick={() => confirmDelete(b.id)}>Delete</Button>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          <Group justify="space-between" align="center" mt="md">
            <div>
              <small>Showing {start + 1}-{Math.min(start + pageSize, total)} of {total}</small>
            </div>
            <Pagination value={currentPage} onChange={setPage} total={totalPages} />
          </Group>
        </>
      )}

      <DetailsDrawer opened={opened} onClose={closeDetails} title={selected ? selected.invoiceNumber : 'Invoice'}>
        {selected && (
          <Table withRowBorders={false} withColumnBorders={false}>
            <Table.Tbody>
              <Table.Tr><Table.Th>Invoice #</Table.Th><Table.Td>{selected.invoiceNumber}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Patient</Table.Th><Table.Td>{pMap[selected.patientId] ? `${pMap[selected.patientId].lastName}, ${pMap[selected.patientId].firstName}` : selected.patientId}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Date</Table.Th><Table.Td>{dayjs(selected.date).format('YYYY-MM-DD')}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Amount</Table.Th><Table.Td>${Number(selected.amount).toFixed(2)}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Status</Table.Th><Table.Td>{selected.status}</Table.Td></Table.Tr>
              {selected.notes && <Table.Tr><Table.Th>Notes</Table.Th><Table.Td>{selected.notes}</Table.Td></Table.Tr>}
              <Table.Tr><Table.Th>Created</Table.Th><Table.Td>{selected.createdAt ? dayjs(selected.createdAt).format('YYYY-MM-DD HH:mm') : ''}</Table.Td></Table.Tr>
              {selected.updatedAt && (
                <Table.Tr><Table.Th>Updated</Table.Th><Table.Td>{dayjs(selected.updatedAt).format('YYYY-MM-DD HH:mm')}</Table.Td></Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        )}
      </DetailsDrawer>
    </Paper>
  )
}

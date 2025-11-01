import { Link, useNavigate } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { useAppointments } from '../contexts/AppointmentsContext.jsx'
import { usePatients } from '../contexts/PatientsContext.jsx'
import { useDoctors } from '../contexts/DoctorsContext.jsx'
import { Table, TextInput, Select, Button, Group, Pagination, Title, Paper, Center, Stack, Text } from '@mantine/core'
import DetailsDrawer from '../components/DetailsDrawer.jsx'
import { modals } from '@mantine/modals'
import dayjs from 'dayjs'
import { IconPlus, IconCalendarEvent, IconDownload } from '@tabler/icons-react'

export default function Appointments() {
  const { appointments, deleteAppointment } = useAppointments()
  const { patients } = usePatients()
  const { doctors } = useDoctors()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [sortKey, setSortKey] = useState('datetime')
  const [sortDir, setSortDir] = useState('asc')
  const [statusFilter, setStatusFilter] = useState('all')

  const pMap = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients])
  const dMap = useMemo(() => Object.fromEntries(doctors.map((d) => [d.id, d])), [doctors])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = appointments
    if (statusFilter !== 'all') {
      list = list.filter((a) => a.status === statusFilter)
    }
    if (!q) return list
    return list.filter((a) => {
      const p = pMap[a.patientId]
      const d = dMap[a.doctorId]
      return [a.reason, a.status, p?.firstName, p?.lastName, d?.firstName, d?.lastName]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    })
  }, [appointments, query, pMap, dMap, statusFilter])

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
  const openDetails = (a) => { setSelected(a); setOpened(true) }
  const closeDetails = () => { setOpened(false); setSelected(null) }

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  const confirmDelete = (id) => {
    modals.openConfirmModal({
      title: 'Delete appointment',
      children: 'Are you sure you want to delete this appointment?',
      labels: { confirm: 'Delete', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: () => deleteAppointment(id),
    })
  }

  return (
    <Paper p="md" radius="md" withBorder>
      <Group justify="space-between" align="center" wrap="wrap" mb="md">
        <Title order={2}>Appointments</Title>
        <Group>
          <Button size="sm" variant="subtle" leftSection={<IconDownload size={16} />} onClick={async () => {
            const { exportToCsv } = await import('../utils/csv.js')
            exportToCsv('appointments.csv', sorted, [
              { key: 'datetime', label: 'When' },
              { key: 'patientId', label: 'Patient', map: (a) => (pMap[a.patientId] ? `${pMap[a.patientId].lastName}, ${pMap[a.patientId].firstName}` : a.patientId) },
              { key: 'doctorId', label: 'Doctor', map: (a) => (dMap[a.doctorId] ? `${dMap[a.doctorId].lastName}, ${dMap[a.doctorId].firstName}` : a.doctorId) },
              { key: 'reason', label: 'Reason' },
              { key: 'status', label: 'Status' },
            ])
          }}>Export</Button>
          <TextInput placeholder="Search appointments..." value={query} onChange={(e) => { setQuery(e.currentTarget.value); setPage(1) }} />
          <Select
            data={[{ value: 'all', label: 'All statuses' }, { value: 'Scheduled', label: 'Scheduled' }, { value: 'Completed', label: 'Completed' }, { value: 'Cancelled', label: 'Cancelled' }]}
            value={statusFilter}
            onChange={(v) => { setStatusFilter(v ?? 'all'); setPage(1) }}
            allowDeselect={false}
          />
          <Select data={[{ value: '5', label: '5/page' }, { value: '10', label: '10/page' }, { value: '20', label: '20/page' }, { value: '50', label: '50/page' }]} value={String(pageSize)} onChange={(v) => { const n = Number(v ?? 10); setPageSize(n); setPage(1) }} allowDeselect={false} />
          <Button component={Link} to="/appointments/new" size="sm" leftSection={<IconPlus size={16} />}>Create</Button>
        </Group>
      </Group>

      {appointments.length === 0 ? (
        <Center mih={200}>
          <Stack align="center" gap="xs">
            <IconCalendarEvent size={40} style={{ opacity: 0.5 }} />
            <Text c="dimmed">No appointments yet.</Text>
            <Button component={Link} to="/appointments/new" size="sm" leftSection={<IconPlus size={16} />}>Create</Button>
          </Stack>
        </Center>
      ) : (
        <>
          <Table highlightOnHover withTableBorder withColumnBorders stickyHeader stickyHeaderOffset={0}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th onClick={() => toggleSort('datetime')} style={{ cursor: 'pointer' }}>When {sortKey==='datetime' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th onClick={() => toggleSort('patientId')} style={{ cursor: 'pointer' }}>Patient</Table.Th>
                <Table.Th onClick={() => toggleSort('doctorId')} style={{ cursor: 'pointer' }}>Doctor</Table.Th>
                <Table.Th>Reason</Table.Th>
                <Table.Th onClick={() => toggleSort('status')} style={{ cursor: 'pointer' }}>Status {sortKey==='status' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map((a) => (
                <Table.Tr key={a.id}>
                  <Table.Td>{dayjs(a.datetime).format('YYYY-MM-DD HH:mm')}</Table.Td>
                  <Table.Td>{pMap[a.patientId] ? `${pMap[a.patientId].lastName}, ${pMap[a.patientId].firstName}` : a.patientId}</Table.Td>
                  <Table.Td>{dMap[a.doctorId] ? `${dMap[a.doctorId].lastName}, ${dMap[a.doctorId].firstName}` : a.doctorId}</Table.Td>
                  <Table.Td>{a.reason}</Table.Td>
                  <Table.Td>{a.status}</Table.Td>
                  <Table.Td style={{ textAlign: 'right' }}>
                    <Group justify="right" gap="xs">
                      <Button size="xs" variant="subtle" onClick={() => openDetails(a)}>View</Button>
                      <Button size="xs" variant="light" onClick={() => navigate(`/appointments/${a.id}/edit`)}>Edit</Button>
                      <Button size="xs" color="red" variant="light" onClick={() => confirmDelete(a.id)}>Delete</Button>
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

      <DetailsDrawer opened={opened} onClose={closeDetails} title={selected ? dayjs(selected.datetime).format('YYYY-MM-DD HH:mm') : 'Details'}>
        {selected && (
          <Table withRowBorders={false} withColumnBorders={false}>
            <Table.Tbody>
              <Table.Tr><Table.Th>When</Table.Th><Table.Td>{dayjs(selected.datetime).format('YYYY-MM-DD HH:mm')}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Patient</Table.Th><Table.Td>{pMap[selected.patientId] ? `${pMap[selected.patientId].lastName}, ${pMap[selected.patientId].firstName}` : selected.patientId}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Doctor</Table.Th><Table.Td>{dMap[selected.doctorId] ? `${dMap[selected.doctorId].lastName}, ${dMap[selected.doctorId].firstName}` : selected.doctorId}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Status</Table.Th><Table.Td>{selected.status}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Reason</Table.Th><Table.Td>{selected.reason}</Table.Td></Table.Tr>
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

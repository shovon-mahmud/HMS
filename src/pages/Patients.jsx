import { Link, useNavigate } from 'react-router-dom'
import { usePatients } from '../contexts/PatientsContext.jsx'
import { useMemo, useState } from 'react'
import { Table, TextInput, Select, Button, Group, Pagination, Title, Paper, Center, Stack, Text } from '@mantine/core'
import DetailsDrawer from '../components/DetailsDrawer.jsx'
import dayjs from 'dayjs'
import { modals } from '@mantine/modals'
import { IconPlus, IconUsers, IconDownload } from '@tabler/icons-react'

export default function Patients() {
  const { patients, deletePatient } = usePatients()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [sortKey, setSortKey] = useState('id')
  const [sortDir, setSortDir] = useState('asc')
  const [genderFilter, setGenderFilter] = useState('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = patients
    if (genderFilter !== 'all') {
      list = list.filter((p) => (p.gender || 'Other') === genderFilter)
    }
    if (!q) return list
    return list.filter((p) => {
      return [p.firstName, p.lastName, p.phone, p.email, p.medicalRecordNumber]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    })
  }, [patients, query, genderFilter])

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
  const openDetails = (p) => { setSelected(p); setOpened(true) }
  const closeDetails = () => { setOpened(false); setSelected(null) }

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const confirmDelete = (id) => {
    modals.openConfirmModal({
      title: 'Delete patient',
      children: 'Are you sure you want to delete this patient? This action cannot be undone.',
      labels: { confirm: 'Delete', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: () => deletePatient(id),
    })
  }

  return (
    <Paper p="md" radius="md" withBorder>
      <Group justify="space-between" align="center" wrap="wrap" mb="md">
        <Title order={2}>Patients</Title>
        <Group>
<Button size="sm" variant="subtle" leftSection={<IconDownload size={16} />} onClick={async () => {
            const { exportToCsv } = await import('../utils/csv.js')
            exportToCsv('patients.csv', sorted, [
              { key: 'id', label: 'ID' },
              { key: 'lastName', label: 'Last Name' },
              { key: 'firstName', label: 'First Name' },
              { key: 'dateOfBirth', label: 'DOB' },
              { key: 'gender', label: 'Gender' },
              { key: 'phone', label: 'Phone' },
              { key: 'email', label: 'Email' },
              { key: 'medicalRecordNumber', label: 'MRN' },
            ])
          }}>Export</Button>
          <TextInput
            placeholder="Search patients..."
            value={query}
            onChange={(e) => { setQuery(e.currentTarget.value); setPage(1) }}
          />
          <Select
            data={[{ value: 'all', label: 'All genders' }, { value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }, { value: 'Other', label: 'Other' }]}
            value={genderFilter}
            onChange={(v) => { setGenderFilter(v ?? 'all'); setPage(1) }}
            allowDeselect={false}
          />
          <Select
            data={[{ value: '5', label: '5/page' }, { value: '10', label: '10/page' }, { value: '20', label: '20/page' }, { value: '50', label: '50/page' }]}
            value={String(pageSize)}
            onChange={(v) => { const n = Number(v ?? 10); setPageSize(n); setPage(1) }}
            allowDeselect={false}
          />
          <Button component={Link} to="/patients/new" size="sm" leftSection={<IconPlus size={16} />}>Create</Button>
        </Group>
      </Group>

      {patients.length === 0 ? (
        <Center mih={200}>
          <Stack align="center" gap="xs">
            <IconUsers size={40} style={{ opacity: 0.5 }} />
            <Text c="dimmed">No patients yet.</Text>
            <Button component={Link} to="/patients/new" size="sm" leftSection={<IconPlus size={16} />}>Create</Button>
          </Stack>
        </Center>
      ) : (
        <>
          <Table highlightOnHover withTableBorder withColumnBorders stickyHeader stickyHeaderOffset={0}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th onClick={() => toggleSort('id')} style={{ cursor: 'pointer' }}>ID {sortKey==='id' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th onClick={() => toggleSort('lastName')} style={{ cursor: 'pointer' }}>Name {sortKey==='lastName' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th onClick={() => toggleSort('dateOfBirth')} style={{ cursor: 'pointer' }}>DOB {sortKey==='dateOfBirth' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th onClick={() => toggleSort('phone')} style={{ cursor: 'pointer' }}>Phone {sortKey==='phone' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th onClick={() => toggleSort('medicalRecordNumber')} style={{ cursor: 'pointer' }}>MRN {sortKey==='medicalRecordNumber' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map((p) => (
                <Table.Tr key={p.id}>
                  <Table.Td>{p.id}</Table.Td>
                  <Table.Td>{p.lastName}, {p.firstName}</Table.Td>
                  <Table.Td>{p.dateOfBirth}</Table.Td>
                  <Table.Td>{p.phone}</Table.Td>
                  <Table.Td>{p.medicalRecordNumber}</Table.Td>
                  <Table.Td style={{ textAlign: 'right' }}>
                    <Group justify="right" gap="xs">
                      <Button size="xs" variant="subtle" onClick={() => openDetails(p)}>View</Button>
                      <Button size="xs" variant="light" onClick={() => navigate(`/patients/${p.id}/edit`)}>Edit</Button>
                      <Button size="xs" color="red" variant="light" onClick={() => confirmDelete(p.id)}>Delete</Button>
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

      <DetailsDrawer opened={opened} onClose={closeDetails} title={selected ? `${selected.lastName}, ${selected.firstName}` : 'Details'}>
        {selected && (
          <Table withRowBorders={false} withColumnBorders={false}>
            <Table.Tbody>
              <Table.Tr><Table.Th>ID</Table.Th><Table.Td>{selected.id}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>DOB</Table.Th><Table.Td>{selected.dateOfBirth}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Gender</Table.Th><Table.Td>{selected.gender}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Phone</Table.Th><Table.Td>{selected.phone}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Email</Table.Th><Table.Td>{selected.email}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Address</Table.Th><Table.Td>{selected.address}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>MRN</Table.Th><Table.Td>{selected.medicalRecordNumber}</Table.Td></Table.Tr>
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

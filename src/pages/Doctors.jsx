import { Link, useNavigate } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { useDoctors } from '../contexts/DoctorsContext.jsx'
import { Table, TextInput, Select, Button, Group, Pagination, Title, Paper, Center, Stack, Text } from '@mantine/core'
import DetailsDrawer from '../components/DetailsDrawer.jsx'
import dayjs from 'dayjs'
import { modals } from '@mantine/modals'
import { IconPlus, IconStethoscope, IconDownload } from '@tabler/icons-react'

export default function Doctors() {
  const { doctors, deleteDoctor } = useDoctors()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [sortKey, setSortKey] = useState('id')
  const [sortDir, setSortDir] = useState('asc')
  const [specialtyFilter, setSpecialtyFilter] = useState('all')

  const specialties = useMemo(() => Array.from(new Set(doctors.map((d) => d.specialty).filter(Boolean))), [doctors])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = doctors
    if (specialtyFilter !== 'all') {
      list = list.filter((d) => d.specialty === specialtyFilter)
    }
    if (!q) return list
    return list.filter((d) => [d.firstName, d.lastName, d.specialty, d.phone, d.email, d.licenseNumber]
      .filter(Boolean).some((v) => String(v).toLowerCase().includes(q)))
  }, [doctors, query, specialtyFilter])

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
  const openDetails = (d) => { setSelected(d); setOpened(true) }
  const closeDetails = () => { setOpened(false); setSelected(null) }

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  const confirmDelete = (id) => {
    modals.openConfirmModal({
      title: 'Delete doctor',
      children: 'Are you sure you want to delete this doctor? This action cannot be undone.',
      labels: { confirm: 'Delete', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: () => deleteDoctor(id),
    })
  }

  return (
    <Paper p="md" radius="md" withBorder>
      <Group justify="space-between" align="center" wrap="wrap" mb="md">
        <Title order={2}>Doctors</Title>
        <Group>
          <Button size="sm" variant="subtle" leftSection={<IconDownload size={16} />} onClick={async () => {
            const { exportToCsv } = await import('../utils/csv.js')
            exportToCsv('doctors.csv', sorted, [
              { key: 'id', label: 'ID' },
              { key: 'lastName', label: 'Last Name' },
              { key: 'firstName', label: 'First Name' },
              { key: 'specialty', label: 'Specialty' },
              { key: 'phone', label: 'Phone' },
              { key: 'email', label: 'Email' },
              { key: 'licenseNumber', label: 'License' },
            ])
          }}>Export</Button>
          <TextInput placeholder="Search doctors..." value={query} onChange={(e) => { setQuery(e.currentTarget.value); setPage(1) }} />
          <Select
            data={[{ value: 'all', label: 'All specialties' }, ...specialties.map((s) => ({ value: s, label: s }))]}
            value={specialtyFilter}
            onChange={(v) => { setSpecialtyFilter(v ?? 'all'); setPage(1) }}
            allowDeselect={false}
          />
          <Select data={[{ value: '5', label: '5/page' }, { value: '10', label: '10/page' }, { value: '20', label: '20/page' }, { value: '50', label: '50/page' }]} value={String(pageSize)} onChange={(v) => { const n = Number(v ?? 10); setPageSize(n); setPage(1) }} allowDeselect={false} />
          <Button component={Link} to="/doctors/new" size="sm" leftSection={<IconPlus size={16} />}>Create</Button>
        </Group>
      </Group>

      {doctors.length === 0 ? (
        <Center mih={200}>
          <Stack align="center" gap="xs">
            <IconStethoscope size={40} style={{ opacity: 0.5 }} />
            <Text c="dimmed">No doctors yet.</Text>
            <Button component={Link} to="/doctors/new" size="sm" leftSection={<IconPlus size={16} />}>Create</Button>
          </Stack>
        </Center>
      ) : (
        <>
          <Table highlightOnHover withTableBorder withColumnBorders stickyHeader stickyHeaderOffset={0}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th onClick={() => toggleSort('id')} style={{ cursor: 'pointer' }}>ID {sortKey==='id' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th onClick={() => toggleSort('lastName')} style={{ cursor: 'pointer' }}>Name {sortKey==='lastName' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th onClick={() => toggleSort('specialty')} style={{ cursor: 'pointer' }}>Specialty {sortKey==='specialty' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th onClick={() => toggleSort('phone')} style={{ cursor: 'pointer' }}>Phone {sortKey==='phone' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th onClick={() => toggleSort('licenseNumber')} style={{ cursor: 'pointer' }}>License {sortKey==='licenseNumber' ? (sortDir==='asc' ? '▲' : '▼') : ''}</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map((d) => (
                <Table.Tr key={d.id}>
                  <Table.Td>{d.id}</Table.Td>
                  <Table.Td>{d.lastName}, {d.firstName}</Table.Td>
                  <Table.Td>{d.specialty}</Table.Td>
                  <Table.Td>{d.phone}</Table.Td>
                  <Table.Td>{d.licenseNumber}</Table.Td>
                  <Table.Td style={{ textAlign: 'right' }}>
                    <Group justify="right" gap="xs">
                      <Button size="xs" variant="subtle" onClick={() => openDetails(d)}>View</Button>
                      <Button size="xs" variant="light" onClick={() => navigate(`/doctors/${d.id}/edit`)}>Edit</Button>
                      <Button size="xs" color="red" variant="light" onClick={() => confirmDelete(d.id)}>Delete</Button>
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
              <Table.Tr><Table.Th>Specialty</Table.Th><Table.Td>{selected.specialty}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Department</Table.Th><Table.Td>{selected.department}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Phone</Table.Th><Table.Td>{selected.phone}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>Email</Table.Th><Table.Td>{selected.email}</Table.Td></Table.Tr>
              <Table.Tr><Table.Th>License</Table.Th><Table.Td>{selected.licenseNumber}</Table.Td></Table.Tr>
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

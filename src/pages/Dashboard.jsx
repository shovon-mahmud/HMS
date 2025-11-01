import { Card, Grid, Group, Title, Text, Button, Table } from '@mantine/core'
import { Link } from 'react-router-dom'
import { usePatients } from '../contexts/PatientsContext.jsx'
import { useDoctors } from '../contexts/DoctorsContext.jsx'
import { useAppointments } from '../contexts/AppointmentsContext.jsx'
import { useBilling } from '../contexts/BillingContext.jsx'
import { IconUsers, IconStethoscope, IconCalendarEvent, IconCurrencyDollar } from '@tabler/icons-react'
import dayjs from 'dayjs'

export default function Dashboard() {
  const { patients } = usePatients()
  const { doctors } = useDoctors()
  const { appointments } = useAppointments()
  const { bills } = useBilling()

  const upcoming = appointments
    .filter((a) => dayjs(a.datetime).isAfter(dayjs()))
    .sort((a, b) => (a.datetime < b.datetime ? -1 : 1))
    .slice(0, 5)

  const pMap = Object.fromEntries(patients.map((p) => [p.id, p]))
  const dMap = Object.fromEntries(doctors.map((d) => [d.id, d]))

  const totalRevenue = bills.reduce((sum, b) => sum + (Number(b.amount) || 0), 0)
  const unpaidRevenue = bills.filter((b) => b.status !== 'Paid').reduce((sum, b) => sum + (Number(b.amount) || 0), 0)

  return (
    <>
      <Title order={2} mb="md">Dashboard</Title>
      <Grid gutter="md">
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card withBorder>
            <Group justify="space-between" align="center">
              <Group gap={8}>
                <IconUsers size={18} />
                <Text size="sm" c="dimmed">Patients</Text>
              </Group>
              <Button size="xs" variant="light" component={Link} to="/patients">View</Button>
            </Group>
            <Title order={2} mt="xs">{patients.length}</Title>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card withBorder>
            <Group justify="space-between" align="center">
              <Group gap={8}>
                <IconStethoscope size={18} />
                <Text size="sm" c="dimmed">Doctors</Text>
              </Group>
              <Button size="xs" variant="light" component={Link} to="/doctors">View</Button>
            </Group>
            <Title order={2} mt="xs">{doctors.length}</Title>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card withBorder>
            <Group justify="space-between" align="center">
              <Group gap={8}>
                <IconCalendarEvent size={18} />
                <Text size="sm" c="dimmed">Upcoming Appointments</Text>
              </Group>
              <Button size="xs" variant="light" component={Link} to="/appointments">View</Button>
            </Group>
            <Title order={2} mt="xs">{upcoming.length}</Title>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card withBorder>
            <Group justify="space-between" align="center">
              <Group gap={8}>
                <IconCurrencyDollar size={18} />
                <Text size="sm" c="dimmed">Revenue (total / unpaid)</Text>
              </Group>
            </Group>
            <Group justify="space-between" align="end" mt="xs">
              <Title order={3}>${totalRevenue.toFixed(0)}</Title>
              <Text c="yellow.4">${unpaidRevenue.toFixed(0)} unpaid</Text>
            </Group>
          </Card>
        </Grid.Col>
      </Grid>

      <Card withBorder mt="lg">
        <Group justify="space-between" mb="sm">
          <Title order={3}>Next appointments</Title>
          <Button size="xs" variant="light" component={Link} to="/appointments/new">New appointment</Button>
        </Group>
        {upcoming.length === 0 ? (
          <Text c="dimmed">No upcoming appointments.</Text>
        ) : (
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>When</Table.Th>
                <Table.Th>Patient</Table.Th>
                <Table.Th>Doctor</Table.Th>
                <Table.Th>Reason</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {upcoming.map((a) => (
                <Table.Tr key={a.id}>
                  <Table.Td>{dayjs(a.datetime).format('YYYY-MM-DD HH:mm')}</Table.Td>
                  <Table.Td>{pMap[a.patientId] ? `${pMap[a.patientId].lastName}, ${pMap[a.patientId].firstName}` : `#${a.patientId}`}</Table.Td>
                  <Table.Td>{dMap[a.doctorId] ? `${dMap[a.doctorId].lastName}, ${dMap[a.doctorId].firstName}` : `#${a.doctorId}`}</Table.Td>
                  <Table.Td>{a.reason}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Card>
    </>
  )
}

import { NavLink, Outlet } from 'react-router-dom'
import ErrorBoundary from '../components/ErrorBoundary.jsx'
import { AppShell, Container, Group, Anchor, Title } from '@mantine/core'
import { IconCalendarEvent, IconLayoutDashboard, IconReceipt, IconStethoscope, IconUsers } from '@tabler/icons-react'
import ThemeToggle from '../components/ThemeToggle.jsx'

function LinkItem({ to, children, end, icon: Icon }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => (isActive ? 'active' : undefined)}
      style={{ textDecoration: 'none' }}
    >
      {({ isActive }) => (
        <Anchor component="span" c={isActive ? 'blue.4' : 'gray.0'} fw={isActive ? 700 : 500}>
          <Group gap={6} align="center">
            {Icon ? <Icon size={16} /> : null}
            {children}
          </Group>
        </Anchor>
      )}
    </NavLink>
  )
}

export default function MainLayout() {
  return (
    <AppShell header={{ height: 60 }}>
      <AppShell.Header>
        <Container size="lg" h="100%">
          <Group h="100%" justify="space-between">
            <Title order={4} m={0}>Hospital Management</Title>
            <Group gap="md">
              <LinkItem to="/" end icon={IconLayoutDashboard}>Dashboard</LinkItem>
              <LinkItem to="/patients" icon={IconUsers}>Patients</LinkItem>
              <LinkItem to="/doctors" icon={IconStethoscope}>Doctors</LinkItem>
              <LinkItem to="/appointments" icon={IconCalendarEvent}>Appointments</LinkItem>
              <LinkItem to="/billing" icon={IconReceipt}>Billing</LinkItem>
              <ThemeToggle />
            </Group>
          </Group>
        </Container>
      </AppShell.Header>

      <AppShell.Main>
        <Container size="lg" py="md">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </Container>
      </AppShell.Main>
    </AppShell>
  )
}

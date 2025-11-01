import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './App.css'
import MainLayout from './layouts/MainLayout.jsx'
import { PatientsProvider } from './contexts/PatientsContext.jsx'
import { DoctorsProvider } from './contexts/DoctorsContext.jsx'
import { AppointmentsProvider } from './contexts/AppointmentsContext.jsx'
import { BillingProvider } from './contexts/BillingContext.jsx'

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const Patients = lazy(() => import('./pages/Patients.jsx'))
const PatientNew = lazy(() => import('./pages/PatientNew.jsx'))
const PatientEdit = lazy(() => import('./pages/PatientEdit.jsx'))
const Doctors = lazy(() => import('./pages/Doctors.jsx'))
const DoctorNew = lazy(() => import('./pages/DoctorNew.jsx'))
const DoctorEdit = lazy(() => import('./pages/DoctorEdit.jsx'))
const Appointments = lazy(() => import('./pages/Appointments.jsx'))
const AppointmentNew = lazy(() => import('./pages/AppointmentNew.jsx'))
const AppointmentEdit = lazy(() => import('./pages/AppointmentEdit.jsx'))
const Billing = lazy(() => import('./pages/Billing.jsx'))
const BillNew = lazy(() => import('./pages/BillNew.jsx'))
const BillEdit = lazy(() => import('./pages/BillEdit.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

function App() {
  return (
    <BrowserRouter>
      <PatientsProvider>
        <DoctorsProvider>
          <AppointmentsProvider>
            <BillingProvider>
              <Suspense fallback={<div className="main"><p>Loading…</p></div>}>
                <Routes>
                  <Route element={<MainLayout />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/patients" element={<Patients />} />
                    <Route path="/patients/new" element={<PatientNew />} />
                    <Route path="/patients/:id/edit" element={<PatientEdit />} />

                    <Route path="/doctors" element={<Doctors />} />
                    <Route path="/doctors/new" element={<DoctorNew />} />
                    <Route path="/doctors/:id/edit" element={<DoctorEdit />} />

                    <Route path="/appointments" element={<Appointments />} />
                    <Route path="/appointments/new" element={<AppointmentNew />} />
                    <Route path="/appointments/:id/edit" element={<AppointmentEdit />} />

                    <Route path="/billing" element={<Billing />} />
                    <Route path="/billing/new" element={<BillNew />} />
                    <Route path="/billing/:id/edit" element={<BillEdit />} />

                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </Suspense>
            </BillingProvider>
          </AppointmentsProvider>
        </DoctorsProvider>
      </PatientsProvider>
    </BrowserRouter>
  )
}

export default App

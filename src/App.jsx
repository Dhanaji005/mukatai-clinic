import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HospitalProvider, useHospital } from './context/HospitalContext';
import LoginPage from './pages/LoginPage';
import PrescriptionRecordsPage from './pages/PrescriptionRecordsPage';
import InvestigationsPage from './pages/InvestigationsPage';
import BeforeAfterPhotosPage from './pages/BeforeAfterPhotosPage';

import ReceptionLayout from './pages/reception/ReceptionLayout';
import ReceptionOverview from './pages/reception/ReceptionOverview';
import NewPatientPage from './pages/reception/NewPatientPage';
import PatientListPage from './pages/reception/PatientListPage';
import WaitingListPage from './pages/reception/WaitingListPage';
import PaymentsPage from './pages/reception/PaymentsPage';

import DoctorLayout from './pages/doctor/DoctorLayout';
import DoctorOverview from './pages/doctor/DoctorOverview';
import LiveWaitingListPage from './pages/doctor/LiveWaitingListPage';
import PatientHistoryPage from './pages/doctor/PatientHistoryPage';
import PrescriptionBuilderPage from './pages/doctor/PrescriptionBuilderPage';
import MedicineManagementPage from './pages/doctor/MedicineManagementPage';

function ProtectedRoute({ allowedRole, children }) {
  const { auth } = useHospital();
  if (!auth) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRole && auth.role !== allowedRole) {
    return (
      <Navigate
        to={auth.role === 'reception' ? '/reception' : '/doctor'}
        replace
      />
    );
  }
  return children;
}

function RootRedirect() {
  const { auth } = useHospital();
  if (!auth) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={auth.role === 'reception' ? '/reception' : '/doctor'}
      replace
    />
  );
}

export default function App() {
  return (
    <HospitalProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Reception Dashboard Routes */}
          <Route
            path="/reception"
            element={
              <ProtectedRoute allowedRole="reception">
                <ReceptionLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ReceptionOverview />} />
            <Route path="new-patient" element={<NewPatientPage />} />
            <Route
              path="patients"
              element={
                <PatientListPage
                  categoryFilter="ALL"
                  title="Patient List"
                  subtitle="All registered New and Old patients."
                />
              }
            />
            <Route path="waiting-list" element={<WaitingListPage />} />
            <Route
              path="opd-patients"
              element={
                <PatientListPage
                  categoryFilter="New Patient"
                  title="New Patients"
                  subtitle="First-time registered patients."
                />
              }
            />
            <Route
              path="regular-patients"
              element={
                <PatientListPage
                  categoryFilter="Old Patient"
                  title="Old Patients"
                  subtitle="Returning and follow-up patients."
                />
              }
            />
            <Route path="photos" element={<BeforeAfterPhotosPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="investigations" element={<InvestigationsPage />} />
            <Route path="prescriptions" element={<PrescriptionRecordsPage />} />
          </Route>

          {/* Doctor Dashboard Routes */}
          <Route
            path="/doctor"
            element={
              <ProtectedRoute allowedRole="doctor">
                <DoctorLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DoctorOverview />} />
            <Route path="waiting-list" element={<LiveWaitingListPage />} />
            <Route path="patient-history" element={<PatientHistoryPage />} />
            <Route path="photos" element={<BeforeAfterPhotosPage />} />
            <Route
              path="prescription-builder"
              element={<PrescriptionBuilderPage />}
            />
            <Route path="investigations" element={<InvestigationsPage />} />
            <Route path="medicines" element={<MedicineManagementPage />} />
            <Route path="prescriptions" element={<PrescriptionRecordsPage />} />
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </HospitalProvider>
  );
}

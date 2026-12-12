import { Outlet } from 'react-router-dom';
import {
  Camera,
  Clock,
  CreditCard,
  FileText,
  FlaskConical,
  LayoutDashboard,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import SidebarLayout from '../../components/SidebarLayout';
import { useHospital } from '../../context/HospitalContext';

export default function ReceptionLayout() {
  const { waitingList } = useHospital();
  const waitingCount = waitingList.filter((w) => w.status === 'Waiting').length;

  const navItems = [
    { to: '/reception', label: 'Dashboard', icon: LayoutDashboard, end: true },
    {
      to: '/reception/new-patient',
      label: 'Patient Registration',
      icon: UserPlus,
    },
    { to: '/reception/patients', label: 'Patient List', icon: Users },
    {
      to: '/reception/waiting-list',
      label: 'Waiting List',
      icon: Clock,
      badge: waitingCount,
    },
    {
      to: '/reception/opd-patients',
      label: 'New Patients',
      icon: UserPlus,
    },
    {
      to: '/reception/regular-patients',
      label: 'Old Patients',
      icon: UserCheck,
    },
    {
      to: '/reception/photos',
      label: 'Before / After Photos',
      icon: Camera,
    },
    { to: '/reception/payments', label: 'Payments', icon: CreditCard },
    {
      to: '/reception/investigations',
      label: 'Investigations',
      icon: FlaskConical,
    },
    {
      to: '/reception/prescriptions',
      label: 'Prescription Records',
      icon: FileText,
    },
  ];

  return (
    <SidebarLayout roleLabel="Reception Desk" navItems={navItems}>
      <Outlet />
    </SidebarLayout>
  );
}

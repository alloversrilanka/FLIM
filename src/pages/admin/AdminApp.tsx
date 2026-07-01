import { useAdminStore } from '../../store/adminStore';
import RoleSelect from './RoleSelect';
import Dashboard from './Dashboard';

export default function AdminApp() {
  const role = useAdminStore((s) => s.role);
  return role ? <Dashboard /> : <RoleSelect />;
}

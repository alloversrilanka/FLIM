import { Navigate, Route, Routes } from 'react-router-dom';
import { Home as HomeIcon, Wallet as WalletIcon, Receipt, User } from 'lucide-react';
import PhoneFrame from '../../components/PhoneFrame';
import BottomNav from '../../components/BottomNav';
import { useCitizenStore } from '../../store/citizenStore';
import { useTranslation } from '../../i18n';
import Login from './Login';
import Home from './Home';
import Wallet from './Wallet';
import CredentialDetail from './CredentialDetail';
import Fines from './Fines';
import Profile from './Profile';
import Notifications from './Notifications';
import MiniAppStub from './MiniAppStub';

function Shell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const items = [
    { to: '/citizen/home', label: t('modules'), icon: HomeIcon },
    { to: '/citizen/wallet', label: t('wallet'), icon: WalletIcon },
    { to: '/citizen/fines', label: t('fines'), icon: Receipt },
    { to: '/citizen/profile', label: t('profile'), icon: User },
  ];
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
      <BottomNav items={items} />
    </div>
  );
}

export default function CitizenApp() {
  const loggedIn = useCitizenStore((s) => s.auth.loggedIn);

  return (
    <PhoneFrame label="Citizen App">
      <Routes>
        <Route path="login" element={<Login />} />
        <Route
          path="home"
          element={loggedIn ? <Shell><Home /></Shell> : <Navigate to="/citizen/login" replace />}
        />
        <Route
          path="wallet"
          element={loggedIn ? <Shell><Wallet /></Shell> : <Navigate to="/citizen/login" replace />}
        />
        <Route
          path="credential/:id"
          element={loggedIn ? <CredentialDetail /> : <Navigate to="/citizen/login" replace />}
        />
        <Route
          path="fines"
          element={loggedIn ? <Shell><Fines /></Shell> : <Navigate to="/citizen/login" replace />}
        />
        <Route
          path="profile"
          element={loggedIn ? <Shell><Profile /></Shell> : <Navigate to="/citizen/login" replace />}
        />
        <Route
          path="notifications"
          element={loggedIn ? <Notifications /> : <Navigate to="/citizen/login" replace />}
        />
        <Route
          path="mini-app"
          element={loggedIn ? <MiniAppStub /> : <Navigate to="/citizen/login" replace />}
        />
        <Route path="*" element={<Navigate to={loggedIn ? '/citizen/home' : '/citizen/login'} replace />} />
      </Routes>
    </PhoneFrame>
  );
}

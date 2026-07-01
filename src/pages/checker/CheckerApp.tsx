import { Navigate, Route, Routes } from 'react-router-dom';
import PhoneFrame from '../../components/PhoneFrame';
import Scan from './Scan';
import VerificationResult from './VerificationResult';
import IssueFine from './IssueFine';

export default function CheckerApp() {
  return (
    <PhoneFrame label="Checker App (Police)">
      <Routes>
        <Route path="scan" element={<Scan />} />
        <Route path="result" element={<VerificationResult />} />
        <Route path="issue-fine" element={<IssueFine />} />
        <Route path="*" element={<Navigate to="/checker/scan" replace />} />
      </Routes>
    </PhoneFrame>
  );
}

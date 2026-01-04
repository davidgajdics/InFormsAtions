import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './loginPage';
import Register from './Register';
import Dashboard from './Dashboard';
import Settings from './Settings/settings';
import { CssBaseline } from '@mui/material';

export default function App() {
  return (
    <>
      <CssBaseline />
      <Routes>

        <Route path="/" element={<LoginPage />} />
        
        <Route path="/register" element={<Register />} />
        
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/settings" element={<Settings />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>



    </>
  );
}
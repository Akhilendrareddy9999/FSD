import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './main.css'
import Landing from './components/common/landing';
import SignIn from './components/common/signin';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import PaymentDetails from './components/PaymentDetails';

const root = document.getElementById('root');
createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile onBack={() => window.history.back()} />} />
        <Route path="/payment-details" element={<PaymentDetails />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);




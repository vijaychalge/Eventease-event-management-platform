import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { Navbar } from './components/layout/Navbar.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { EnquiryModal } from './components/common/EnquiryModal.jsx';

import { Home } from './pages/Home.jsx';
import { Services } from './pages/Services.jsx';
import { Packages } from './pages/Packages.jsx';
import { Gallery } from './pages/Gallery.jsx';
import { About } from './pages/About.jsx';
import { Contact } from './pages/Contact.jsx';
import { AdminLogin } from './pages/admin/AdminLogin.jsx';
import { AdminDashboard } from './pages/admin/AdminDashboard.jsx';

export function App() {
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquiryEventType, setEnquiryEventType] = useState('');
  const [enquiryPackage, setEnquiryPackage] = useState('');

  const handleOpenEnquiry = (eventType = '', packageName = '') => {
    setEnquiryEventType(eventType || 'Weddings');
    setEnquiryPackage(packageName || 'Gold Elegance');
    setIsEnquiryOpen(true);
  };

  const handleCloseEnquiry = () => {
    setIsEnquiryOpen(false);
  };

  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-[#0A0D14] text-slate-100 font-sans selection:bg-[#C5A059] selection:text-slate-950">
            <Navbar onOpenEnquiry={() => handleOpenEnquiry('Weddings', 'Gold Elegance')} />

            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home onOpenEnquiry={handleOpenEnquiry} />} />
                <Route path="/services" element={<Services onOpenEnquiry={handleOpenEnquiry} />} />
                <Route path="/packages" element={<Packages onOpenEnquiry={handleOpenEnquiry} />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/about" element={<About onOpenEnquiry={handleOpenEnquiry} />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
              </Routes>
            </main>

            <Footer />

            <EnquiryModal
              isOpen={isEnquiryOpen}
              onClose={handleCloseEnquiry}
              initialEventType={enquiryEventType}
              initialPackage={enquiryPackage}
            />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;

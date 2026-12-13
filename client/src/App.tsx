import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/layout/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { InstallPrompt } from './components/InstallPrompt';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

import { MyBookings } from './pages/MyBookings';
import { JetBrowse } from './pages/JetBrowse';
import { JetBooking } from './pages/JetBooking';
import { Helicopters } from './pages/Helicopters';
import { HelicopterBooking } from './pages/HelicopterBooking';
import { Vehicles } from './pages/Vehicles';
import { VehicleBooking } from './pages/VehicleBooking';
import { Freight } from './pages/Freight';
import { Pickups } from './pages/Pickups';
import { Dashboard } from './pages/Dashboard';
import { Admin } from './pages/Admin';
import { FooterInfoPage } from './pages/FooterInfo';
import { B2BShop } from './pages/B2BShop';
import { ProductDetail } from './pages/ProductDetail';
import { TradeInquiry } from './pages/TradeInquiry';
import { Suppliers } from './pages/Suppliers';
import AnniversarySlideshow from './slide/AnniversarySlideshow';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-gray-50">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/jets" element={<JetBrowse />} />
              <Route path="/jets/:id/book" element={<JetBooking />} />
              <Route path="/helicopters" element={<Helicopters />} />
              <Route path="/helicopters/:id/book" element={<HelicopterBooking />} />
              <Route path="/vehicles" element={<Vehicles />} />
              <Route path="/vehicles/:id/book" element={<VehicleBooking />} />
              <Route path="/freight" element={<ProtectedRoute><Freight /></ProtectedRoute>} />
              <Route path="/pickups" element={<ProtectedRoute><Pickups /></ProtectedRoute>} />
              <Route path="/b2b-shop" element={<B2BShop />} />
              <Route path="/b2b-shop/rfq" element={<TradeInquiry />} />
              <Route path="/b2b-shop/suppliers" element={<Suppliers />} />
              <Route path="/b2b-shop/:id" element={<ProductDetail />} />
              <Route path="/bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
              <Route path="/about" element={<FooterInfoPage page="about" />} />
              <Route path="/help" element={<FooterInfoPage page="help" />} />
              <Route path="/terms" element={<FooterInfoPage page="terms" />} />
              <Route path="/privacy" element={<FooterInfoPage page="privacy" />} />
              <Route path="/careers" element={<FooterInfoPage page="careers" />} />
              <Route path="/contact" element={<FooterInfoPage page="contact" />} />
              <Route path="/support" element={<FooterInfoPage page="support" />} />
              <Route path="/faq" element={<FooterInfoPage page="faq" />} />
              <Route path="/status" element={<FooterInfoPage page="status" />} />
              <Route path="*" element={
                <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
                  <h1 className="text-3xl font-bold text-gray-900">Page not found</h1>
                  <p className="mt-2 text-gray-600">The page you requested does not exist.</p>
                  <Link to="/" className="btn-primary mt-6">Back to home</Link>
                </div>
              } />
            </Routes>
          </main>
          <Footer />
          <InstallPrompt />
          <AnniversarySlideshow />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

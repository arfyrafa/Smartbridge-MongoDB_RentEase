import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CurrencyProvider } from './context/CurrencyContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Toast from './modules/common/Toast';
import Home from './modules/common/Home';
import Login from './modules/common/Login';
import Register from './modules/common/Register';
import ForgotPassword from './modules/common/ForgotPassword';
import ResetPassword from './modules/common/ResetPassword';
import NotFound from './modules/common/NotFound';
import RenterHome from './modules/user/renter/RenterHome';
import OwnerHome from './modules/user/owner/OwnerHome';
import AdminHome from './modules/admin/AdminHome';

const App = () => (
  <AuthProvider>
    <CurrencyProvider>
      <BrowserRouter>
      <Navbar />
      <Toast />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          <Route
            path="/renter"
            element={
              <ProtectedRoute allowedRoles={['renter']}>
                <RenterHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner"
            element={
              <ProtectedRoute allowedRoles={['owner']}>
                <OwnerHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminHome />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </BrowserRouter>
    </CurrencyProvider>
  </AuthProvider>
);

export default App;

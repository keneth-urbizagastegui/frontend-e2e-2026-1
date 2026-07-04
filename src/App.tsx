import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";

// Páginas de Autenticación
import { Login } from "./pages/auth/Login";
import { Register } from "./pages/auth/Register";

// Páginas de Pasajero
import { PassengerDashboard } from "./pages/passenger/PassengerDashboard";
import { PassengerTripDetail } from "./pages/passenger/PassengerTripDetail";
import { RequestTrip } from "./pages/passenger/RequestTrip";

// Páginas de Conductor
import { DriverDashboard } from "./pages/driver/DriverDashboard";
import { DriverTripDetail } from "./pages/driver/DriverTripDetail";

// Historial Común
import { TripHistory } from "./pages/history/TripHistory";

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex flex-col min-h-screen bg-base-300 text-base-content">
          <Navbar />
          <main className="grow">
            <Routes>
              {/* Rutas Públicas */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Rutas Protegidas - Pasajero */}
              <Route
                path="/passenger"
                element={
                  <ProtectedRoute allowedRole="PASSENGER">
                    <PassengerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/passenger/request"
                element={
                  <ProtectedRoute allowedRole="PASSENGER">
                    <RequestTrip />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/passenger/trips/:id"
                element={
                  <ProtectedRoute allowedRole="PASSENGER">
                    <PassengerTripDetail />
                  </ProtectedRoute>
                }
              />

              {/* Rutas Protegidas - Conductor */}
              <Route
                path="/driver"
                element={
                  <ProtectedRoute allowedRole="DRIVER">
                    <DriverDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/driver/trips/:id"
                element={
                  <ProtectedRoute allowedRole="DRIVER">
                    <DriverTripDetail />
                  </ProtectedRoute>
                }
              />

              {/* Ruta Protegida Común - Historial */}
              <Route
                path="/history"
                element={
                  <ProtectedRoute>
                    <TripHistory />
                  </ProtectedRoute>
                }
              />

              {/* Redirección por defecto */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import CommuterPage from "./pages/CommuterPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminOverview from "./pages/admin/AdminOverview";
import TrendAnalysis from "./pages/admin/TrendAnalysis";
import SensorNodes from "./pages/admin/SensorNodes";
import Locations from "./pages/admin/Locations";
import Thresholds from "./pages/admin/Thresholds";
import AccessApproval from "./pages/admin/AccessApproval";
import ProtectedRoute from "./components/common/ProtectedRoute";

function App(){
  return(
    <AuthProvider>
         <BrowserRouter>
      <Routes>
        <Route path="/" element={<CommuterPage />} />

        {/*Admin Login*/}
        <Route 
          path="/admin/login" 
          element={<AdminLoginPage/>} />
          
        <Route 
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["role_admin"]}>
              <AdminDashboard/>
            </ProtectedRoute>
          }
          />
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="admin-dashboard" element={<AdminDashboard />} />
          <Route path="overview"   element={<AdminOverview />} />
          <Route path="trends-analysis"     element={<TrendAnalysis />} />
          <Route path="sensors-nodes"    element={<SensorNodes />} />
          <Route path="locations"  element={<Locations />} />
          <Route path="thresholds" element={<Thresholds />} />
          <Route path="access-approvals"  element={<AccessApproval />} />
          <Route
            path="/authorities/dashboard"
            element={
              <ProtectedRoute allowedRoles={["role_authority"]}>
                <h1>Authorities Dashboard</h1>
              </ProtectedRoute>
            }
            />
            <Route 
              path="/unauthorized"
              element={
                <div className="p-8">
                  <h1 className="text-2xl font-bold text-red-600">
                    Access Denied
                  </h1>

                  <p className="mt-2">
                    You do not have permission to access this page
                  </p>
                </div>
              }
              />
      </Routes>
    </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
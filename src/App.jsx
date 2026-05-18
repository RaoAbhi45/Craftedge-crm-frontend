// src/App.jsx - kuch change nahi
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { useAuth } from "./hooks/UseAuth.js";

import Login from "./pages/Login";
import ManagerApp from "./manager/App";
import BdeDashboard from "./bde/App";

const RoleRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" />;
  if (user.role === "manager") return <Navigate to="/manager" />;
  if (user.role === "bde") return <Navigate to="/bde" />;
  return <Navigate to="/" />;
};

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={isAuthenticated ? <RoleRedirect /> : <Navigate to="/" />} />
      <Route path="/manager/*" element={isAuthenticated ? <ManagerApp /> : <Navigate to="/" />} />
      <Route path="/bde/*" element={isAuthenticated ? <BdeDashboard /> : <Navigate to="/" />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
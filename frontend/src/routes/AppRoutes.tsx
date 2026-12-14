import { Navigate, Route, Routes } from "react-router";
import Home from "../features/landing/pages/Home/Home";
import { LoginPage } from "../features/auth/LoginPage";
import { CadastroPage } from "../features/auth/CadastroPage";
import { AppLayout } from "../features/layout/AppLayout";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { AdminPage } from "../features/admin/AdminPage";
import { ProtectedRoute } from "./ProtectedRoute";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<CadastroPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route element={<ProtectedRoute allowedRoles={["Administrador"]} />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

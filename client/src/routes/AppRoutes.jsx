import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import RegisterPage from "../features/auth/RegisterPage";
import LoginPage from "../features/auth/LoginPage";

import LandingPage from "../features/marketing/LandingPage";

import DashboardPage from "../features/dashboard/DashboardPage";
import AccountsPage from "../features/accounts/AccountsPage";
import CategoriesPage from "../features/categories/CategoriesPage";
import TransactionsPage from "../features/transactions/TransactionsPage";

import NotFound from "../shared/components/NotFound";

import Logout from "../features/auth/LogoutPage";

import { LoggedInRoute, LoggedOutRoute } from "./ProtectedRoutes";
import { AuthProvider } from "../features/auth/AuthProvider";

const AppRoutes = () => (
  <AuthProvider>
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/register"
          element={
            <LoggedOutRoute>
              <RegisterPage />
            </LoggedOutRoute>
          }
        />
        <Route
          path="/login"
          element={
            <LoggedOutRoute>
              <LoginPage />
            </LoggedOutRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <LoggedInRoute>
              <DashboardPage />
            </LoggedInRoute>
          }
        />
        <Route
          path="/dashboard/accounts"
          element={
            <LoggedInRoute>
              <AccountsPage />
            </LoggedInRoute>
          }
        />
        <Route
          path="/dashboard/categories"
          element={
            <LoggedInRoute>
              <CategoriesPage />
            </LoggedInRoute>
          }
        />
        <Route
          path="/dashboard/transactions"
          element={
            <LoggedInRoute>
              <TransactionsPage />
            </LoggedInRoute>
          }
        />
        <Route
          path="/logout"
          element={
            <LoggedInRoute>
              <Logout />
            </LoggedInRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  </AuthProvider>
);
export default AppRoutes;

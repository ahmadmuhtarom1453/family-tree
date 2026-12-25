import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import FamilyFormPage from "./pages/FamilyFormPage";
import FamilyTreePage from "./pages/FamilyTreePage";
import FamilyListPage from "./pages/FamilyListPage";
import PersonDetail from "./pages/PersonDetail";
import ReportPage from "./pages/ReportPage";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import GalleryForm from "./pages/GalleryForm";
import UserForm from "./pages/UserForm";
import UserListPage from "./pages/UserListPage";
import PrivateRoute from "./components/PrivateRoute";

function App() {
  return (
    <Router>
      <Routes>
        {/* PUBLIC */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* PROTECTED */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Dashboard />} />

          <Route
            path="form"
            element={
              <PrivateRoute roleRequired="admin">
                <FamilyFormPage />
              </PrivateRoute>
            }
          />

          <Route path="person/:id" element={<PersonDetail />} />

          <Route
            path="tree"
            element={
              <PrivateRoute>
                <FamilyTreePage />
              </PrivateRoute>
            }
          />

          <Route
            path="list"
            element={
              <PrivateRoute>
                <FamilyListPage />
              </PrivateRoute>
            }
          />

          <Route
            path="report"
            element={
              <PrivateRoute roleRequired="admin">
                <ReportPage />
              </PrivateRoute>
            }
          />

          <Route
            path="gallery"
            element={
              <PrivateRoute roleRequired="admin">
                <GalleryForm />
              </PrivateRoute>
            }
          />

          <Route
            path="user"
            element={
              <PrivateRoute roleRequired="admin">
                <UserForm />
              </PrivateRoute>
            }
          />

          <Route
            path="users"
            element={
              <PrivateRoute roleRequired="admin">
                <UserListPage />
              </PrivateRoute>
            }
          />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;

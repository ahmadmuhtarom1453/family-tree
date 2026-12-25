import { NavLink, Outlet } from "react-router-dom";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../services/firebase";
import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";

export default function Layout() {
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const username = email ? email.split("@")[0] : "";
  // 🔥 AMBIL ROLE USER
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) return;

      setEmail(user.email || "");

      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setRole(docSnap.data().role);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    window.location.href = "/login";
  };

  return (
    <div className="d-flex">
      {/* SIDEBAR */}
      <div
        className="bg-dark text-white p-3"
        style={{ width: "250px", minHeight: "100vh" }}
      >
        <h4 className="text-white">Family App</h4>

        <ul className="nav flex-column mt-5">
          <li className="nav-item">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                "nav-link text-white " +
                (isActive ? "bg-secondary rounded" : "")
              }
            >
              Dashboard
            </NavLink>
          </li>

          {/* 🔥 ADMIN ONLY */}
          {role === "admin" && (
            <li className="nav-item">
              <NavLink
                to="/form"
                className={({ isActive }) =>
                  "nav-link text-white " +
                  (isActive ? "bg-secondary rounded" : "")
                }
              >
                Tambah Data
              </NavLink>
            </li>
          )}

          <li className="nav-item">
            <NavLink
              to="/list"
              className={({ isActive }) =>
                "nav-link text-white " +
                (isActive ? "bg-secondary rounded" : "")
              }
            >
              Daftar Anggota
            </NavLink>
          </li>

          {role === "admin" && (
            <li className="nav-item">
              <NavLink
                to="/report"
                className={({ isActive }) =>
                  "nav-link text-white " +
                  (isActive ? "bg-secondary rounded" : "")
                }
              >
                Reporting
              </NavLink>
            </li>
          )}

          <li className="nav-item">
            <NavLink
              to="/tree"
              className={({ isActive }) =>
                "nav-link text-white " +
                (isActive ? "bg-secondary rounded" : "")
              }
            >
              Silsilah
            </NavLink>
          </li>

          {role === "admin" && (
            <li className="nav-item">
              <NavLink
                to="/gallery"
                className={({ isActive }) =>
                  "nav-link text-white " +
                  (isActive ? "bg-secondary rounded" : "")
                }
              >
                Gallery
              </NavLink>
            </li>
          )}

          {role === "admin" && (
            <NavLink to="/users" className="nav-link text-white">
              User Management
            </NavLink>
          )}
        </ul>
      </div>

      {/* CONTENT */}

      <div className="flex-grow-1">
        <nav className="navbar navbar-light bg-light px-3 shadow-sm d-flex justify-content-between">
          <span className="navbar-brand mb-0 h5">Silsilah Keluarga</span>

          {/* 🔥 USER INFO */}
          <div className="d-flex align-items-center gap-3">
            <div className="text-end">
              <div style={{ fontSize: 14 }}>
                User : <strong>{username}</strong>
              </div>
              <div style={{ fontSize: 12, color: "#6c757d" }}>
                Role : <strong>{role || "-"}</strong>
              </div>
            </div>

            <button
              className="btn btn-outline-danger btn-sm"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </nav>

        <div className="p-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

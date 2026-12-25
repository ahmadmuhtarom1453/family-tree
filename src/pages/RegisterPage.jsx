import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../services/firebase";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

import "../styles/login.css"; // reuse animation

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      const user = userCredential.user;

      // 🔥 Simpan ke Firestore
      await setDoc(doc(db, "users", user.uid), {
        email,
        name: fullName,
        role: "user", // default
      });

      alert("Register berhasil");
      navigate("/login");
    } catch (error) {
      console.error(error);
      alert("Register gagal");
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        background: `
  linear-gradient(rgba(13,110,253,0.7), rgba(102,16,242,0.7)),
  url('/tree-bg.jpg')
`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* LEFT SIDE */}
      <div
        style={{
          flex: 1,
          color: "white",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "60px",
        }}
      >
        <h1 style={{ fontSize: 48, fontWeight: "bold" }}>
          Silsilah Keluarga Bani H. Ahmad Djamil
        </h1>

        <p style={{ fontSize: 18, opacity: 0.8 }}>
          Bangun dan simpan sejarah keluarga Anda dengan rapi dan modern.
        </p>
      </div>

      {/* RIGHT SIDE (CARD) */}
      <div
        style={{
          width: "420px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
        }}
      >
        <div
          className="card border-0"
          style={{
            width: "100%",
            borderRadius: 16,
            padding: 30,
            background: "rgba(255,255,255,0.9)",
            backdropFilter: "blur(10px)",
            animation: "fadeIn 0.6s ease",
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
          }}
        >
          <h4 className="text-center mb-4">Register</h4>

          {/* FULL NAME */}
          <div className="mb-3">
            <label>Full Name</label>
            <input
              className="form-control"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nama lengkap"
            />
          </div>

          {/* EMAIL */}
          <div className="mb-3">
            <label>Email</label>
            <input
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email"
            />
          </div>

          {/* PASSWORD */}
          <div className="mb-3">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
            />
          </div>

          {/* BUTTON */}
          <button className="btn btn-primary w-100" onClick={handleRegister}>
            Register
          </button>

          {/* BACK TO LOGIN */}
          <div className="text-center mt-3">
            <span className="text-muted">Sudah punya akun? </span>
            <span
              style={{ color: "#0d6efd", cursor: "pointer" }}
              onClick={() => navigate("/login")}
            >
              Login
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

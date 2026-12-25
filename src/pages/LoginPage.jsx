import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../services/firebase";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/");
    } catch (error) {
      console.error(error);
      alert("Login gagal");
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
          Kelola dan visualisasikan hubungan keluarga Anda dengan mudah dan
          modern.
        </p>
      </div>

      {/* RIGHT SIDE (LOGIN CARD) */}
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
          className="card shadow-lg border-0"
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
          <h4 className="text-center mb-4">Login</h4>

          <div className="mb-3">
            <label>Email</label>
            <input
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email"
            />
          </div>

          <div className="mb-3 position-relative">
            <label>Password</label>

            <input
              type={showPassword ? "text" : "password"}
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {/* ICON */}
            <span
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: 10,
                top: 38,
                cursor: "pointer",
                fontSize: 14,
                color: "#6c757d",
              }}
            >
              {showPassword ? "Hide" : "Show"}
            </span>
          </div>

          <button
            className="btn btn-primary w-100"
            onClick={handleLogin}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          >
            Login
          </button>

          <div className="text-center mt-3">
            <span className="text-muted">Belum punya akun? </span>
            <span
              style={{ color: "#0d6efd", cursor: "pointer", fontWeight: "500" }}
              onClick={() => navigate("/register")}
            >
              Daftar sekarang
            </span>
          </div>

          <div className="text-center mt-3">
            <small className="text-muted">Family Tree App © 2026</small>
          </div>
        </div>
      </div>
    </div>
  );
}

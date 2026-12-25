import { useState, useEffect } from "react";
import { db, auth } from "../services/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { updatePassword } from "firebase/auth";

export default function UserForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);

  // 🔥 LOAD DATA USER
  useEffect(() => {
    const fetchUser = async () => {
      if (!auth.currentUser) return;

      const user = auth.currentUser;
      setEmail(user.email);

      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setFullName(data.name || "");
        setRole(data.role || "user");
      }
    };

    fetchUser();
  }, []);

  // 🔥 SAVE
  const handleSave = async () => {
    try {
      setLoading(true);

      const user = auth.currentUser;

      if (!user) return;

      // 🔥 UPDATE FIRESTORE
      await setDoc(
        doc(db, "users", user.uid),
        {
          email,
          name: fullName,
          role,
        },
        { merge: true },
      );

      // 🔥 UPDATE PASSWORD (optional)
      if (password) {
        await updatePassword(user, password);
      }

      alert("Data berhasil disimpan");
    } catch (err) {
      console.error(err);
      alert("Gagal update user");
    } finally {
      setLoading(false);
    }
  };

  // 🔥 RESET
  const handleReset = () => {
    setPassword("");
  };

  return (
    <div className="card shadow-sm border-0 p-4">
      <h4 className="mb-4">Edit User</h4>

      {/* EMAIL */}
      <div className="row mb-3 align-items-center">
        <div className="col-md-3">
          <label>Email / User ID</label>
        </div>
        <div className="col-md-6">
          <input className="form-control" value={email} disabled />
        </div>
      </div>

      {/* PASSWORD */}
      <div className="row mb-3 align-items-center">
        <div className="col-md-3">
          <label>Password</label>
        </div>
        <div className="col-md-6">
          <input
            type="password"
            className="form-control"
            placeholder="Kosongkan jika tidak diubah"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
      </div>

      {/* FULL NAME */}
      <div className="row mb-3 align-items-center">
        <div className="col-md-3">
          <label>Full Name</label>
        </div>
        <div className="col-md-6">
          <input
            className="form-control"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
      </div>

      {/* ROLE */}
      <div className="row mb-4 align-items-center">
        <div className="col-md-3">
          <label>Role</label>
        </div>
        <div className="col-md-6">
          <select
            className="form-select"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>
        </div>
      </div>

      {/* BUTTON */}
      <div className="row">
        <div className="col-md-3"></div>
        <div className="col-md-6 d-flex gap-2">
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? "Saving..." : "Save"}
          </button>

          <button className="btn btn-secondary" onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

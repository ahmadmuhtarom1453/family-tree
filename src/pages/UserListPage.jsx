import { useEffect, useState } from "react";
import { db } from "../services/firebase";
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore";

export default function UserListPage() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  // 🔥 LOAD USERS
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsers(data);
    });

    return () => unsubscribe();
  }, []);

  // 🔥 SAVE EDIT
  const handleSave = async () => {
    try {
      await updateDoc(doc(db, "users", selectedUser.id), {
        name: selectedUser.name,
        role: selectedUser.role,
      });

      alert("Update berhasil");
      setSelectedUser(null);
    } catch (err) {
      console.error(err);
      alert("Gagal update");
    }
  };

  return (
    <div className="card p-4 shadow-sm">
      <h4>User Management</h4>

      <table className="table mt-3">
        <thead>
          <tr>
            <th>Email</th>
            <th>Full Name</th>
            <th>Role</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.email}</td>
              <td>{u.name || "-"}</td>
              <td>{u.role}</td>
              <td>
                <button
                  className="btn btn-sm btn-warning"
                  onClick={() => setSelectedUser(u)}
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* 🔥 MODAL EDIT */}
      {selectedUser && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div className="card p-4" style={{ width: 400 }}>
            <h5>Edit User</h5>

            <input
              className="form-control mb-2"
              value={selectedUser.email}
              disabled
            />

            <input
              className="form-control mb-2"
              value={selectedUser.name || ""}
              onChange={(e) =>
                setSelectedUser({
                  ...selectedUser,
                  name: e.target.value,
                })
              }
              placeholder="Full Name"
            />

            <select
              className="form-select mb-3"
              value={selectedUser.role}
              onChange={(e) =>
                setSelectedUser({
                  ...selectedUser,
                  role: e.target.value,
                })
              }
            >
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </select>

            <div className="d-flex justify-content-end gap-2">
              <button
                className="btn btn-secondary"
                onClick={() => setSelectedUser(null)}
              >
                Cancel
              </button>

              <button className="btn btn-primary" onClick={handleSave}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

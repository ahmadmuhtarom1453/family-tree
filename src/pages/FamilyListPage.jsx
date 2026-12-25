import { useEffect, useState } from "react";
import { db } from "../services/firebase";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { storage } from "../services/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useNavigate } from "react-router-dom";

export default function FamilyListPage() {
  const [persons, setPersons] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [preview, setPreview] = useState(null);

  const [form, setForm] = useState({
    name: "",
    gender: "",
    fatherId: "",
    motherId: "",
    birthDate: "",
    deathDate: "",
    address: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "persons"), (snapshot) => {
      let data = [];
      snapshot.forEach((doc) => {
        data.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      setPersons(data);
    });

    return () => unsubscribe();
  }, []);

  const filtered = persons.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  const personMap = {};

  persons.forEach((p) => {
    personMap[p.id] = p.name;
  });
  // buka modal edit
  const handleEdit = (person) => {
    setEditData(person);

    setForm({
      name: person.name || "",
      gender: person.gender || "",
      fatherId: person.fatherId || "",
      motherId: person.motherId || "",
      birthDate: person.birthDate || "",
      deathDate: person.deathDate || "",
      address: person.address || "",
      photo: null,
    });

    setPreview(person.photo || null); // 🔥 tampilkan foto lama
    setShowModal(true);
  };

  const handleFileEdit = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setForm({ ...form, photo: file });

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);
  };

  // simpan update
  const handleUpdate = async () => {
    try {
      let photoURL = editData.photo || null;

      if (form.deathDate && form.birthDate && form.deathDate < form.birthDate) {
        alert("Tanggal wafat tidak boleh sebelum tanggal lahir");
        return;
      }

      // 🔥 jika upload foto baru
      if (form.photo) {
        const fileName = `${new Date().getTime()}_${form.photo.name}`;
        const storageRef = ref(storage, `photos/${fileName}`);

        const snapshot = await uploadBytes(storageRef, form.photo);
        photoURL = await getDownloadURL(snapshot.ref);
      }

      const refDoc = doc(db, "persons", editData.id);

      await updateDoc(refDoc, {
        ...form,
        photo: photoURL,
      });

      alert("Data berhasil diupdate");
      setShowModal(false);
      setPreview(null);
    } catch (err) {
      console.error(err);
      alert("Gagal update");
    }
  };

  // delete data
  const handleDelete = async (id) => {
    if (!confirm("Yakin ingin hapus data ini?")) return;

    try {
      await deleteDoc(doc(db, "persons", id));
      alert("Data berhasil dihapus");
    } catch (err) {
      console.error(err);
      alert("Gagal hapus");
    }
  };

  return (
    <div>
      <h2 className="mb-4">Daftar Anggota</h2>

      {/* SEARCH */}
      <div className="mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Cari nama..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* TABLE */}
      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Nama</th>
                <th>Gender</th>
                <th>Ayah</th>
                <th>Ibu</th>
                <th>Aksi</th>
                <th>Foto</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <span
                      style={{ cursor: "pointer", color: "#0d6efd" }}
                      onClick={() => navigate(`/person/${p.id}`)}
                    >
                      {p.name}
                    </span>
                  </td>
                  <td>
                    <span
                      className={
                        "badge " +
                        (p.gender === "male" ? "bg-primary" : "bg-danger")
                      }
                    >
                      {p.gender}
                    </span>
                  </td>

                  <td>{personMap[p.fatherId] || "-"}</td>
                  <td>{personMap[p.motherId] || "-"}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-warning me-2"
                      onClick={() => handleEdit(p)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(p.id)}
                    >
                      Delete
                    </button>
                  </td>
                  <td>
                    {p.photo ? (
                      <img
                        src={p.photo}
                        alt="foto"
                        style={{
                          width: "40px",
                          height: "40px",
                          objectFit: "cover",
                          borderRadius: "50%",
                        }}
                      />
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {showModal && (
            <div
              className="modal fade show d-block"
              style={{ background: "rgba(0,0,0,0.5)" }}
            >
              <div className="modal-dialog">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5>Edit Data</h5>
                    <button
                      className="btn-close"
                      onClick={() => setShowModal(false)}
                    ></button>
                  </div>

                  <div className="modal-body">
                    <div className="mb-3">
                      <label>Nama</label>
                      <input
                        className="form-control"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                      />
                    </div>

                    <div className="mb-3">
                      <label>Gender</label>
                      <select
                        className="form-select"
                        value={form.gender}
                        onChange={(e) =>
                          setForm({ ...form, gender: e.target.value })
                        }
                      >
                        <option value="">Pilih</option>
                        <option value="male">Laki-laki</option>
                        <option value="female">Perempuan</option>
                      </select>
                    </div>

                    <div className="mb-3">
                      <label>Ayah</label>
                      <select
                        className="form-select"
                        value={form.fatherId}
                        onChange={(e) =>
                          setForm({ ...form, fatherId: e.target.value })
                        }
                      >
                        <option value="">Pilih Ayah</option>

                        {persons
                          .filter((p) => p.gender === "male")
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="mb-3">
                      <label>Ibu</label>
                      <select
                        className="form-select"
                        value={form.motherId}
                        onChange={(e) =>
                          setForm({ ...form, motherId: e.target.value })
                        }
                      >
                        <option value="">Pilih Ibu</option>

                        {persons
                          .filter((p) => p.gender === "female")
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="mb-3">
                      <label>Tanggal Lahir</label>
                      <input
                        type="date"
                        className="form-control"
                        value={form.birthDate || ""}
                        onChange={(e) =>
                          setForm({ ...form, birthDate: e.target.value })
                        }
                      />
                    </div>

                    <div className="mb-3">
                      <label>Tanggal Wafat</label>
                      <input
                        type="date"
                        className="form-control"
                        value={form.deathDate || ""}
                        onChange={(e) =>
                          setForm({ ...form, deathDate: e.target.value })
                        }
                      />
                    </div>

                    <div className="mb-3">
                      <label>Alamat</label>
                      <textarea
                        className="form-control"
                        value={form.address}
                        onChange={(e) =>
                          setForm({ ...form, address: e.target.value })
                        }
                      />
                    </div>

                    <div className="mb-3">
                      <label>Foto</label>
                      <input
                        type="file"
                        className="form-control"
                        onChange={handleFileEdit}
                      />

                      {/* PREVIEW */}
                      {preview && (
                        <div className="mt-3">
                          <img
                            src={preview}
                            alt="preview"
                            style={{
                              width: "100px",
                              height: "100px",
                              objectFit: "cover",
                              borderRadius: "8px",
                              border: "1px solid #ccc",
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="modal-footer">
                    <button
                      className="btn btn-secondary"
                      onClick={() => setShowModal(false)}
                    >
                      Batal
                    </button>

                    <button className="btn btn-primary" onClick={handleUpdate}>
                      Simpan
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

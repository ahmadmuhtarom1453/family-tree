import { useEffect, useState } from "react";
import { db } from "../services/firebase";
import { collection, addDoc, onSnapshot } from "firebase/firestore";
import { storage } from "../services/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function FamilyForm() {
  const [persons, setPersons] = useState([]);

  const [form, setForm] = useState({
    name: "",
    gender: "",
    fatherId: "",
    motherId: "",
    birthDate: "",
    deathDate: "",
    address: "",
    photo: null,
  });

  // 🔥 ambil data untuk dropdown
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "persons"), (snapshot) => {
      let data = [];
      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
      });
      setPersons(data);
    });

    return () => unsubscribe();
  }, []);

  // 🔄 handle input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // 📸 upload foto
  const [preview, setPreview] = useState(null);

  const handleFile = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setForm({ ...form, photo: file });

    // preview
    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);
  };

  // 💾 save data
  const handleSave = async () => {
    if (!form.name) {
      alert("Nama wajib diisi");
      return;
    }

    if (
      form.fatherId &&
      form.motherId &&
      String(form.fatherId) === String(form.motherId)
    ) {
      alert("Ayah dan Ibu tidak boleh sama");
      return;
    }

    try {
      let photoURL = null;

      // 🔥 upload ke Firebase Storage
      if (form.photo) {
        const fileName = `${new Date().getTime()}_${form.photo.name}`;
        const storageRef = ref(storage, `photos/${fileName}`);

        const snapshot = await uploadBytes(storageRef, form.photo);

        photoURL = await getDownloadURL(snapshot.ref);
      }
      // 💾 simpan ke Firestore
      await addDoc(collection(db, "persons"), {
        name: form.name,
        gender: form.gender,
        fatherId: form.fatherId || null,
        motherId: form.motherId || null,
        birthDate: form.birthDate,
        deathDate: form.deathDate,
        address: form.address,
        photo: photoURL, // 🔥 URL, bukan file
      });

      alert("Data berhasil disimpan");
      handleClear();
      setPreview(null);
    } catch (err) {
      console.error(err);
      alert("Gagal simpan");
    }
  };

  // 🧹 clear form
  const handleClear = () => {
    setForm({
      name: "",
      gender: "",
      fatherId: "",
      motherId: "",
      birthDate: "",
      deathDate: "",
      address: "",
      photo: null,
    });
  };

  return (
    <div className="card shadow-sm border-0">
      <div className="card-body">
        <h5 className="mb-4">Form Data Keluarga</h5>

        <div className="container-fluid">
          {/* NAMA */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">Nama</label>
            <div className="col-md-9">
              <input
                type="text"
                className="form-control"
                name="name"
                value={form.name}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* GENDER */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">Gender</label>
            <div className="col-md-9">
              <select
                className="form-select"
                name="gender"
                value={form.gender}
                onChange={handleChange}
              >
                <option value="">Pilih</option>
                <option value="male">Laki-laki</option>
                <option value="female">Perempuan</option>
              </select>
            </div>
          </div>

          {/* AYAH */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">Ayah</label>
            <div className="col-md-9">
              <select
                className="form-select"
                name="fatherId"
                value={form.fatherId}
                onChange={handleChange}
              >
                <option value="">Pilih Ayah</option>
                {persons.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* IBU */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">Ibu</label>
            <div className="col-md-9">
              <select
                className="form-select"
                name="motherId"
                value={form.motherId}
                onChange={handleChange}
              >
                <option value="">Pilih Ibu</option>
                {persons.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* TANGGAL LAHIR */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">Tanggal Lahir</label>
            <div className="col-md-9">
              <input
                type="date"
                className="form-control"
                name="birthDate"
                value={form.birthDate}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* TANGGAL WAFAT */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">Tanggal Wafat</label>
            <div className="col-md-9">
              <input
                type="date"
                className="form-control"
                name="deathDate"
                value={form.deathDate}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* ALAMAT */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">Alamat</label>
            <div className="col-md-9">
              <textarea
                className="form-control"
                name="address"
                value={form.address}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* FOTO */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">Upload Foto</label>
            <div className="col-md-9">
              <input
                type="file"
                className="form-control"
                onChange={handleFile}
              />
            </div>
          </div>
          {preview && (
            <div className="mt-3">
              <img
                src={preview}
                alt="preview"
                style={{
                  width: "120px",
                  height: "120px",
                  objectFit: "cover",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                }}
              />
            </div>
          )}

          {/* BUTTON */}
          <div className="row mt-4">
            <div className="col-md-9 offset-md-3 d-flex gap-2">
              <button className="btn btn-primary" onClick={handleSave}>
                Save
              </button>

              <button className="btn btn-secondary" onClick={handleClear}>
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

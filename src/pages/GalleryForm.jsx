import { useState } from "react";
import { db, storage } from "../services/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { addDoc, collection } from "firebase/firestore";

export default function GalleryForm() {
  const [file, setFile] = useState(null);
  const [year, setYear] = useState(new Date().getFullYear());
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const currentYear = new Date().getFullYear();

  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  const handleUpload = async () => {
    if (!file) return alert("Pilih gambar terlebih dahulu");
    if (!year) return alert("Tahun wajib diisi");

    try {
      setLoading(true);

      const fileName = Date.now() + "_" + file.name;
      const storageRef = ref(storage, "gallery/" + fileName);

      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);

      await addDoc(collection(db, "gallery"), {
        image: url,
        year,
        caption,
        createdAt: new Date(),
      });

      alert("Upload berhasil");

      setFile(null);
      setYear("");
      setCaption("");
    } catch (err) {
      console.error(err);
      alert("Upload gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card shadow-sm border-0 p-4">
      <h4 className="mb-4">Upload Gallery Keluarga</h4>

      {/* TAHUN */}
      <div className="row mb-3 align-items-center">
        <div className="col-md-3">
          <label className="fw-semibold">Tahun</label>
        </div>
        <div className="col-md-6">
          <select
            className="form-select"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          >
            <option value="">-- Pilih Tahun --</option>

            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KETERANGAN */}
      <div className="row mb-3 align-items-center">
        <div className="col-md-3">
          <label className="fw-semibold">Keterangan</label>
        </div>
        <div className="col-md-6">
          <input
            type="text"
            className="form-control"
            placeholder="Contoh: Lebaran keluarga"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>
      </div>

      {/* UPLOAD FOTO */}
      <div className="row mb-4 align-items-center">
        <div className="col-md-3">
          <label className="fw-semibold">Upload Foto</label>
        </div>
        <div className="col-md-6">
          <input
            type="file"
            className="form-control"
            onChange={(e) => {
              const file = e.target.files[0];
              setFile(file);
              setPreview(URL.createObjectURL(file));
            }}
          />
          <small className="text-muted">Format: JPG / PNG</small>
        </div>
      </div>

      {/* BUTTON */}
      <div className="row">
        <div className="col-md-3"></div>
        <div className="col-md-6">
          <button
            className="btn btn-primary px-4"
            onClick={handleUpload}
            disabled={loading}
          >
            {loading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </div>
      {preview && (
        <img
          src={preview}
          style={{ marginTop: 10, maxHeight: 150, borderRadius: 8 }}
        />
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { db } from "../services/firebase";
import { collection, onSnapshot, getDocs } from "firebase/firestore";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function Dashboard() {
  const [total, setTotal] = useState(0);
  const [male, setMale] = useState(0);
  const [female, setFemale] = useState(0);
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [chartData, setChartData] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [gallery, setGallery] = useState([]);

  // 🔥 GALLERY DATA
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "gallery"), (snapshot) => {
      const data = snapshot.docs.map((doc) => doc.data());
      setGallery(data);
    });

    return () => unsubscribe();
  }, []);

  const groupedGallery = gallery.reduce((acc, item) => {
    if (!acc[item.year]) acc[item.year] = [];
    acc[item.year].push(item);
    return acc;
  }, {});

  {
    Object.keys(groupedGallery).map((year) => (
      <div key={year} className="mb-4">
        <h5>{year}</h5>

        <div className="row">
          {groupedGallery[year].map((item, i) => (
            <div className="col-md-3" key={i}>
              <img
                src={item.image}
                className="img-fluid rounded"
                style={{ cursor: "pointer" }}
                onClick={() => setSelectedImage(item)}
              />
            </div>
          ))}
        </div>
      </div>
    ));
  }

  // 🔥 FILTER DATA
  const filteredChartData = chartData.filter((item) => {
    const year = Number(item.year);

    if (yearFrom && year < Number(yearFrom)) return false;
    if (yearTo && year > Number(yearTo)) return false;

    return true;
  });

  const totalBirth = filteredChartData.reduce((a, b) => a + b.birth, 0);
  const totalDeath = filteredChartData.reduce((a, b) => a + b.death, 0);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "persons"), (snapshot) => {
      let maleCount = 0;
      let femaleCount = 0;

      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.gender === "male") maleCount++;
        if (data.gender === "female") femaleCount++;
      });

      setTotal(snapshot.size);
      setMale(maleCount);
      setFemale(femaleCount);
    });

    const fetchData = async () => {
      const snapshot = await getDocs(collection(db, "persons"));

      let yearlyData = {};

      snapshot.forEach((doc) => {
        const data = doc.data();

        if (data.birthDate) {
          const year = data.birthDate.substring(0, 4);
          if (!yearlyData[year]) {
            yearlyData[year] = { year, birth: 0, death: 0 };
          }
          yearlyData[year].birth++;
        }

        if (data.deathDate) {
          const year = data.deathDate.substring(0, 4);
          if (!yearlyData[year]) {
            yearlyData[year] = { year, birth: 0, death: 0 };
          }
          yearlyData[year].death++;
        }
      });

      const result = Object.values(yearlyData).sort(
        (a, b) => Number(a.year) - Number(b.year),
      );

      setChartData(result);
    };

    fetchData();

    return () => unsubscribe();
  }, []);

  const handleReset = () => {
    setYearFrom("");
    setYearTo("");
  };

  return (
    <div>
      <h2 className="mb-4">Dashboard</h2>

      {/* SUMMARY */}
      <div className="row g-4">
        <div className="col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body d-flex align-items-center">
              <div className="me-3 fs-1 text-primary">
                <i className="bi bi-people-fill"></i>
              </div>
              <div>
                <h5 className="mb-0">{total}</h5>
                <small>Total Anggota</small>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body d-flex align-items-center">
              <div className="me-3 fs-1 text-info">
                <i className="bi bi-person-fill"></i>
              </div>
              <div>
                <h5 className="mb-0">{male}</h5>
                <small>Laki-laki</small>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body d-flex align-items-center">
              <div className="me-3 fs-1 text-danger">
                <i className="bi bi-person-fill"></i>
              </div>
              <div>
                <h5 className="mb-0">{female}</h5>
                <small>Perempuan</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 🔥 CAROUSEL FIX */}
      <div className="card p-4 shadow-sm mt-5">
        <h4>Gallery Foto Keluarga</h4>
        <div
          id="familyCarousel"
          className="carousel slide"
          data-bs-ride="carousel"
          data-bs-interval="3000"
        >
          {/* INDICATOR */}
          <div className="carousel-indicators">
            {gallery.map((_, i) => (
              <button
                key={i}
                type="button"
                data-bs-target="#familyCarousel"
                data-bs-slide-to={i}
                className={i === 0 ? "active" : ""}
              ></button>
            ))}
          </div>

          <div className="carousel-inner">
            {gallery.map((item, index) => (
              <div
                key={index}
                className={`carousel-item ${index === 0 ? "active" : ""}`}
              >
                {/* 🔥 CLICKABLE IMAGE */}
                <img
                  src={item.image}
                  className="d-block w-100"
                  style={{
                    height: 300,
                    objectFit: "cover",
                    cursor: "pointer",
                  }}
                  onClick={() => setSelectedImage(item)}
                />

                {/* 🔥 CAPTION (TIDAK BLOCK CLICK) */}
                <div
                  className="carousel-caption d-none d-md-block"
                  style={{ pointerEvents: "none" }}
                >
                  <h5>{item.year}</h5>
                  <p>{item.caption}</p>
                </div>
              </div>
            ))}
          </div>

          {/* BUTTON */}
          <button
            className="carousel-control-prev"
            type="button"
            data-bs-target="#familyCarousel"
            data-bs-slide="prev"
            style={{ zIndex: 0 }}
          >
            <span className="carousel-control-prev-icon"></span>
          </button>

          <button
            className="carousel-control-next"
            type="button"
            data-bs-target="#familyCarousel"
            data-bs-slide="next"
            style={{ zIndex: 0 }}
          >
            <span className="carousel-control-next-icon"></span>
          </button>
        </div>
      </div>

      {/* 🔥 CHART */}
      <div className="card p-4 shadow-sm mt-5">
        <h4>Dashboard Statistik Keluarga</h4>

        <div className="row mb-3">
          <div className="col-md-3">Dari Tahun</div>
          <div className="col-md-6">
            <input
              type="number"
              className="form-control"
              value={yearFrom}
              onChange={(e) => setYearFrom(e.target.value)}
            />
          </div>
        </div>

        <div className="row mb-3">
          <div className="col-md-3">Sampai Tahun</div>
          <div className="col-md-6">
            <input
              type="number"
              className="form-control"
              value={yearTo}
              onChange={(e) => setYearTo(e.target.value)}
            />
          </div>
        </div>

        <button className="btn btn-secondary mb-3" onClick={handleReset}>
          Reset Filter
        </button>

        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={filteredChartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip />
            <Legend />

            <Line
              type="monotone"
              dataKey="birth"
              stroke="#3b82f6"
              strokeWidth={3}
            />

            <Line
              type="monotone"
              dataKey="death"
              stroke="#ef4444"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>

        <p>Total Kelahiran: {totalBirth}</p>
        <p>Total Kematian: {totalDeath}</p>
      </div>
      {selectedImage && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
          }}
          onClick={() => setSelectedImage(null)}
        >
          <div style={{ textAlign: "center" }}>
            <img
              src={selectedImage.image}
              style={{
                maxWidth: "90%",
                maxHeight: "80vh",
                borderRadius: 10,
              }}
              alt=""
            />
            <h5 className="text-white mt-3">{selectedImage.year}</h5>
            <p className="text-white">{selectedImage.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
}

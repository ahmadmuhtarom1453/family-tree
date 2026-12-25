import { useState } from "react";
import { db } from "../services/firebase";
import { collection, getDocs } from "firebase/firestore";
import * as XLSX from "xlsx";

export default function ReportPage() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [resultList, setResultList] = useState([]);
  const [reportType, setReportType] = useState("birth");

  // 🔍 SEARCH DATA
  const handleSearch = async () => {
    const snapshot = await getDocs(collection(db, "persons"));

    let allPersons = [];
    let result = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      const person = { id: doc.id, ...data };

      allPersons.push(person);

      if (reportType === "birth") {
        if (
          data.birthDate &&
          data.birthDate >= fromDate &&
          data.birthDate <= toDate
        ) {
          result.push(person);
        }
      }

      if (reportType === "death") {
        if (
          data.deathDate &&
          data.deathDate >= fromDate &&
          data.deathDate <= toDate
        ) {
          result.push(person);
        }
      }
    });

    // 🔥 mapping id → nama (lebih cepat pakai map)
    const personMap = {};
    allPersons.forEach((p) => {
      personMap[p.id] = p.name;
    });

    const finalResult = result.map((p) => ({
      ...p,
      fatherName: personMap[p.fatherId] || "-",
      motherName: personMap[p.motherId] || "-",
    }));

    setResultList(finalResult);
  };

  // 📥 EXPORT EXCEL
  const exportExcel = () => {
    const data = resultList.map((p, i) => ({
      No: i + 1,
      Nama: p.name,
      Tanggal: reportType === "birth" ? p.birthDate : p.deathDate,
      Gender: p.gender === "male" ? "Laki-laki" : "Perempuan",
      Ayah: p.fatherName,
      Ibu: p.motherName,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);

    worksheet["!cols"] = [
      { wch: 5 },
      { wch: 25 },
      { wch: 20 },
      { wch: 15 },
      { wch: 25 },
      { wch: 25 },
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      reportType === "birth" ? "Kelahiran" : "Kematian",
    );

    XLSX.writeFile(
      workbook,
      reportType === "birth" ? "report_kelahiran.xlsx" : "report_kematian.xlsx",
    );
  };

  // 🔄 HANDLE CHANGE REPORT TYPE
  const handleReportChange = (value) => {
    setReportType(value);
    setResultList([]); // reset hasil
  };

  return (
    <div className="card p-4 shadow-sm">
      <h4 className="mb-4">Laporan Silsilah Keluarga</h4>

      {/* 🔘 TIPE REPORT */}
      <div className="row mb-3">
        <div className="col-md-3">
          <label>Tipe Report</label>
        </div>

        <div className="col-md-6">
          <div className="form-check">
            <input
              className="form-check-input"
              type="radio"
              value="birth"
              checked={reportType === "birth"}
              onChange={(e) => handleReportChange(e.target.value)}
            />
            <label className="form-check-label">Data Kelahiran</label>
          </div>

          <div className="form-check">
            <input
              className="form-check-input"
              type="radio"
              value="death"
              checked={reportType === "death"}
              onChange={(e) => handleReportChange(e.target.value)}
            />
            <label className="form-check-label">Data Kematian</label>
          </div>
        </div>
      </div>

      {/* 📅 FILTER */}
      <div className="row mb-3 align-items-center">
        <div className="col-md-3">
          <label>Dari Tanggal</label>
        </div>
        <div className="col-md-6">
          <input
            type="date"
            className="form-control"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
      </div>

      <div className="row mb-3 align-items-center">
        <div className="col-md-3">
          <label>Sampai Tanggal</label>
        </div>
        <div className="col-md-6">
          <input
            type="date"
            className="form-control"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
      </div>

      {/* 🔍 BUTTON */}
      <div className="row mb-4">
        <div className="col-md-3"></div>
        <div className="col-md-6">
          <button className="btn btn-primary" onClick={handleSearch}>
            🔍 Search
          </button>
        </div>
      </div>

      {/* 📊 HASIL */}
      <div>
        <h5>
          {reportType === "birth" ? "👶 Data Kelahiran" : "⚰️ Data Kematian"}
        </h5>

        <button className="btn btn-success mb-2" onClick={exportExcel}>
          Export Excel
        </button>

        <h6>Total Data: {resultList.length}</h6>

        <div className="table-responsive">
          <table className="table table-bordered table-striped">
            <thead className="table-light">
              <tr>
                <th>No</th>
                <th>Nama</th>
                <th>
                  {reportType === "birth" ? "Tanggal Lahir" : "Tanggal Wafat"}
                </th>
                <th>Gender</th>
                <th>Ayah</th>
                <th>Ibu</th>
              </tr>
            </thead>

            <tbody>
              {resultList.length > 0 ? (
                resultList.map((p, i) => (
                  <tr key={p.id}>
                    <td>{i + 1}</td>
                    <td>{p.name}</td>
                    <td>
                      {reportType === "birth" ? p.birthDate : p.deathDate}
                    </td>
                    <td>{p.gender === "male" ? "Laki-laki" : "Perempuan"}</td>
                    <td>{p.fatherName}</td>
                    <td>{p.motherName}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center text-muted">
                    Tidak ada data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

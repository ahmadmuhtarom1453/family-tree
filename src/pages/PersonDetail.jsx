import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { db } from "../services/firebase";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";

export default function PersonDetail() {
  const { id } = useParams();

  const [person, setPerson] = useState(null);
  const [persons, setPersons] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const snapshot = await getDocs(collection(db, "persons"));
      let all = [];

      snapshot.forEach((doc) => {
        all.push({ id: doc.id, ...doc.data() });
      });

      setPersons(all);

      const docRef = doc(db, "persons", id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setPerson({ id: docSnap.id, ...docSnap.data() });
      }
    };

    fetchData();
  }, [id]);

  if (!person) return <div>Loading...</div>;

  // mapping id → nama
  const getName = (id) => {
    const found = persons.find((p) => p.id === id);
    return found ? found.name : "-";
  };

  // cari anak
  const children = persons.filter(
    (p) => p.fatherId === person.id || p.motherId === person.id,
  );

  return (
    <div className="card shadow-sm border-0">
      <div className="card-body">
        <div className="row">
          {/* FOTO */}
          <div className="col-md-4 text-center">
            {person.photo ? (
              <img
                src={person.photo}
                alt="foto"
                style={{
                  width: "150px",
                  height: "150px",
                  objectFit: "cover",
                  borderRadius: "10px",
                }}
              />
            ) : (
              <div className="text-muted">No Image</div>
            )}
          </div>

          {/* DATA */}
          <div className="col-md-8">
            <h4>{person.name}</h4>

            <table className="table table-sm mt-3">
              <tbody>
                <tr>
                  <td>Gender</td>
                  <td>{person.gender}</td>
                </tr>
                <tr>
                  <td>Ayah</td>
                  <td>{getName(person.fatherId)}</td>
                </tr>
                <tr>
                  <td>Ibu</td>
                  <td>{getName(person.motherId)}</td>
                </tr>
                <tr>
                  <td>Tanggal Lahir</td>
                  <td>{person.birthDate || "-"}</td>
                </tr>
                <tr>
                  <td>Tanggal Wafat</td>
                  <td>{person.deathDate || "-"}</td>
                </tr>
                <tr>
                  <td>Alamat</td>
                  <td>{person.address || "-"}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ANAK */}
        <div className="mt-4">
          <h5>Anak</h5>

          {children.length > 0 ? (
            <ul>
              {children.map((c) => (
                <li key={c.id}>{c.name}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Belum ada data anak</p>
          )}
        </div>
      </div>
    </div>
  );
}

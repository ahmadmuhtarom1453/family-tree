import { useEffect, useState } from "react";
import { db } from "../services/firebase";
import { collection, onSnapshot } from "firebase/firestore";

export default function FamilyList() {
  const [persons, setPersons] = useState([]);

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

    return () => unsubscribe(); // cleanup
  }, []);

  return (
    <div>
      <h3>Daftar Anggota</h3>
      <ul>
        {persons.map((p) => (
          <li key={p.id}>
            {p.name} ({p.gender})
          </li>
        ))}
      </ul>
    </div>
  );
}

import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { auth } from "../services/firebase";
import { getUserRole } from "../utils/getUserRole";

export default function PrivateRoute({ children, roleRequired }) {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const checkRole = async () => {
      const user = auth.currentUser;

      if (!user) {
        setAllowed(false);
        setLoading(false);
        return;
      }

      if (!roleRequired) {
        setAllowed(true);
        setLoading(false);
        return;
      }

      const role = await getUserRole(user.uid);

      if (role === roleRequired) {
        setAllowed(true);
      } else {
        setAllowed(false);
      }

      setLoading(false);
    };

    checkRole();
  }, [roleRequired]);

  if (loading) return <p>Loading...</p>;

  if (!allowed) return <Navigate to="/login" />;

  return children;
}

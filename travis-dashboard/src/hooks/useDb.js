// src/hooks/useDb.js   (new folder: src/hooks)
import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "../firebase";

export function useDb(path) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onValue(
      ref(db, path),
      (snapshot) => { setData(snapshot.val()); setLoading(false); },
      (err) => { setError(err); setLoading(false); }
    );
    return unsubscribe; // stop listening when the page closes
  }, [path]);

  return { data, loading, error };
}
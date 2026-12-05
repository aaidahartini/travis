import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "../firebase";

export function useDb(path) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    setState({ data: null, loading: true, error: null });
    const unsubscribe = onValue(
      ref(db, path),
      (snap) => setState({ data: snap.val(), loading: false, error: null }),
      (err) => setState({ data: null, loading: false, error: err })
    );
    return unsubscribe; // stop listening when the page closes
  }, [path]);

  return state;
}

export default useDb;
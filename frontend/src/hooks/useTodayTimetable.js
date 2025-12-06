import { useEffect, useState } from "react";
import { api } from "../services/api";

export function useTodayTimetable() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/timetable/today")
      .then(res => {
        setData(res.data.today || []);
      })
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading };
}

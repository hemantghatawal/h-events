import { useEffect, useState } from "react";
import { getStats } from "../api/stats.api";
import type { StatsResponse } from "../types/stats.types";

export const useStats = () => {
    const [data, setData] = useState<StatsResponse | null>(null);
    const [loading, setLoading] = useState(false);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const res = await getStats();
            setData(res);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();

        // polling every 5 sec 
        const interval = setInterval(fetchStats, 5000);

        return () => clearInterval(interval);
    }, []);

    return { data, loading };
};
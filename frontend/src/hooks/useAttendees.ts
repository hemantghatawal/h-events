import { useEffect, useState } from "react";
import { getAttendees } from "../api/attendees.api";
import { useDebounce } from "./useDebounce";
import type {
    Attendee,
    GetAttendeesParams,
} from "../types/attendee.types";

export const useAttendees = () => {
    const [data, setData] = useState<Attendee[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);

    const [params, setParams] = useState<GetAttendeesParams>({
        page: 1,
        limit: 10,
    });

    const debouncedSearch = useDebounce(params.search, 300);

    const fetchAttendees = async () => {
        try {
            setLoading(true);
            const res = await getAttendees({ ...params, search: debouncedSearch });
            setData(res.data);
            setTotal(res.meta.total);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAttendees();
    }, [debouncedSearch, params]);

    return { data, total, loading, params, setParams, refresh: fetchAttendees };
};
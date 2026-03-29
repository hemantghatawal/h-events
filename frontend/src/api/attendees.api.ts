import { api } from "./client";
import type {
    GetAttendeesParams,
    GetAttendeesResponse,
} from "../types/attendee.types";
import type { AttendeeStatus } from "../types/attendee.types";

export const getAttendees = async (
    params: GetAttendeesParams
): Promise<GetAttendeesResponse> => {
    const res = await api.get("/attendees", { params });
    return res.data;
};

export const updateAttendeeStatus = async (id: string, status: AttendeeStatus) => {
    const res = await api.patch(`/attendees/${id}/status`, { status });
    return res.data;
};

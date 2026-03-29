export type AttendeeStatus = "CONFIRMED" | "CANCELLED" | "WAITLISTED";

export interface CheckInInfo {
    id: string;
    stationId: string;
    scannedAt: string;
    processedAt: string;
}

export interface Attendee {
    id: string;
    name: string;
    email: string;
    status: AttendeeStatus;
    tier: string;
    checkIn: CheckInInfo | null;
}

export interface GetAttendeesParams {
    search?: string;
    status?: AttendeeStatus;
    tier?: string;
    page: number;
    limit: number;
}

export interface GetAttendeesMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface GetAttendeesResponse {
    data: Attendee[];
    meta: GetAttendeesMeta;
}
import { api } from "./client";
import type { CheckInRequest, CheckInResponse } from "../types/checkin.types";

export const checkInApi = async (data: CheckInRequest) => {
  const res = await api.post<CheckInResponse>("/check-in", data);
  return res.data;
};
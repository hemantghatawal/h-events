import { api } from "./client";
import type { GetAttendeesParams } from "../types/attendee.types";

export const exportAttendeesCSV = async (params: Omit<GetAttendeesParams, "page" | "limit">) => {
  const res = await api.get("/attendees/export", {
    params,
    responseType: "blob",
  });

  const url = URL.createObjectURL(new Blob([res.data], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "attendees.csv";
  a.click();
  URL.revokeObjectURL(url);
};

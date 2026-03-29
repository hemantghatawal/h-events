import { api } from "./client";

export interface Station {
  id: string;
  name: string;
}

export const getStations = async (): Promise<Station[]> => {
  const res = await api.get("/stations");
  return res.data;
};

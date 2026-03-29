import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";

export const getStations = async (_req: Request, res: Response) => {
  try {
    const stations = await prisma.station.findMany({ orderBy: { name: "asc" } });
    return res.json(stations);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

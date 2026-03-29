import type { Request, Response } from "express";
// import { prisma } from "../db";
import { prisma } from "../../lib/prisma";
import { Status } from "../../generated/prisma/enums";

export const batchCheckIn = async (req: Request, res: Response) => {
  const { scans } = req.body;

  if (!Array.isArray(scans)) {
    return res.status(400).json({ message: "Invalid scans array" });
  }

  const promises = scans.map(async (scan: any) => {
    const { qrToken, stationId, scannedAt } = scan;

    try {
      // 1. Find attendee
      const attendee = await prisma.attendee.findUnique({
        where: { qrToken }
      });

      if (!attendee) {
        return { qrToken, status: "INVALID" };
      }

      // 2. Status check
      if (attendee.status !== Status.CONFIRMED) {
        return { qrToken, status: "NOT_CONFIRMED", attendeeStatus: attendee.status };
      }

      // 3. Try check-in
      await prisma.checkIn.create({
        data: {
          attendeeId: attendee.id,
          stationId,
          scannedAt: new Date(scannedAt),
          result: "SUCCESS"
        }
      });

      return { qrToken, status: "SUCCESS" };

    } catch (error: any) {
      if (error.code === "P2002") {
        return { qrToken, status: "DUPLICATE" };
      }

      return { qrToken, status: "ERROR" };
    }
  });

  // 🔥 THIS IS THE MAGIC
  const settledResults = await Promise.allSettled(promises);

  const results = settledResults.map((res) =>
    res.status === "fulfilled"
      ? res.value
      : { qrToken: "UNKNOWN", status: "ERROR" }
  );

  return res.json({ results });
};
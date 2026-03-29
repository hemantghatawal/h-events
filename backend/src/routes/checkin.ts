import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { Status } from "../../generated/prisma/enums";

export const checkIn = async (req: Request, res: Response) => {
  const { qrToken, stationId, scannedAt, email, phone } = req.body;

  if (!qrToken && !email && !phone) {
    return res.status(400).json({ message: "Provide qrToken, email, or phone" });
  }

  let attendee: Awaited<ReturnType<typeof prisma.attendee.findUnique>> | null = null;

  try {
    // 1. Find attendee — QR takes priority, else email/phone lookup
    attendee = qrToken
      ? await prisma.attendee.findUnique({ where: { qrToken } })
      : await prisma.attendee.findFirst({
          where: {
            OR: [
              email ? { email } : undefined,
              phone ? { phone } : undefined,
            ].filter(Boolean) as any
          }
        });

    if (!attendee) {
      return res.status(404).json({ message: "Attendee not found" });
    }

    // 2. Status check + create inside a serializable transaction
    // This prevents two concurrent requests from both passing the status check
    // and both attempting to insert — only one wins, the other gets P2002
    const checkIn = await prisma.$transaction(async (tx) => {
      const fresh = await tx.attendee.findUnique({ where: { id: attendee!.id } });

      if (!fresh || fresh.status !== Status.CONFIRMED) {
        throw new Error(`INVALID_STATUS:${fresh?.status ?? "NOT_FOUND"}`);
      }

      return tx.checkIn.create({
        data: {
          attendeeId: fresh.id,
          stationId,
          scannedAt: new Date(scannedAt),
          result: "SUCCESS",
        },
      });
    }, { isolationLevel: "Serializable" });

    return res.json({
      message: "Checked in successfully",
      data: checkIn
    });

  } catch (error: any) {
    if (error.message?.startsWith("INVALID_STATUS:")) {
      const status = error.message.split(":")[1];
      return res.status(400).json({ message: `Cannot check-in. Status: ${status}` });
    }

    if (error.code === "P2002") {
      const existing = await prisma.checkIn.findUnique({
        where: { attendeeId: attendee!.id },
        include: { station: { select: { name: true } } }
      });
      const stationName = existing?.station?.name ?? "another station";
      return res.status(409).json({ message: `Already checked in at ${stationName}` });
    }

    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

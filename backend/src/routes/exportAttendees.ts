import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { Status, Tier } from "../../generated/prisma/enums";

export const exportAttendees = async (req: Request, res: Response) => {
  const { search, status, tier } = req.query;

  try {
    const attendees = await prisma.attendee.findMany({
      where: {
        AND: [
          search
            ? {
                OR: [
                  { name: { contains: search as string, mode: "insensitive" } },
                  { email: { contains: search as string, mode: "insensitive" } },
                ],
              }
            : {},
          status ? { status: status as Status } : {},
          tier ? { tier: tier as Tier } : {},
        ],
      },
      orderBy: { name: "asc" },
      include: { checkIn: { select: { processedAt: true, stationId: true } } },
    });

    const header = "Name,Email,Phone,Status,Tier,CheckedIn,CheckedInAt,StationId";

    const rows = attendees.map((a) => {
      const checkedIn = a.checkIn ? "YES" : "NO";
      const checkedInAt = a.checkIn?.processedAt?.toISOString() ?? "";
      const stationId = a.checkIn?.stationId ?? "";
      // wrap fields in quotes to handle commas in names
      return [
        `"${a.name}"`,
        `"${a.email}"`,
        `"${a.phone ?? ""}"`,
        a.status,
        a.tier,
        checkedIn,
        checkedInAt,
        stationId,
      ].join(",");
    });

    const csv = [header, ...rows].join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=attendees.csv");
    return res.send(csv);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

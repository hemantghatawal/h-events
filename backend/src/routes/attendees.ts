import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { Status, Tier } from "../../generated/prisma/enums";

export const getAttendees = async (req: Request, res: Response) => {
  const { search, status, tier, page = "1", limit = "10" } = req.query;

  const pageNumber = parseInt(page as string);
  const pageSize = parseInt(limit as string);

  const skip = (pageNumber - 1) * pageSize;

  try {
    const attendees = await prisma.attendee.findMany({
      where: {
        AND: [
          search
            ? {
                OR: [
                  { name: { contains: search as string, mode: "insensitive" } },
                  { email: { contains: search as string, mode: "insensitive" } }
                ]
              }
            : {},
          status ? { status: status as Status } : {},
          tier ? { tier: tier as Tier } : {}
        ]
      },
      skip,
      take: pageSize,
      orderBy: { name: "asc" },
      include: { checkIn: true }
    });

    const total = await prisma.attendee.count({
      where: {
        AND: [
          search
            ? {
                OR: [
                  { name: { contains: search as string, mode: "insensitive" } },
                  { email: { contains: search as string, mode: "insensitive" } }
                ]
              }
            : {},
          status ? { status: status as Status } : {},
          tier ? { tier: tier as Tier } : {}
        ]
      }
    });

    return res.json({
      data: attendees,
      meta: {
        total,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize)
      }
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};
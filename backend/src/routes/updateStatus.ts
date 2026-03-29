import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { Status } from "../../generated/prisma/enums";

const validStatuses = Object.values(Status);

export const updateAttendeeStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });
  }

  try {
    const attendee = await prisma.attendee.update({
      where: { id },
      data: { status },
    });

    return res.json({ message: "Status updated", data: attendee });
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Attendee not found" });
    }
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

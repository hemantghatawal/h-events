import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { Status } from "../../generated/prisma/enums";

export const getStats = async (req: Request, res: Response) => {
    try {
        // 🔥 1. Total confirmed attendees
        const totalConfirmed = await prisma.attendee.count({
            where: { status: Status.CONFIRMED },
        });

        // 🔥 2. Total checked-in
        const totalCheckedIn = await prisma.checkIn.count();

        // 3. Checked-in per tier (join CheckIn → Attendee)
        const perTierRaw = await prisma.checkIn.groupBy({
            by: ["attendeeId"],
            _count: { id: true },
        });

        const checkedInAttendeeIds = perTierRaw.map((r) => r.attendeeId);

        const tierCounts = await prisma.attendee.groupBy({
            by: ["tier"],
            where: { id: { in: checkedInAttendeeIds } },
            _count: { id: true },
        });

        const perTier = tierCounts.map((item) => ({
            tier: item.tier,
            count: item._count.id,
        }));

        // 🔥 4. Per station breakdown (with name)
        const perStationRaw = await prisma.checkIn.groupBy({
            by: ["stationId"],
            _count: { id: true },
        });

        // 👉 fetch station names
        const stationIds = perStationRaw.map((s) => s.stationId);

        const stations = await prisma.station.findMany({
            where: { id: { in: stationIds } },
            select: { id: true, name: true },
        });

        const stationMap = new Map(
            stations.map((s) => [s.id, s.name])
        );

        const perStation = perStationRaw.map((item) => ({
            stationId: item.stationId,
            stationName: stationMap.get(item.stationId) || "Unknown",
            count: item._count.id,
        }));

        // check last 5 minutes
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

        const recentCheckIns = await prisma.checkIn.count({
            where: {
                processedAt: {
                    gte: fiveMinutesAgo,
                },
            },
        });

        const checkInRate = recentCheckIns / 5;


        return res.json({
            totalCheckedIn,
            totalConfirmed,
            perTier,
            perStation,
            checkInRate,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error" });
    }
};
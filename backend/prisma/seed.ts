import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { Status, Tier } from "../generated/prisma/enums";
import { faker } from "@faker-js/faker";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

function getTier(index: number): Tier {
  if (index % 20 < 3) return Tier.VIP;
  if (index % 20 < 8) return Tier.EARLY_BIRD;
  return Tier.GENERAL;
}

interface AttendeeInput {
  name: string; email: string; phone: string;
  status: Status; tier: Tier; qrToken: string;
}

function makeAttendees(): AttendeeInput[] {
  const emails = new Set<string>();
  const phones = new Set<string>();
  const attendees: AttendeeInput[] = [];

  const push = (status: Status, count: number) => {
    for (let i = 0; i < count; i++) {
      let email: string, phone: string;

      // ensure uniqueness
      do { email = faker.internet.email(); } while (emails.has(email));
      do { phone = faker.phone.number({ style: "international" }); } while (phones.has(phone));

      emails.add(email);
      phones.add(phone);

      attendees.push({
        name: faker.person.fullName(),
        email,
        phone,
        status,
        tier: getTier(attendees.length),
        qrToken: faker.string.uuid(),
      });
    }
  };

  push(Status.CONFIRMED, 300);
  push(Status.WAITLISTED, 20);
  push(Status.CANCELLED, 15);

  return attendees;
}

async function main() {
  await prisma.checkIn.deleteMany();
  await prisma.attendee.deleteMany();
  await prisma.station.deleteMany();

  await prisma.station.createMany({
    data: [
      { name: "Station A" },
      { name: "Station B" },
      { name: "VIP Gate" },
    ],
  });

  const attendees = makeAttendees();

  for (let i = 0; i < attendees.length; i += 100) {
    await prisma.attendee.createMany({ data: attendees.slice(i, i + 100) });
  }

  console.log(`Seeded ${attendees.length} attendees and 3 stations.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

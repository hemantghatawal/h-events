import express from "express";
import cors from "cors";
import { checkIn } from "./routes/checkin";
import { batchCheckIn } from "./routes/batchCheckin";
import { getAttendees } from "./routes/attendees";
import { getStats } from "./routes/stats";
import { exportAttendees } from "./routes/exportAttendees";
import { updateAttendeeStatus } from "./routes/updateStatus";
import { getStations } from "./routes/stations";

const app = express();
app.use(
  cors({
    origin: "http://localhost:5174"
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World");
});

//routes
app.post("/check-in", checkIn);
app.post("/batch-check-in", batchCheckIn);
app.get("/attendees", getAttendees);
app.get("/attendees/export", exportAttendees);
app.patch("/attendees/:id/status", updateAttendeeStatus);
app.get("/stations", getStations);
app.get("/stats", getStats);

app.listen(3000, () => {
  console.log("Server running on port http://localhost:3000/");
});
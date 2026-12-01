// Stage 2: Bookings API
//
//   GET    /api/bookings       -> return the full list of bookings
//   POST   /api/bookings       -> create a new booking, save it to bookings.json
//   PUT    /api/bookings/:id   -> edit a booking (stretch goal)
//   DELETE /api/bookings/:id   -> remove a booking by id
//
// A booking object looks like this:
// {
//   "id": "1735689600000",
//   "roomId": "r1",
//   "clubName": "Chess Club",
//   "date": "2026-10-01",
//   "startTime": "14:00",
//   "endTime": "15:00",
//   "purpose": "Weekly meeting",
//   "bookedBy": "Jesse"          // optional (stretch goal)
// }

const express = require("express");
const router = express.Router();
const { readData, writeData } = require("../utils/jsonStore");

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const FIELDS = ["roomId", "clubName", "date", "startTime", "endTime", "purpose", "bookedBy"];

// Copy only the fields we expect from the request body, trimmed.
function pickFields(body) {
  const picked = {};
  FIELDS.forEach((field) => {
    if (typeof body[field] === "string") {
      picked[field] = body[field].trim();
    }
  });
  return picked;
}

// Returns an error message string, or null if the booking is fine.
// ignoreId lets PUT skip the booking being edited when checking overlaps.
function validateBooking(booking, ignoreId) {
  const required = ["roomId", "clubName", "date", "startTime", "endTime", "purpose"];
  for (const field of required) {
    if (!booking[field]) {
      return `Missing required field: ${field}`;
    }
  }

  if (!DATE_PATTERN.test(booking.date) || Number.isNaN(Date.parse(booking.date))) {
    return "date must look like YYYY-MM-DD";
  }
  if (!TIME_PATTERN.test(booking.startTime) || !TIME_PATTERN.test(booking.endTime)) {
    return "startTime and endTime must look like HH:MM (24-hour)";
  }
  if (booking.endTime <= booking.startTime) {
    return "endTime must be after startTime";
  }

  const rooms = readData("rooms.json");
  if (!rooms.some((room) => room.id === booking.roomId)) {
    return "That room does not exist";
  }

  // Stretch goal: no double-booking. Two time ranges overlap when each one
  // starts before the other ends. ("HH:MM" strings compare correctly as text.)
  const bookings = readData("bookings.json");
  const clash = bookings.find(
    (other) =>
      other.id !== ignoreId &&
      other.roomId === booking.roomId &&
      other.date === booking.date &&
      booking.startTime < other.endTime &&
      booking.endTime > other.startTime
  );
  if (clash) {
    return `That room is already booked by ${clash.clubName} from ${clash.startTime} to ${clash.endTime}`;
  }

  return null;
}

// GET /api/bookings
router.get("/", (req, res) => {
  const bookings = readData("bookings.json");
  res.json(bookings);
});

// POST /api/bookings
router.post("/", (req, res) => {
  const data = pickFields(req.body || {});

  const error = validateBooking(data);
  if (error) {
    return res.status(400).json({ error });
  }

  const bookings = readData("bookings.json");
  const newBooking = {
    id: Date.now().toString(),
    ...data,
  };
  bookings.push(newBooking);
  writeData("bookings.json", bookings);

  res.status(201).json(newBooking);
});

// PUT /api/bookings/:id
router.put("/:id", (req, res) => {
  const bookings = readData("bookings.json");
  const index = bookings.findIndex((b) => b.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Booking not found" });
  }

  const updated = { ...bookings[index], ...pickFields(req.body || {}), id: req.params.id };

  const error = validateBooking(updated, req.params.id);
  if (error) {
    return res.status(400).json({ error });
  }

  bookings[index] = updated;
  writeData("bookings.json", bookings);
  res.json(updated);
});

// DELETE /api/bookings/:id
router.delete("/:id", (req, res) => {
  const bookings = readData("bookings.json");
  const remaining = bookings.filter((b) => b.id !== req.params.id);

  if (remaining.length === bookings.length) {
    return res.status(404).json({ error: "Booking not found" });
  }

  writeData("bookings.json", remaining);
  res.status(200).json({ message: "Booking canceled" });
});

module.exports = router;

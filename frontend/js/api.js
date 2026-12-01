// api.js
//
// This file is the ONLY place that talks to the backend.
// rooms.js / booking.js / my-bookings.js all call the functions below -
// they never use fetch() directly.
//
// This is the STAGE 3 (integrated) version: every function calls the
// Express server. For the Stage 1 mock-data version, see the comments
// in the original skeleton or ask for the mock file.

// Shared helper: run fetch, parse the JSON, and throw an Error with the
// server's message if the response was not OK (so callers can show it).
async function request(url, options) {
  const response = await fetch(url, options);

  let body = null;
  try {
    body = await response.json();
  } catch (e) {
    // The response had no JSON body - that's fine.
  }

  if (!response.ok) {
    throw new Error((body && body.error) || `Request failed (${response.status})`);
  }
  return body;
}

// ---------- Rooms ----------

async function getRooms() {
  return await request("/api/rooms");
}

async function getRoomById(id) {
  return await request(`/api/rooms/${encodeURIComponent(id)}`);
}

// ---------- Bookings ----------

async function getBookings() {
  return await request("/api/bookings");
}

async function createBooking(bookingData) {
  // bookingData looks like:
  // { roomId, clubName, date, startTime, endTime, purpose, bookedBy }
  return await request("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bookingData),
  });
}

async function updateBooking(id, changes) {
  return await request(`/api/bookings/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });
}

async function deleteBooking(id) {
  return await request(`/api/bookings/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

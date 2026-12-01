// my-bookings.js
//
// Renders the list of bookings on my-bookings.html and lets the
// user cancel a booking.

// Booking text comes from users, so escape it before putting it in HTML.
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// "2026-10-01" -> "Thu, Oct 1, 2026" (built from parts to avoid time zone shifts)
function formatDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// "14:00" -> "2:00 PM"
function formatTime(hhmm) {
  const [hour, minute] = hhmm.split(":").map(Number);
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${((hour + 11) % 12) + 1}:${String(minute).padStart(2, "0")} ${suffix}`;
}

function bookingToHtml(booking, roomNames) {
  const roomName = roomNames[booking.roomId] || booking.roomId;
  const bookedBy = booking.bookedBy
    ? `<div>Booked by ${escapeHtml(booking.bookedBy)}</div>`
    : "";

  return `
    <div class="booking-item">
      <div>
        <strong>${escapeHtml(booking.clubName)}</strong> in ${escapeHtml(roomName)}
        <div>${formatDate(booking.date)}, ${formatTime(booking.startTime)} to ${formatTime(booking.endTime)}</div>
        <div>${escapeHtml(booking.purpose)}</div>
        ${bookedBy}
      </div>
      <button type="button" data-id="${escapeHtml(booking.id)}">Cancel</button>
    </div>
  `;
}

async function renderBookings() {
  const container = document.getElementById("bookings-list");

  try {
    const [bookings, rooms] = await Promise.all([getBookings(), getRooms()]);

    if (!bookings || bookings.length === 0) {
      container.innerHTML = "<p>No bookings yet. Head to Book a Room to make one.</p>";
      return;
    }

    // Soonest first
    bookings.sort((a, b) =>
      (a.date + a.startTime).localeCompare(b.date + b.startTime)
    );

    const roomNames = {};
    rooms.forEach((room) => {
      roomNames[room.id] = room.name;
    });

    container.innerHTML = bookings
      .map((booking) => bookingToHtml(booking, roomNames))
      .join("");

    container.querySelectorAll("button[data-id]").forEach((button) => {
      button.addEventListener("click", () => handleCancelClick(button.dataset.id));
    });
  } catch (err) {
    container.innerHTML = `<p class="status-message error">Could not load bookings: ${escapeHtml(err.message)}</p>`;
  }
}

async function handleCancelClick(bookingId) {
  if (!confirm("Cancel this booking?")) return;

  try {
    await deleteBooking(bookingId);
  } catch (err) {
    alert(err.message);
  }
  await renderBookings();
}

document.addEventListener("DOMContentLoaded", renderBookings);

// booking.js
//
// Handles the "Book a Room" form on booking.html.

async function populateRoomSelect() {
  const select = document.getElementById("room-select");

  try {
    const rooms = await getRooms();
    rooms.forEach((room) => {
      const option = document.createElement("option");
      option.value = room.id;
      option.textContent = `${room.name} (up to ${room.capacity})`;
      select.appendChild(option);
    });
  } catch (err) {
    showStatus(`Could not load rooms: ${err.message}`, "error");
  }
}

function showStatus(message, type) {
  const statusEl = document.getElementById("form-status");
  statusEl.textContent = message;
  statusEl.className = type ? `status-message ${type}` : "status-message";
}

// Returns an error message, or null if the booking looks fine.
function validateBookingData(data) {
  if (!data.roomId) return "Please choose a room.";
  if (!data.clubName) return "Please enter your club name.";
  if (!data.date) return "Please choose a date.";
  if (!data.startTime || !data.endTime) return "Please choose a start and end time.";
  if (data.endTime <= data.startTime) return "End time must be after start time.";
  if (!data.purpose) return "Please describe the purpose of the meeting.";
  return null;
}

async function handleBookingSubmit(event) {
  event.preventDefault();

  const bookingData = {
    roomId: document.getElementById("room-select").value,
    clubName: document.getElementById("club-name").value.trim(),
    bookedBy: document.getElementById("booked-by").value.trim(),
    date: document.getElementById("date").value,
    startTime: document.getElementById("start-time").value,
    endTime: document.getElementById("end-time").value,
    purpose: document.getElementById("purpose").value.trim(),
  };

  const problem = validateBookingData(bookingData);
  if (problem) {
    showStatus(problem, "error");
    return;
  }

  const button = event.target.querySelector("button[type=submit]");
  button.disabled = true;

  try {
    await createBooking(bookingData);
    event.target.reset();
    showStatus("Room booked! You can see it under My Bookings.", "success");
  } catch (err) {
    showStatus(err.message, "error");
  } finally {
    button.disabled = false;
  }
}

// Stop people from picking a date in the past.
function setMinimumDate() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  document.getElementById("date").min = local.toISOString().slice(0, 10);
}

document.addEventListener("DOMContentLoaded", () => {
  setMinimumDate();
  populateRoomSelect();
  document
    .getElementById("booking-form")
    .addEventListener("submit", handleBookingSubmit);
});

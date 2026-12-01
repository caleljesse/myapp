// rooms.js
//
// Renders the list of rooms on index.html.
// Stretch goal added: filter rooms by minimum capacity.

let allRooms = [];

function showRooms() {
  const container = document.getElementById("room-list");
  const minCapacity = parseInt(document.getElementById("min-capacity").value, 10);

  const rooms = Number.isNaN(minCapacity)
    ? allRooms
    : allRooms.filter((room) => room.capacity >= minCapacity);

  if (!rooms || rooms.length === 0) {
    container.innerHTML = "<p>No rooms available for that size.</p>";
    return;
  }

  container.innerHTML = rooms.map(roomToCardHtml).join("");
}

async function renderRooms() {
  const container = document.getElementById("room-list");
  try {
    allRooms = await getRooms();
    showRooms();
  } catch (err) {
    container.innerHTML = `<p class="status-message error">Could not load rooms: ${err.message}</p>`;
  }
}

function roomToCardHtml(room) {
  const equipmentList = room.equipment
    .map((item) => `<li>${item}</li>`)
    .join("");

  const foodBadge = room.foodAllowed
    ? `<span class="badge food-yes">Food Allowed</span>`
    : `<span class="badge food-no">No Food</span>`;

  return `
    <div class="room-card">
      <h3>${room.name}</h3>
      <p><strong>Capacity:</strong> ${room.capacity} people</p>
      <p><strong>Equipment:</strong></p>
      <ul>${equipmentList}</ul>
      ${foodBadge}
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  renderRooms();
  document.getElementById("min-capacity").addEventListener("input", showRooms);
});

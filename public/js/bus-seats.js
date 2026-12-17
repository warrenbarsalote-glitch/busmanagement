/* bus-seats.js — Seat Map */

function renderSeatMap() {
    const container = document.getElementById("seatMapContainer");
    if (!container) return;

    const canManage = hasPermission("manage_bookings");

    const dateFilter = (document.getElementById("seatDateFilter") || {}).value || "";
    const destFilter = (document.getElementById("seatDestFilter") || {}).value || "";

    const destSelect = document.getElementById("seatDestFilter");
    if (destSelect) {
        const current = destSelect.value;
        const dests = [...new Set(schedules.map(s => s.destination).filter(Boolean))];
        destSelect.innerHTML = `<option value="">All Destinations</option>` +
            dests.map(d => `<option value="${d}">${d}</option>`).join("");
        if (current) destSelect.value = current;
    }

    let filtered = [...schedules];
    if (dateFilter) filtered = filtered.filter(s => s.date === dateFilter);
    if (destFilter) filtered = filtered.filter(s => s.destination === destFilter);

    if (filtered.length === 0) {
        container.innerHTML = `<div class="no-users" style="padding:40px;"><strong>No trips found</strong><span>Select a date and destination</span></div>`;
        return;
    }

    filtered.sort((a, b) => (a.departureTime || "").localeCompare(b.departureTime || ""));

    container.innerHTML = filtered.map(s => {
        const bus = buses.find(b => b.id === s.busId);
        const driver = busDrivers.find(d => d.id === s.driverId);
        const conductor = busDrivers.find(d => d.id === s.conductorId);
        const seats = busSeats.filter(seat => seat.scheduleId === s.id)
            .sort((a, b) => parseInt(a.seat, 10) - parseInt(b.seat, 10));
        const booked = seats.filter(seat => seat.status === "booked").length;

        const rowsHtml = buildSeatRows(seats, s.id, canManage);

        const driverBtn = driver
            ? `<div class="seat-bus-label-btn driver seat-crew-clickable" onclick="showCrewDetail(${driver.id})">Driver · ${driver.name}</div>`
            : `<div class="seat-bus-label-btn driver" style="opacity:0.5;">Driver · Unassigned</div>`;

        const conductorBtn = conductor
            ? `<div class="seat-bus-label-btn conductor seat-crew-clickable" onclick="showCrewDetail(${conductor.id})">Conductor · ${conductor.name}</div>`
            : `<div class="seat-bus-label-btn conductor" style="opacity:0.5;">Conductor · Unassigned</div>`;

        return `<div class="seat-trip-card">
            <div class="seat-trip-header">
                <strong>🚌 ${bus ? bus.plate : "Bus #" + s.busId} → ${s.destination}</strong>
                <span class="seat-trip-meta">${s.date} · ${s.departureTime} · ${booked}/${seats.length} booked</span>
            </div>
            <div class="seat-legend">
                <div class="seat-legend-item"><div class="seat-legend-swatch" style="background:#0e2a1a;border-color:#134d2d;"></div> Available</div>
                <div class="seat-legend-item"><div class="seat-legend-swatch" style="background:#2a0e0e;border-color:#5a1c1c;"></div> Booked</div>
            </div>
            <div class="seat-bus-layout">
                <div class="seat-bus-labels">${driverBtn}${conductorBtn}</div>
                <div class="seat-bus-rows">${rowsHtml}</div>
            </div>
        </div>`;
    }).join("");
}

function buildSeatRows(seats, scheduleId, canManage) {
    let html = "";
    let i = 0;

    while (i + 4 <= seats.length) {
        if (seats.length - i === 5) break;
        const left = seats.slice(i, i + 2);
        const right = seats.slice(i + 2, i + 4);
        html += `<div class="seat-bus-row">
            ${seatCell(left[0], scheduleId, canManage)}
            ${seatCell(left[1], scheduleId, canManage)}
            <div class="seat-bus-aisle"></div>
            ${seatCell(right[0], scheduleId, canManage)}
            ${seatCell(right[1], scheduleId, canManage)}
        </div>`;
        i += 4;
    }

    if (seats.length - i === 5) {
        html += `<div class="seat-bus-row seat-bus-row-five">
            ${seatCell(seats[i], scheduleId, canManage)}
            ${seatCell(seats[i + 1], scheduleId, canManage)}
            ${seatCell(seats[i + 2], scheduleId, canManage)}
            ${seatCell(seats[i + 3], scheduleId, canManage)}
            ${seatCell(seats[i + 4], scheduleId, canManage)}
        </div>`;
        i += 5;
    } else {
        while (i < seats.length) {
            const remaining = seats.length - i;
            if (remaining >= 4) {
                const left = seats.slice(i, i + 2);
                const right = seats.slice(i + 2, i + 4);
                html += `<div class="seat-bus-row">
                    ${seatCell(left[0], scheduleId, canManage)}
                    ${seatCell(left[1], scheduleId, canManage)}
                    <div class="seat-bus-aisle"></div>
                    ${seatCell(right[0], scheduleId, canManage)}
                    ${seatCell(right[1], scheduleId, canManage)}
                </div>`;
                i += 4;
            } else if (remaining === 2) {
                html += `<div class="seat-bus-row">
                    ${seatCell(seats[i], scheduleId, canManage)}
                    ${seatCell(seats[i + 1], scheduleId, canManage)}
                    <div class="seat-bus-aisle"></div>
                    <div class="seat-bus-aisle"></div>
                    <div class="seat-bus-aisle"></div>
                </div>`;
                i += 2;
            } else if (remaining === 1) {
                html += `<div class="seat-bus-row seat-bus-row-single">
                    <div class="seat-bus-aisle"></div>
                    <div class="seat-bus-aisle"></div>
                    ${seatCell(seats[i], scheduleId, canManage)}
                    <div class="seat-bus-aisle"></div>
                    <div class="seat-bus-aisle"></div>
                </div>`;
                i += 1;
            } else {
                i += 1;
            }
        }
    }
    return html;
}

function seatCell(seat, scheduleId, canManage) {
    if (!seat) return `<div class="seat-cell" style="visibility:hidden;"></div>`;
    const cls = seat.status === "booked" ? "seat-booked" : "seat-unbooked";
    let onclick = "";
    let cursorStyle = "";

    if (seat.status === "booked") {
        onclick = `title="Booked"`;
    } else if (canManage) {
        onclick = `onclick="openBookFromSeat(${scheduleId}, '${seat.seat}')" title="Click to book"`;
    } else {
        onclick = `title="View only"`;
        cursorStyle = `style="cursor:default;"`;
    }

    return `<div class="seat-cell ${cls}" ${onclick} ${cursorStyle}>${seat.seat}</div>`;
}

function showCrewDetail(crewId) {
    const c = busDrivers.find(d => d.id === crewId);
    if (!c) return;
    const nameEl = document.getElementById("crewDetailName");
    const roleEl = document.getElementById("crewDetailRole");
    const avatarEl = document.getElementById("crewDetailAvatar");
    const displayName = c.name || "—";
    const displayRole = (c.role || "driver").charAt(0).toUpperCase() + (c.role || "driver").slice(1).toLowerCase();
    if (nameEl) nameEl.textContent = displayName;
    if (roleEl) roleEl.textContent = displayRole;
    if (avatarEl) {
        const initials = (typeof getInitials === "function") ? getInitials(displayName) : displayName.charAt(0);
        const color = (typeof getUserColor === "function") ? getUserColor(c.userId || c.id) : "#4a90e2";
        const contrast = (typeof getContrastColor === "function") ? getContrastColor(color) : "#fff";
        avatarEl.textContent = initials;
        avatarEl.style.background = color;
        avatarEl.style.color = contrast;
    }
    document.getElementById("crewDetailModal").classList.add("show");
}

function closeCrewDetailModal() {
    document.getElementById("crewDetailModal").classList.remove("show");
}

function openBookFromSeat(scheduleId, seatNum) {
    if (!hasPermission("manage_bookings")) {
        alert("You don't have permission to book seats.");
        return;
    }
    if (typeof openReservationModal === "function") {
        openReservationModal(null, scheduleId, seatNum);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const dateF = document.getElementById("seatDateFilter");
    if (dateF) dateF.addEventListener("change", renderSeatMap);
    const destF = document.getElementById("seatDestFilter");
    if (destF) destF.addEventListener("change", renderSeatMap);
});

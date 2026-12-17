/* bus-reservations.js */

let editReservationId = null;

function renderReservations() {
    const tbody = document.getElementById("reservationTableBody");
    if (!tbody) return;

    const canManage = hasPermission("manage_bookings");

    const addBtn = document.querySelector('button[onclick="openReservationModal()"]');
    if (addBtn) addBtn.style.display = canManage ? "" : "none";

    document.getElementById("totalReservationsCount").textContent = reservations.length;
    document.getElementById("confirmedReservationsCount").textContent =
        reservations.filter(r => r.status === "Confirmed").length;
    document.getElementById("pendingReservationsCount").textContent =
        reservations.filter(r => r.status === "Pending").length;

    const search = ((document.getElementById("reservationSearchInput") || {}).value || "").toLowerCase().trim();
    let filtered = [...reservations];
    if (search) {
        filtered = filtered.filter(r =>
            (r.customerName || "").toLowerCase().includes(search) ||
            (r.customerMobile || "").toLowerCase().includes(search) ||
            (r.draftOff || "").toLowerCase().includes(search) ||
            String(r.seat || "").includes(search)
        );
    }

    filtered.sort((a, b) => (b.bookedAt || "").localeCompare(a.bookedAt || ""));

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9"><div class="no-users"><strong>No reservations</strong><span>Book a seat from the Seat Map</span></div></td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(r => {
        const sched = schedules.find(s => s.id === r.scheduleId);
        const bus = sched ? buses.find(b => b.id === sched.busId) : null;
        const statusClass = r.status === "Confirmed" ? "status-active" :
            (r.status === "Cancelled" ? "status-inactive" : "status-active");
        const fareLabel = (typeof formatCurrency === "function") ? formatCurrency(r.amount) : ("₱" + (Number(r.amount) || 0).toFixed(2));

        let actions;
        if (canManage) {
            actions = `<div class="actions">
                <button class="view-btn" onclick="printTicket(${r.id})">Print</button>
                ${r.status !== "Cancelled" ? `<button class="delete-btn" onclick="unbookReservation(${r.id})">Unbook</button>` : ""}
                <button class="delete-btn" onclick="deleteReservation(${r.id})">Delete</button>
               </div>`;
        } else {
            actions = `<div class="actions">
                <button class="view-btn" onclick="printTicket(${r.id})">Print</button>
               </div>`;
        }

        return `<tr>
            <td>${r.customerName || "—"}</td>
            <td>${r.customerMobile || "—"}</td>
            <td>${bus ? bus.plate : "—"}</td>
            <td>${sched ? sched.date : "—"}</td>
            <td>${sched ? sched.departureTime : "—"}</td>
            <td>${r.seat || "—"}</td>
            <td>${fareLabel}</td>
            <td><span class="status-badge ${statusClass}">${r.status || "—"}</span></td>
            <td>${actions}</td>
        </tr>`;
    }).join("");
}

function openReservationModal(id, scheduleId, seatNum) {
    if (!hasPermission("manage_bookings")) {
        alert("You don't have permission to manage reservations.");
        return;
    }
    editReservationId = id || null;
    const modal = document.getElementById("reservationModal");
    document.getElementById("reservationModalTitle").textContent = id ? "Edit Reservation" : "New Reservation";
    document.getElementById("reservationId").value = id || "";

    const schedSelect = document.getElementById("resSchedule");
    schedSelect.innerHTML = schedules.map(s => {
        const bus = buses.find(b => b.id === s.busId);
        return `<option value="${s.id}">${s.date} ${s.departureTime} → ${s.destination} (${bus ? bus.plate : "#" + s.busId})</option>`;
    }).join("") || `<option value="">No schedules</option>`;

    document.getElementById("resPassengerName").value = "";
    document.getElementById("resPassengerContact").value = "";
    document.getElementById("resDraftOff").value = "";
    document.getElementById("resAmount").value = "";
    document.getElementById("resStatus").value = "Confirmed";

    if (scheduleId) schedSelect.value = scheduleId;
    loadAvailableSeats();
    if (seatNum) document.getElementById("resSeat").value = seatNum;

    if (id) {
        const r = reservations.find(x => x.id === id);
        if (r) {
            document.getElementById("resPassengerName").value = r.customerName || "";
            document.getElementById("resPassengerContact").value = r.customerMobile || "";
            document.getElementById("resDraftOff").value = r.draftOff || "";
            document.getElementById("resAmount").value = r.amount || "";
            document.getElementById("resStatus").value = r.status || "Confirmed";
            schedSelect.value = r.scheduleId;
            loadAvailableSeats();
            document.getElementById("resSeat").value = r.seat;
        }
    } else if (scheduleId) {
        const sched = schedules.find(s => s.id === scheduleId);
        if (sched) document.getElementById("resAmount").value = sched.fare || "";
    }

    modal.classList.add("show");
}

function closeReservationModal() {
    document.getElementById("reservationModal").classList.remove("show");
    editReservationId = null;
}

function loadAvailableSeats() {
    const scheduleId = parseInt(document.getElementById("resSchedule").value, 10);
    const seatSelect = document.getElementById("resSeat");
    if (!scheduleId) {
        seatSelect.innerHTML = `<option value="">Select schedule first</option>`;
        return;
    }
    const seats = busSeats.filter(s => s.scheduleId === scheduleId)
        .sort((a, b) => parseInt(a.seat, 10) - parseInt(b.seat, 10));
    const currentSeat = editReservationId
        ? (reservations.find(r => r.id === editReservationId) || {}).seat
        : null;
    seatSelect.innerHTML = seats.map(s => {
        const isBooked = s.status === "booked" && s.seat !== currentSeat;
        return `<option value="${s.seat}" ${isBooked ? "disabled" : ""}>${s.seat}${isBooked ? " (booked)" : ""}</option>`;
    }).join("") || `<option value="">No seats</option>`;

    const sched = schedules.find(s => s.id === scheduleId);
    if (sched && !document.getElementById("resAmount").value) {
        document.getElementById("resAmount").value = sched.fare || "";
    }
}

function saveReservation(e) {
    if (e) e.preventDefault();
    if (!hasPermission("manage_bookings")) {
        alert("You don't have permission to manage reservations.");
        return;
    }

    const scheduleId = parseInt(document.getElementById("resSchedule").value, 10);
    const seat = document.getElementById("resSeat").value;
    const customerName = document.getElementById("resPassengerName").value.trim();
    const customerMobile = document.getElementById("resPassengerContact").value.trim();
    const draftOff = document.getElementById("resDraftOff").value.trim();
    const amount = parseFloat(document.getElementById("resAmount").value) || 0;
    const status = document.getElementById("resStatus").value;

    if (!scheduleId || !seat || !customerName || !customerMobile) {
        showNotification("Please fill Customer Name, Mobile, Schedule, and Seat.");
        return;
    }

    const seatRecord = busSeats.find(s => s.scheduleId === scheduleId && s.seat === seat);
    if (!seatRecord) {
        showNotification("Seat not found.");
        return;
    }
    if (seatRecord.status === "booked") {
        const existing = reservations.find(r =>
            r.scheduleId === scheduleId && r.seat === seat && r.id !== editReservationId && r.status !== "Cancelled"
        );
        if (existing) {
            alert("This seat is already booked!");
            return;
        }
    }

    if (editReservationId) {
        const idx = reservations.findIndex(r => r.id === editReservationId);
        if (idx >= 0) {
            const old = reservations[idx];
            if (old.scheduleId !== scheduleId || old.seat !== seat) {
                const oldSeat = busSeats.find(s => s.scheduleId === old.scheduleId && s.seat === old.seat);
                if (oldSeat) {
                    oldSeat.status = "unbooked";
                    oldSeat.reservedBy = null;
                }
            }
            reservations[idx] = { ...old, scheduleId, seat, customerName, customerMobile, draftOff, amount, status };
            showNotification("Reservation updated.");
        }
    } else {
        const newId = reservations.length ? Math.max(...reservations.map(r => r.id)) + 1 : 1;
        reservations.push({
            id: newId, scheduleId, seat, customerName, customerMobile,
            draftOff, amount, status, bookedAt: new Date().toISOString()
        });
        showNotification("Reservation booked!");
    }

    if (status !== "Cancelled") {
        seatRecord.status = "booked";
        seatRecord.reservedBy = customerName;
    } else {
        seatRecord.status = "unbooked";
        seatRecord.reservedBy = null;
    }

    saveBusData();
    closeReservationModal();
    renderReservations();
    if (typeof renderSeatMap === "function") renderSeatMap();
    if (typeof renderPassengers === "function") renderPassengers();
    if (typeof renderBusDashboard === "function") renderBusDashboard();
    if (typeof renderBusReports === "function") renderBusReports();
}

function unbookReservation(id) {
    if (!hasPermission("manage_bookings")) {
        alert("You don't have permission.");
        return;
    }
    const r = reservations.find(x => x.id === id);
    if (!r) return;
    if (!confirm(`Unbook seat ${r.seat} for ${r.customerName}?`)) return;

    const seatRecord = busSeats.find(s => s.scheduleId === r.scheduleId && s.seat === r.seat);
    if (seatRecord) {
        seatRecord.status = "unbooked";
        seatRecord.reservedBy = null;
    }
    r.status = "Cancelled";
    saveBusData();
    showNotification("Seat unbooked.");
    renderReservations();
    if (typeof renderSeatMap === "function") renderSeatMap();
    if (typeof renderPassengers === "function") renderPassengers();
    if (typeof renderBusReports === "function") renderBusReports();
}

function deleteReservation(id) {
    if (!hasPermission("manage_bookings")) {
        alert("You don't have permission.");
        return;
    }
    const r = reservations.find(x => x.id === id);
    if (!r) return;
    if (!confirm(`Move reservation for ${r.customerName} to trash? You can restore it later.`)) return;

    moveToTrash("Reservation", r);
    const seatRecord = busSeats.find(s => s.scheduleId === r.scheduleId && s.seat === r.seat);
    if (seatRecord && r.status !== "Cancelled") {
        seatRecord.status = "unbooked";
        seatRecord.reservedBy = null;
    }
    reservations = reservations.filter(x => x.id !== id);
    saveBusData();
    showNotification("Reservation moved to trash.");
    renderReservations();
    if (typeof renderSeatMap === "function") renderSeatMap();
    if (typeof renderPassengers === "function") renderPassengers();
    if (typeof renderBusReports === "function") renderBusReports();
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("reservationForm");
    if (form) form.addEventListener("submit", saveReservation);
    const search = document.getElementById("reservationSearchInput");
    if (search) search.addEventListener("input", renderReservations);
});

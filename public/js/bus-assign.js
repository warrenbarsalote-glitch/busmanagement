/* bus-assign.js — Bus + Date + Time + Route + Driver + Conductor */

let editAssignId = null;

function renderAssignments() {
    const tbody = document.getElementById("assignTableBody");
    if (!tbody) return;

    const canManage = hasPermission("manage_assignments");

    const addBtn = document.querySelector('button[onclick="openAssignModal()"]');
    if (addBtn) addBtn.style.display = canManage ? "" : "none";

    const countEl = document.getElementById("totalAssignmentsCount");
    if (countEl) countEl.textContent = schedules.length;

    const search = ((document.getElementById("assignSearchInput") || {}).value || "").toLowerCase().trim();
    let filtered = [...schedules];
    if (search) {
        filtered = filtered.filter(s => {
            const bus = buses.find(b => b.id === s.busId);
            const driver = busDrivers.find(d => d.id === s.driverId);
            const conductor = busDrivers.find(d => d.id === s.conductorId);
            return (s.destination || "").toLowerCase().includes(search) ||
                (s.origin || "").toLowerCase().includes(search) ||
                (s.date || "").includes(search) ||
                (s.departureTime || "").toLowerCase().includes(search) ||
                (bus && (bus.plate || "").toLowerCase().includes(search)) ||
                (driver && (driver.name || "").toLowerCase().includes(search)) ||
                (conductor && (conductor.name || "").toLowerCase().includes(search));
        });
    }

    filtered.sort((a, b) =>
        (a.date || "").localeCompare(b.date || "") ||
        (a.departureTime || "").localeCompare(b.departureTime || "")
    );

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8"><div class="no-users"><strong>No assignments</strong><span>Click + Add Assignment to schedule a trip</span></div></td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(s => {
        const bus = buses.find(b => b.id === s.busId);
        const driver = busDrivers.find(d => d.id === s.driverId);
        const conductor = busDrivers.find(d => d.id === s.conductorId);
        const seatCount = busSeats.filter(seat => seat.scheduleId === s.id).length;
        const fareLabel = (typeof formatCurrency === "function") ? formatCurrency(s.fare) : ("₱" + (Number(s.fare) || 0).toFixed(2));
        const routeLabel = s.origin ? (s.origin + " → " + (s.destination || "")) : (s.destination || "—");
        const actions = canManage
            ? `<div class="actions">
                <button class="edit-btn" onclick="openAssignModal(${s.id})">Edit</button>
                <button class="delete-btn" onclick="deleteAssignment(${s.id})">Delete</button>
               </div>`
            : `<span style="color:#555;font-size:9px;">—</span>`;
        return `<tr class="assign-row">
            <td data-label="Bus">${bus ? bus.plate : "Bus #" + s.busId}</td>
            <td data-label="Date">${s.date || "—"}</td>
            <td data-label="Departure">${s.departureTime || "—"}</td>
            <td data-label="Destination">${routeLabel}</td>
            <td data-label="Driver">${driver ? driver.name : "—"}</td>
            <td data-label="Conductor">${conductor ? conductor.name : "—"}</td>
            <td data-label="Fare / Seats">${fareLabel} · ${seatCount} seats</td>
            <td data-label="Action">${actions}</td>
        </tr>`;
    }).join("");
}

function checkDuplicateAssignment(busId, date, departureTime, excludeId) {
    return schedules.some(s =>
        s.busId === busId &&
        s.date === date &&
        s.departureTime === departureTime &&
        s.id !== excludeId
    );
}

function refreshAssignDropdowns() {
    const date = (document.getElementById("assignDate") || {}).value || "";
    const time = (document.getElementById("assignTime") || {}).value || "";
    const currentBusId = parseInt(document.getElementById("assignBus").value, 10);
    const currentDriverId = parseInt(document.getElementById("assignDriver").value, 10) || null;
    const currentConductorId = parseInt(document.getElementById("assignConductor").value, 10) || null;

    const busSelect = document.getElementById("assignBus");
    const availableBuses = buses.filter(b => b.status !== "Maintenance");
    if (availableBuses.length === 0) {
        busSelect.innerHTML = `<option value="">No available buses</option>`;
    } else {
        busSelect.innerHTML = availableBuses.map(b => {
            const busy = date && time && schedules.some(s =>
                s.id !== editAssignId &&
                s.date === date &&
                s.departureTime === time &&
                s.busId === b.id
            );
            return `<option value="${b.id}" ${busy ? "disabled" : ""}>${b.plate} — ${b.model}${busy ? " (Busy)" : ""}</option>`;
        }).join("");
    }
    if (currentBusId) busSelect.value = currentBusId;

    const driverSelect = document.getElementById("assignDriver");
    const driverOptions = busDrivers
        .filter(d => (d.role || "driver").toLowerCase() === "driver")
        .map(d => {
            const busy = date && time && schedules.some(s =>
                s.id !== editAssignId &&
                s.date === date &&
                s.departureTime === time &&
                s.driverId === d.id
            );
            return `<option value="${d.id}" ${busy ? "disabled" : ""}>${d.name}${busy ? " (Busy)" : ""}</option>`;
        }).join("");
    driverSelect.innerHTML = `<option value="">— Unassigned —</option>` + driverOptions;
    if (currentDriverId) driverSelect.value = currentDriverId;

    const conductorSelect = document.getElementById("assignConductor");
    if (conductorSelect) {
        const conductorOptions = busDrivers
            .filter(d => (d.role || "").toLowerCase() === "conductor")
            .map(d => {
                const busy = date && time && schedules.some(s =>
                    s.id !== editAssignId &&
                    s.date === date &&
                    s.departureTime === time &&
                    s.conductorId === d.id
                );
                return `<option value="${d.id}" ${busy ? "disabled" : ""}>${d.name}${busy ? " (Busy)" : ""}</option>`;
            }).join("");
        conductorSelect.innerHTML = `<option value="">— Unassigned —</option>` + conductorOptions;
        if (currentConductorId) conductorSelect.value = currentConductorId;
    }
}

function openAssignModal(id) {
    if (!hasPermission("manage_assignments")) {
        alert("You don't have permission to manage assignments.");
        return;
    }
    editAssignId = id || null;
    const modal = document.getElementById("assignModal");
    if (!modal) return;

    document.getElementById("assignModalTitle").textContent = id ? "Edit Assignment" : "Add Assignment";
    document.getElementById("assignId").value = id || "";

    const destSelect = document.getElementById("assignDest");
    if (busRoutes.length === 0) {
        destSelect.innerHTML = `<option value="">No routes yet</option>`;
    } else {
        destSelect.innerHTML = busRoutes.map(r => {
            const origin = (r.origin || "").trim();
            const dest = (r.destination || "").trim();
            const label = origin && dest ? `${origin} → ${dest}` : (origin || dest || "Unnamed route");
            return `<option value="${r.id}">${label}</option>`;
        }).join("");
    }

    document.getElementById("assignDate").value = "";
    document.getElementById("assignTime").value = "9:00 am";
    document.getElementById("assignFare").value = 350;

    if (id) {
        const s = schedules.find(x => x.id === id);
        if (s) {
            document.getElementById("assignDate").value = s.date || "";
            document.getElementById("assignTime").value = s.departureTime || "9:00 am";
            const matchedRoute = busRoutes.find(r =>
                (r.origin || "").trim() === (s.origin || "").trim() &&
                (r.destination || "").trim() === (s.destination || "").trim()
            );
            if (matchedRoute) destSelect.value = matchedRoute.id;
            else if (busRoutes.length > 0) destSelect.value = busRoutes[0].id;
            document.getElementById("assignFare").value = s.fare || 350;
        }
    }

    refreshAssignDropdowns();

    if (id) {
        const s = schedules.find(x => x.id === id);
        if (s) {
            const busSelect = document.getElementById("assignBus");
            const driverSelect = document.getElementById("assignDriver");
            const conductorSelect = document.getElementById("assignConductor");
            if (busSelect) busSelect.value = s.busId;
            if (driverSelect) driverSelect.value = s.driverId || "";
            if (conductorSelect) conductorSelect.value = s.conductorId || "";
        }
    }

    modal.classList.add("show");
}

function closeAssignModal() {
    const modal = document.getElementById("assignModal");
    if (modal) modal.classList.remove("show");
    editAssignId = null;
}

function autoGenerateSeats(schedule) {
    const existingSeats = new Map(
        busSeats
            .filter(seat => seat.scheduleId === schedule.id)
            .map(seat => [String(seat.seat), seat])
    );
    busSeats = busSeats.filter(seat => seat.scheduleId !== schedule.id);
    let nextId = busSeats.length ? Math.max(...busSeats.map(s => s.id)) + 1 : 1;
    for (let i = 1; i <= 49; i++) {
        const seat = String(i);
        const existing = existingSeats.get(seat);
        busSeats.push(existing
            ? {
                ...existing,
                busId: schedule.busId,
                date: schedule.date,
                departureTime: schedule.departureTime,
                destination: schedule.destination,
                origin: schedule.origin
            }
            : {
                id: nextId++,
                scheduleId: schedule.id,
                busId: schedule.busId,
                date: schedule.date,
                departureTime: schedule.departureTime,
                destination: schedule.destination,
                origin: schedule.origin,
                seat,
                status: "unbooked",
                reservedBy: null
            });
    }
}

function saveAssignment(e) {
    if (e) e.preventDefault();
    if (!hasPermission("manage_assignments")) {
        alert("You don't have permission to manage assignments.");
        return;
    }

    const busId = parseInt(document.getElementById("assignBus").value, 10);
    const date = document.getElementById("assignDate").value;
    const departureTime = document.getElementById("assignTime").value;
    const routeId = parseInt(document.getElementById("assignDest").value, 10);
    const driverIdRaw = document.getElementById("assignDriver").value;
    const driverId = driverIdRaw ? parseInt(driverIdRaw, 10) : null;
    const conductorIdRaw = document.getElementById("assignConductor").value;
    const conductorId = conductorIdRaw ? parseInt(conductorIdRaw, 10) : null;
    const fare = parseFloat(document.getElementById("assignFare").value) || 0;

    if (!busId || !date || !departureTime || !routeId) {
        showNotification("Please fill all required fields.");
        return;
    }

    const route = busRoutes.find(r => r.id === routeId);
    if (!route) {
        alert("Please pick a valid route.");
        return;
    }

    const selectedBus = buses.find(bus => bus.id === busId);
    if (!selectedBus) {
        alert("Please pick a valid bus.");
        return;
    }

    const origin = (route.origin || "").trim();
    const destination = (route.destination || "").trim();

    if (selectedBus.status === "Maintenance") {
        alert(`This bus (${selectedBus.plate}) is under Maintenance.`);
        return;
    }

    if (checkDuplicateAssignment(busId, date, departureTime, editAssignId)) {
        alert("BUS ALREADY ASSIGNED!");
        return;
    }

    if (driverId) {
        const conflict = schedules.find(s =>
            s.id !== editAssignId && s.driverId === driverId &&
            s.date === date && s.departureTime === departureTime
        );
        if (conflict) {
            const driver = busDrivers.find(d => d.id === driverId);
            alert(`DRIVER CONFLICT!\n\n${driver ? driver.name : "This driver"} is already assigned at ${date} ${departureTime}.`);
            return;
        }
    }

    if (conductorId) {
        const conflict = schedules.find(s =>
            s.id !== editAssignId && s.conductorId === conductorId &&
            s.date === date && s.departureTime === departureTime
        );
        if (conflict) {
            const conductor = busDrivers.find(d => d.id === conductorId);
            alert(`CONDUCTOR CONFLICT!\n\n${conductor ? conductor.name : "This conductor"} is already assigned at ${date} ${departureTime}.`);
            return;
        }
    }

    const previousBusId = editAssignId
        ? (schedules.find(schedule => schedule.id === editAssignId) || {}).busId
        : null;

    if (editAssignId) {
        const idx = schedules.findIndex(s => s.id === editAssignId);
        if (idx >= 0) {
            schedules[idx] = { ...schedules[idx], busId, date, departureTime, destination, origin, driverId, conductorId, fare };
            autoGenerateSeats(schedules[idx]);
            showNotification("Assignment updated.");
        }
    } else {
        const newId = schedules.length ? Math.max(...schedules.map(s => s.id)) + 1 : 1;
        const record = { id: newId, busId, date, departureTime, destination, origin, driverId, conductorId, fare };
        schedules.push(record);
        autoGenerateSeats(record);
        showNotification("Assignment created. 49 seats generated.");
    }

    [previousBusId, busId].filter(Boolean).forEach(affectedBusId => {
        const bus = buses.find(item => item.id === affectedBusId);
        if (!bus || !["Available", "In Service"].includes(bus.status)) return;
        bus.status = schedules.some(schedule => schedule.busId === affectedBusId)
            ? "In Service"
            : "Available";
    });

    saveBusData();
    closeAssignModal();
    renderAssignments();
    if (typeof renderSchedules === "function") renderSchedules();
    if (typeof renderBusDashboard === "function") renderBusDashboard();
    if (typeof renderSeatMap === "function") renderSeatMap();
    if (typeof renderBuses === "function") renderBuses();
}

function deleteAssignment(id) {
    if (!hasPermission("manage_assignments")) {
        alert("You don't have permission to delete assignments.");
        return;
    }
    const s = schedules.find(x => x.id === id);
    if (!s) return;
    if (!confirm(`Move assignment for bus on ${s.date} at ${s.departureTime} to trash? You can restore it later.`)) return;

    const removedSeats = busSeats.filter(seat => seat.scheduleId === id);
    const removedReservations = reservations.filter(reservation => reservation.scheduleId === id);
    moveToTrash("Schedule", { ...s, _trashSeats: removedSeats });
    removedReservations.forEach(reservation => moveToTrash("Reservation", reservation));
    busSeats = busSeats.filter(seat => seat.scheduleId !== id);
    reservations = reservations.filter(reservation => reservation.scheduleId !== id);
    schedules = schedules.filter(x => x.id !== id);

    const stillScheduled = schedules.some(x => x.busId === s.busId);
    if (!stillScheduled) {
        const bus = buses.find(b => b.id === s.busId);
        if (bus && bus.status === "In Service") bus.status = "Available";
    }

    saveBusData();
    showNotification("Assignment moved to trash.");
    renderAssignments();
    if (typeof renderSchedules === "function") renderSchedules();
    if (typeof renderBusDashboard === "function") renderBusDashboard();
    if (typeof renderSeatMap === "function") renderSeatMap();
    if (typeof renderBuses === "function") renderBuses();
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("assignForm");
    if (form) form.addEventListener("submit", saveAssignment);
    const search = document.getElementById("assignSearchInput");
    if (search) search.addEventListener("input", renderAssignments);
    const dateEl = document.getElementById("assignDate");
    if (dateEl) dateEl.addEventListener("change", refreshAssignDropdowns);
    const timeEl = document.getElementById("assignTime");
    if (timeEl) timeEl.addEventListener("change", refreshAssignDropdowns);
});

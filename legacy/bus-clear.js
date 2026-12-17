/* bus-clear.js — Delete all seats & bookings for a selected date */

function openClearDateModal() {
    document.getElementById("clearDateInput").value = "";
    document.getElementById("clearDateModal").classList.add("show");
}

function closeClearDateModal() {
    document.getElementById("clearDateModal").classList.remove("show");
}

function clearDataForDate(dateStr) {
    if (!dateStr) {
        showNotification("Please select a date.");
        return;
    }

    if (!confirm(`⚠️ WARNING: This will delete ALL seats and bookings for ${dateStr}.\n\nThis action CANNOT be undone!\nAre you sure?`)) {
        return;
    }
    if (!confirm(`Final warning:\nAll data for date ${dateStr} will be permanently lost.\n\nContinue?`)) {
        showNotification("Operation cancelled.");
        return;
    }

    const schedIds = schedules.filter(s => s.date === dateStr).map(s => s.id);

    const seatsDeleted = busSeats.filter(s => s.date === dateStr).length;
    const bookingsDeleted = reservations.filter(r => schedIds.includes(r.scheduleId)).length;

    busSeats = busSeats.filter(s => s.date !== dateStr);
    reservations = reservations.filter(r => !schedIds.includes(r.scheduleId));
    schedules = schedules.filter(s => s.date !== dateStr);
    busDrivers = busDrivers.filter(d => d.date !== dateStr);

    saveBusData();
    closeClearDateModal();
    showNotification(`Data cleared for ${dateStr}: ${seatsDeleted} seats, ${bookingsDeleted} bookings removed.`);

    if (typeof renderBuses === "function") renderBuses();
    if (typeof renderAssignments === "function") renderAssignments();
    if (typeof renderSchedules === "function") renderSchedules();
    if (typeof renderSeatMap === "function") renderSeatMap();
    if (typeof renderReservations === "function") renderReservations();
    if (typeof renderPassengers === "function") renderPassengers();
    if (typeof renderBusDashboard === "function") renderBusDashboard();
    if (typeof renderDrivers === "function") renderDrivers();
    if (typeof renderBusReports === "function") renderBusReports();
}

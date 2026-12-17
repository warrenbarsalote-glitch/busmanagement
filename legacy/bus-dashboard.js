/* bus-dashboard.js */

function renderBusDashboard() {
    const hasView = hasPermission("view_bus");

    /* Bounce to a page they can see instead of showing a lock */
    if (!hasView) {
        if (hasPermission("manage_seats")) { showView("bus_seatmap"); return; }
        if (hasPermission("manage_bookings")) { showView("bus_reservations"); return; }
        if (hasPermission("view_users")) { showView("users"); return; }
        if (hasPermission("view_departments")) { showView("departments"); return; }
        if (hasPermission("view_logs")) { showView("logs"); return; }
        /* No permissions at all — bail */
        return;
    }

    const totalBuses = buses.length;
    const availableBuses = buses.filter(b => b.status === "Available").length;
    const scheduledTrips = schedules.length;
    const totalReservations = reservations.filter(r => r.status === "Confirmed" || r.status === "Pending").length;

    const elBuses = document.getElementById("dashTotalBuses");
    const elAvail = document.getElementById("dashAvailableBuses");
    const elTrips = document.getElementById("dashScheduledTrips");
    const elRes = document.getElementById("dashTotalReservations");

    if (elBuses) elBuses.textContent = totalBuses;
    if (elAvail) elAvail.textContent = availableBuses;
    if (elTrips) elTrips.textContent = scheduledTrips;
    if (elRes) elRes.textContent = totalReservations;

    /* Recent schedules snapshot */
    const list = document.getElementById("dashRecentSchedules");
    if (!list) return;
    if (schedules.length === 0) {
        list.innerHTML = `<div class="activity-empty">No scheduled trips yet.</div>`;
        return;
    }
    const recent = [...schedules].sort((a, b) => (b.date || "").localeCompare(a.date || "")).slice(0, 8);
    list.innerHTML = recent.map(s => {
        const bus = buses.find(b => b.id === s.busId);
        const driver = busDrivers.find(d => d.id === s.driverId);
        const conductor = busDrivers.find(d => d.id === s.conductorId);
        return `<div class="activity-item">
            <div class="activity-avatar" style="background:#06223c;color:#1689ff;">🚌</div>
            <div class="activity-text">
                <strong>${bus ? bus.plate : "Bus #" + s.busId}</strong>
                → ${s.destination || "—"} · ${s.departureTime || "—"}
                ${driver ? " · Driver: " + driver.name : ""}
                ${conductor ? " · Conductor: " + conductor.name : ""}
            </div>
            <div class="activity-time">${s.date || "—"}</div>
        </div>`;
    }).join("");
}
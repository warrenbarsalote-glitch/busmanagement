/* bus-schedules.js */

function renderSchedules() {
    const tbody = document.getElementById("scheduleTableBody");
    if (!tbody) return;

    const countEl = document.getElementById("totalSchedulesCount");
    if (countEl) countEl.textContent = schedules.length;

    const search = ((document.getElementById("scheduleSearchInput") || {}).value || "").toLowerCase().trim();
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

    filtered.sort((a, b) => (a.date || "").localeCompare(b.date || "") || (a.departureTime || "").localeCompare(b.departureTime || ""));

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8"><div class="no-users"><strong>No schedules</strong><span>Create an assignment to generate a schedule</span></div></td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(s => {
        const bus = buses.find(b => b.id === s.busId);
        const driver = busDrivers.find(d => d.id === s.driverId);
        const conductor = busDrivers.find(d => d.id === s.conductorId);
        const seatList = busSeats.filter(seat => seat.scheduleId === s.id);
        const booked = seatList.filter(seat => seat.status === "booked").length;
        const totalSeats = seatList.length || 49;
        const fareLabel = (typeof formatCurrency === "function") ? formatCurrency(s.fare) : ("₱" + (Number(s.fare) || 0).toFixed(2));
        const routeLabel = s.origin ? (s.origin + " → " + (s.destination || "")) : (s.destination || "—");
        return `<tr>
            <td>${s.date || "—"}</td>
            <td>${s.departureTime || "—"}</td>
            <td>${routeLabel}</td>
            <td>${bus ? bus.plate : "#" + s.busId}</td>
            <td>${driver ? driver.name : "—"}</td>
            <td>${conductor ? conductor.name : "—"}</td>
            <td>${fareLabel}</td>
            <td>${booked}/${totalSeats} booked</td>
        </tr>`;
    }).join("");
}

document.addEventListener("DOMContentLoaded", () => {
    const search = document.getElementById("scheduleSearchInput");
    if (search) search.addEventListener("input", renderSchedules);
});

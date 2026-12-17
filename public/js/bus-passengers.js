/* bus-passengers.js — read-only list from reservations */

function renderPassengers() {
    const tbody = document.getElementById("passengerTableBody");
    if (!tbody) return;

    const active = reservations.filter(r => r.status === "Confirmed" || r.status === "Pending");
    document.getElementById("totalPassengersCount").textContent = active.length;

    const search = ((document.getElementById("passengerSearchInput") || {}).value || "").toLowerCase().trim();
    let filtered = [...active];
    if (search) {
        filtered = filtered.filter(r =>
            (r.customerName || "").toLowerCase().includes(search) ||
            (r.customerMobile || "").toLowerCase().includes(search) ||
            (r.draftOff || "").toLowerCase().includes(search)
        );
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7"><div class="no-users"><strong>No passengers</strong><span>Booked passengers will appear here</span></div></td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(r => {
        const sched = schedules.find(s => s.id === r.scheduleId);
        const bus = sched ? buses.find(b => b.id === sched.busId) : null;
        return `<tr>
            <td>${r.customerName || "—"}</td>
            <td>${r.customerMobile || "—"}</td>
            <td>${bus ? bus.plate : "—"}</td>
            <td>${sched ? sched.date : "—"}</td>
            <td>${sched ? sched.departureTime : "—"}</td>
            <td>${r.seat || "—"}</td>
            <td>${r.draftOff || "—"}</td>
        </tr>`;
    }).join("");
}

document.addEventListener("DOMContentLoaded", () => {
    const search = document.getElementById("passengerSearchInput");
    if (search) search.addEventListener("input", renderPassengers);
});

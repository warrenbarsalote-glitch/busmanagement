/* bus-reports.js */

function renderBusReports() {
    const confirmed = reservations.filter(r => r.status === "Confirmed");
    const cancelled = reservations.filter(r => r.status === "Cancelled");
    const pending = reservations.filter(r => r.status === "Pending");
    const revenue = confirmed.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    const uniqueNames = new Set(confirmed.map(r => (r.customerName || "").toLowerCase().trim()).filter(Boolean));

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set("reportConfirmed", confirmed.length);
    set("reportCancelled", cancelled.length);
    set("reportPending", pending.length);
    set("reportRevenue", (typeof formatCurrency === "function") ? formatCurrency(revenue) : ("₱" + revenue.toFixed(2)));
    set("reportUniquePassengers", uniqueNames.size);
    set("reportTotalBookings", reservations.length);

    const tbody = document.getElementById("reportTableBody");
    if (!tbody) return;

    if (schedules.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6"><div class="no-users"><strong>No data</strong><span>Create assignments and bookings to see reports</span></div></td></tr>`;
        return;
    }

    tbody.innerHTML = schedules.map(s => {
        const bus = buses.find(b => b.id === s.busId);
        const res = reservations.filter(r => r.scheduleId === s.id && r.status === "Confirmed");
        const seatBooked = busSeats.filter(seat => seat.scheduleId === s.id && seat.status === "booked").length;
        const totalSeats = busSeats.filter(seat => seat.scheduleId === s.id).length || 49;
        const tripRevenue = res.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
        const fareLabel = (typeof formatCurrency === "function") ? formatCurrency(tripRevenue) : ("₱" + tripRevenue.toFixed(2));
        return `<tr>
            <td>${s.date || "—"}</td>
            <td>${s.departureTime || "—"}</td>
            <td>${s.destination || "—"}</td>
            <td>${bus ? bus.plate : "#" + s.busId}</td>
            <td>${seatBooked}/${totalSeats}</td>
            <td>${fareLabel}</td>
        </tr>`;
    }).join("");
}

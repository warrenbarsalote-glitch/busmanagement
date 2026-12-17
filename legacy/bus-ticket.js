/* bus-ticket.js */

function printTicket(reservationId) {
    const r = reservations.find(x => x.id === reservationId);
    if (!r) {
        showNotification("Reservation not found.");
        return;
    }
    if (r.status === "Cancelled") {
        showNotification("Cannot print a cancelled reservation.");
        return;
    }

    const html = buildTicketHTML(r);
    const printArea = document.getElementById("printArea");
    if (!printArea) return;
    printArea.innerHTML = html;
    window.print();
}

function buildTicketHTML(r) {
    const sched = schedules.find(s => s.id === r.scheduleId);
    const bus = sched ? buses.find(b => b.id === sched.busId) : null;
    const driver = sched && sched.driverId ? busDrivers.find(d => d.id === sched.driverId) : null;

    return `<div class="ticket-box">
        <h2>DAVAO DB BUS TICKET</h2>
        <div style="border-top:2px solid #000;margin-bottom:12px;"></div>
        <div class="ticket-line"><span>Booking ID</span><span>${r.id}</span></div>
        <div class="ticket-line"><span>Passenger</span><span>${r.customerName || "—"}</span></div>
        <div class="ticket-line"><span>Mobile</span><span>${r.customerMobile || "—"}</span></div>
        <div class="ticket-line"><span>Bus No</span><span>${bus ? bus.plate : "—"}</span></div>
        <div class="ticket-line"><span>Seat No</span><span>${r.seat || "—"}</span></div>
        <div class="ticket-line"><span>Date</span><span>${sched ? sched.date : "—"}</span></div>
        <div class="ticket-line"><span>Departure</span><span>${sched ? sched.departureTime : "—"}</span></div>
        <div class="ticket-line"><span>Destination</span><span>${sched ? sched.destination : "—"}</span></div>
        <div class="ticket-line"><span>Draft Off</span><span>${r.draftOff || "—"}</span></div>
        <div class="ticket-line"><span>Driver</span><span>${driver ? driver.name : "—"}</span></div>
        <div class="ticket-line"><span>Amount</span><span>₱${Number(r.amount || 0).toFixed(2)}</span></div>
        <div class="ticket-line"><span>Status</span><span>${r.status || "—"}</span></div>
        <div class="ticket-footer">Happy Journey!</div>
    </div>`;
}

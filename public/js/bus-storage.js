/* bus-storage.js */

let buses = JSON.parse(localStorage.getItem("buses")) || [];
let busRoutes = JSON.parse(localStorage.getItem("busRoutes")) || [];
let schedules = JSON.parse(localStorage.getItem("schedules")) || [];
let reservations = JSON.parse(localStorage.getItem("reservations")) || [];
let busDrivers = JSON.parse(localStorage.getItem("busDrivers")) || [];
let busSeats = JSON.parse(localStorage.getItem("busSeats")) || [];

function saveBusData() {
    localStorage.setItem("buses", JSON.stringify(buses));
    localStorage.setItem("busRoutes", JSON.stringify(busRoutes));
    localStorage.setItem("schedules", JSON.stringify(schedules));
    localStorage.setItem("reservations", JSON.stringify(reservations));
    localStorage.setItem("busDrivers", JSON.stringify(busDrivers));
    localStorage.setItem("busSeats", JSON.stringify(busSeats));
}

function seedUsersAndDepartmentsIfEmpty() {
    if (typeof users === "undefined" || typeof departments === "undefined") return;
    if (users.length === 0 && departments.length === 0) {
        departments.push(
            { id: 201, name: "Gensan", description: "Gensan Branch" },
            { id: 202, name: "Tagum", description: "Tagum Branch" },
            { id: 203, name: "Malita", description: "Malita Branch" }
        );
        if (typeof saveData === "function") saveData();
        else localStorage.setItem("departments", JSON.stringify(departments));
    }
}

function seedBusDataIfEmpty() {
    seedUsersAndDepartmentsIfEmpty();

    if (buses.length === 0) {
        buses = [
            { id: 1, plate: "ABC-1001", model: "Mercedes Sprinter", type: "Aircon", status: "Available" },
            { id: 2, plate: "XYZ-2002", model: "Volvo B7R", type: "Non-Aircon", status: "In Service" },
            { id: 3, plate: "DEF-3003", model: "Isuzu NQR", type: "Aircon", status: "Available" }
        ];
    }
    if (busRoutes.length === 0) {
        busRoutes = [
            { id: 1, origin: "Davao", destination: "Gensan", distance: 150, duration: 180 },
            { id: 2, origin: "Davao", destination: "Tagum", distance: 55, duration: 90 },
            { id: 3, origin: "Davao", destination: "Malita", distance: 120, duration: 150 },
            { id: 4, origin: "Davao", destination: "Cotabato", distance: 200, duration: 240 }
        ];
    }
    if (schedules.length === 0) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const d = tomorrow.toISOString().slice(0, 10);

        const first = { id: 1, busId: 1, date: d, departureTime: "9:00 am", destination: "Gensan", origin: "Davao", driverId: null, conductorId: null, fare: 350 };
        const second = { id: 2, busId: 2, date: d, departureTime: "11:00 am", destination: "Tagum", origin: "Davao", driverId: null, conductorId: null, fare: 250 };

        schedules = [first, second];

        busSeats = [];
        let seatId = 1;
        [first, second].forEach(s => {
            for (let i = 1; i <= 49; i++) {
                busSeats.push({
                    id: seatId++,
                    scheduleId: s.id,
                    busId: s.busId,
                    date: s.date,
                    departureTime: s.departureTime,
                    destination: s.destination,
                    origin: s.origin,
                    seat: String(i),
                    status: "unbooked",
                    reservedBy: null
                });
            }
        });
    }
    if (reservations.length === 0) {
        reservations = [];
    }
    if (busDrivers.length === 0) {
        busDrivers = [];
    }

    saveBusData();
}

/* Upgrade any schedule that has fewer than 49 seats */
function upgradeSeatsTo49() {
    let changed = false;

    schedules.forEach(s => {
        const existingSeats = busSeats.filter(seat => seat.scheduleId === s.id);
        const existingNums = new Set(existingSeats.map(x => parseInt(x.seat, 10)));

        let nextId = busSeats.length ? Math.max(...busSeats.map(x => x.id)) + 1 : 1;

        for (let i = 1; i <= 49; i++) {
            if (!existingNums.has(i)) {
                busSeats.push({
                    id: nextId++,
                    scheduleId: s.id,
                    busId: s.busId,
                    date: s.date,
                    departureTime: s.departureTime,
                    destination: s.destination,
                    origin: s.origin || "",
                    seat: String(i),
                    status: "unbooked",
                    reservedBy: null
                });
                changed = true;
            }
        }
    });

    if (changed) saveBusData();
}

/* Run upgrade on load */
upgradeSeatsTo49();

function generateId() {
    return Date.now() + Math.random();
}

window.busStorage = {
    get(key, fallback = []) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : JSON.parse(value);
        } catch (_) {
            return fallback;
        }
    },
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }
};

/* bus-list.js */

let editBusId = null;

function renderBuses() {
    const tbody = document.getElementById("busTableBody");
    if (!tbody) return;

    const totalEl = document.getElementById("totalBusesCount");
    const availEl = document.getElementById("availableBusesCount");
    const inSvcEl = document.getElementById("inServiceBusesCount");
    if (totalEl) totalEl.textContent = buses.length;
    if (availEl) availEl.textContent = buses.filter(b => b.status === "Available").length;
    if (inSvcEl) inSvcEl.textContent = buses.filter(b => b.status === "In Service").length;

    const canManage = hasPermission("manage_bus");
    const addBtn = document.querySelector('button[onclick="openBusModal()"]');
    if (addBtn) addBtn.style.display = canManage ? "" : "none";
    const clearBtn = document.querySelector('button[onclick="openClearDateModal()"]');
    if (clearBtn) clearBtn.style.display = hasPermission("manage_clear_data") ? "" : "none";

    const search = ((document.getElementById("busSearchInput") || {}).value || "").toLowerCase().trim();
    let filtered = [...buses];
    if (search) {
        filtered = filtered.filter(b =>
            (b.plate || "").toLowerCase().includes(search) ||
            (b.model || "").toLowerCase().includes(search) ||
            (b.type || "").toLowerCase().includes(search) ||
            (b.status || "").toLowerCase().includes(search)
        );
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5"><div class="no-users"><strong>No buses found</strong><span>Add a bus to get started</span></div></td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(b => {
        const statusClass = b.status === "Available" ? "status-active" :
            (b.status === "In Service" ? "status-active" : "status-inactive");
        const actions = canManage
            ? `<div class="actions">
                <button class="edit-btn" onclick="openBusModal(${b.id})">Edit</button>
                <button class="delete-btn" onclick="deleteBus(${b.id})">Delete</button>
               </div>`
            : `<span style="color:#555;font-size:9px;">—</span>`;
        return `<tr>
            <td>${b.plate || "—"}</td>
            <td>${b.model || "—"}</td>
            <td>${b.type || "—"}</td>
            <td><span class="status-badge ${statusClass}">${b.status || "—"}</span></td>
            <td>${actions}</td>
        </tr>`;
    }).join("");
}

function renderBusScheduleInfo(busId) {
    const group = document.getElementById("busScheduleInfoGroup");
    const box = document.getElementById("busScheduleInfo");
    if (!group || !box) return;

    if (!busId) {
        group.style.display = "none";
        box.innerHTML = "";
        return;
    }

    const busSchedules = (typeof schedules !== "undefined" ? schedules : []).filter(s => s.busId === busId);

    if (busSchedules.length === 0) {
        group.style.display = "";
        box.innerHTML = `<div class="bus-schedule-empty">No active schedule. This bus is free to assign.</div>`;
        return;
    }

    busSchedules.sort((a, b) =>
        (a.date || "").localeCompare(b.date || "") ||
        (a.departureTime || "").localeCompare(b.departureTime || "")
    );

    group.style.display = "";
    box.innerHTML = busSchedules.map(s => {
        const route = (s.origin ? s.origin + " → " + (s.destination || "") : (s.destination || "—"));
        return `<div class="bus-schedule-row">
            <div class="bus-schedule-when">${s.date || "—"} · ${s.departureTime || "—"}</div>
            <div class="bus-schedule-where">${route}</div>
        </div>`;
    }).join("");
}

function openBusModal(id) {
    if (!hasPermission("manage_bus")) {
        alert("You don't have permission to manage buses.");
        return;
    }
    editBusId = id || null;
    const modal = document.getElementById("busModal");
    document.getElementById("busModalTitle").textContent = id ? "Edit Bus" : "Add Bus";
    document.getElementById("busId").value = id || "";

    if (id) {
        const b = buses.find(x => x.id === id);
        if (b) {
            document.getElementById("busPlate").value = b.plate || "";
            document.getElementById("busModel").value = b.model || "";
            document.getElementById("busType").value = b.type || "Aircon";

            const statusSelect = document.getElementById("busStatus");
            if (b.status === "Maintenance") {
                statusSelect.value = "Maintenance";
            } else {
                statusSelect.value = "Available";
            }

            renderBusScheduleInfo(id);
        }
    } else {
        document.getElementById("busPlate").value = "";
        document.getElementById("busModel").value = "";
        document.getElementById("busType").value = "Aircon";
        document.getElementById("busStatus").value = "Available";
        renderBusScheduleInfo(null);
    }
    modal.classList.add("show");
}

function closeBusModal() {
    document.getElementById("busModal").classList.remove("show");
    editBusId = null;
}

function saveBus(e) {
    if (e) e.preventDefault();
    if (!hasPermission("manage_bus")) {
        alert("You don't have permission to manage buses.");
        return;
    }
    const plate = document.getElementById("busPlate").value.trim();
    const model = document.getElementById("busModel").value.trim();
    const type = document.getElementById("busType").value;
    const userStatus = document.getElementById("busStatus").value;

    if (!plate || !model) {
        showNotification("Please fill in all required fields.");
        return;
    }

    const existing = buses.find(b => b.plate.toLowerCase() === plate.toLowerCase() && b.id !== editBusId);
    if (existing) {
        showNotification("A bus with this plate number already exists.");
        return;
    }

    if (editBusId) {
        const idx = buses.findIndex(b => b.id === editBusId);
        if (idx >= 0) {
            const current = buses[idx];
            let finalStatus = userStatus;
            if (userStatus === "Available" && current.status === "In Service") {
                const stillAssigned = (typeof schedules !== "undefined" ? schedules : []).some(s => s.busId === editBusId);
                if (stillAssigned) finalStatus = "In Service";
            }
            buses[idx] = { ...current, plate, model, type, status: finalStatus };
            if (typeof logActivity === "function") logActivity({ action: "Updated", module: "Bus Management", details: "Updated bus details", target: plate });
            showNotification("Bus updated successfully.");
        }
    } else {
        const newId = buses.length ? Math.max(...buses.map(b => b.id)) + 1 : 1;
        buses.push({ id: newId, plate, model, type, status: userStatus });
        if (typeof logActivity === "function") logActivity({ action: "Created", module: "Bus Management", details: "Created a new bus", target: plate });
        showNotification("Bus added successfully.");
    }
    saveBusData();
    closeBusModal();
    renderBuses();
    if (typeof renderBusDashboard === "function") renderBusDashboard();
}

function deleteBus(id) {
    if (!hasPermission("manage_bus")) {
        alert("You don't have permission to delete buses.");
        return;
    }
    const b = buses.find(x => x.id === id);
    if (!b) return;
    if (!confirm(`Delete bus ${b.plate}? This cannot be undone.`)) return;
    
    // 🟢 SEND TO TRASH
    if (typeof moveToTrash === "function") {
        moveToTrash("Bus", b);
    }
    if (typeof logActivity === "function") {
        logActivity({ action: "Deleted", module: "Bus Management", details: "Moved bus to trash", target: b.plate });
    }

    buses = buses.filter(x => x.id !== id);
    saveBusData();
    showNotification("Bus moved to trash.");
    renderBuses();
    if (typeof renderBusDashboard === "function") renderBusDashboard();
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("busForm");
    if (form) form.addEventListener("submit", saveBus);
    const search = document.getElementById("busSearchInput");
    if (search) search.addEventListener("input", renderBuses);
});
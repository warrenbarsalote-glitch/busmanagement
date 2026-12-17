function getLocalTrash() {
    try {
        const items = JSON.parse(localStorage.getItem("trash") || "[]");
        return Array.isArray(items) ? items : [];
    } catch (error) {
        console.error("Could not read legacy trash:", error);
        return [];
    }
}

function moveToTrash(type, data) {
    const items = JSON.parse(localStorage.getItem("trash") || "[]");
    if (!Array.isArray(items)) {
        throw new TypeError("The local trash data is invalid.");
    }

    const deletedBy = typeof currentUser !== "undefined" && currentUser
        ? { id: currentUser.id || 0, name: currentUser.name || "System" }
        : { id: 0, name: "System" };
    const id = typeof generateId === "function"
        ? generateId()
        : `${Date.now()}-${Math.random()}`;

    items.push({ id, type, data, deletedBy, deletedAt: new Date().toISOString() });
    localStorage.setItem("trash", JSON.stringify(items));
}

function escapeTrashText(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

async function renderTrash() {
    const tbody = document.getElementById("trashTableBody");
    if (!tbody) return;

    if (typeof fetchTrash === "function" && hasPermission("view_trash")) {
        await fetchTrash();
    }

    const searchEl = document.getElementById("trashSearchInput");
    const typeEl = document.getElementById("trashTypeFilter");
    const search = searchEl ? searchEl.value.toLowerCase().trim() : "";
    const typeFilter = typeEl ? typeEl.value : "All Types";
    const allItems = [...(serverTrash || []), ...getLocalTrash()];
    let items = allItems;

    if (typeFilter !== "All Types") {
        items = items.filter(item => item.type === typeFilter);
    }
    if (search) {
        items = items.filter(item => {
            const name = item.data?.name || item.data?.plate || item.data?.origin ||
                item.data?.date || item.data?.mobile || "";
            return item.type.toLowerCase().includes(search) ||
                String(name).toLowerCase().includes(search);
        });
    }

    const counters = {
        trashTotalCount: allItems.length,
        trashUserCount: allItems.filter(item => item.type === "User").length,
        trashRoleCount: allItems.filter(item => item.type === "Role").length,
        trashDeptCount: allItems.filter(item => item.type === "Department").length,
        trashPermissionCount: allItems.filter(item => item.type === "Permission").length,
        trashBusCount: allItems.filter(item => item.type === "Bus").length,
        trashRouteCount: allItems.filter(item => item.type === "Route").length,
        trashScheduleCount: allItems.filter(item => item.type === "Schedule").length,
        trashReservationCount: allItems.filter(item => item.type === "Reservation").length,
        trashDriverCount: allItems.filter(item => item.type === "Driver").length,
        trashActivityLogCount: allItems.filter(item => item.type === "Activity Log").length
    };
    Object.entries(counters).forEach(([id, count]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = count;
    });

    const countEl = document.getElementById("trashCount");
    if (countEl) {
        countEl.textContent = items.length === 0
            ? "Showing 0 - 0 of 0 items"
            : `Showing 1 - ${items.length} of ${items.length} items`;
    }

    if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5"><div class="no-users"><strong>No Items in Trash</strong><span>Deleted items will appear here.</span></div></td></tr>`;
        return;
    }

    tbody.innerHTML = items.map(item => {
        const name = item.data?.name || item.data?.plate || item.data?.origin ||
            item.data?.date || item.data?.mobile || item.data?.details ||
            item.data?.action || "—";
        const deletedBy = item.deletedBy?.name || "System";
        const deletedAt = item.deletedAt ? new Date(item.deletedAt).toLocaleString() : "—";
        const userId = item.deletedBy?.id || 0;
        const color = getUserColor(userId);
        const initials = getInitials(deletedBy);
        const isServerItem = item.source === "server";
        const itemId = escapeTrashText(item.id);
        const itemType = escapeTrashText(item.type);

        return `<tr>
            <td><span class="role-badge">${itemType}</span></td>
            <td>${escapeTrashText(name)}</td>
            <td>
                <div style="display:flex;align-items:center;gap:8px;">
                    <div style="width:24px;height:24px;border-radius:50%;background:${color};color:${getContrastColor(color)};display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:bold;flex-shrink:0;">${escapeTrashText(initials)}</div>
                    <span>${escapeTrashText(deletedBy)}</span>
                </div>
            </td>
            <td>${escapeTrashText(deletedAt)}</td>
            <td>
                <div class="actions">
                    <button class="view-btn" data-trash-action="restore" data-trash-id="${itemId}" data-trash-server="${isServerItem}" data-trash-type="${itemType}">Restore</button>
                    <button class="delete-btn" data-trash-action="delete" data-trash-id="${itemId}" data-trash-server="${isServerItem}" data-trash-type="${itemType}">Delete</button>
                </div>
            </td>
        </tr>`;
    }).join("");
}

async function refreshRestoredType(type) {
    if (type === "User" && typeof fetchUsers === "function") await fetchUsers();
    if (["Role", "Permission"].includes(type) && typeof fetchRolesAndPermissions === "function") {
        await fetchRolesAndPermissions();
        if (typeof refreshRoleDropdowns === "function") refreshRoleDropdowns();
    }
    if (type === "Department" && typeof fetchDepartments === "function") {
        await fetchDepartments();
        if (typeof refreshDepartmentDropdown === "function") refreshDepartmentDropdown();
    }
    if (type === "Activity Log" && typeof fetchActivityLogs === "function") {
        await fetchActivityLogs();
        if (typeof renderLogs === "function") renderLogs();
    }
    if (typeof displayUsers === "function") displayUsers();
    if (typeof renderDepartments === "function") renderDepartments();
    if (typeof renderDrivers === "function") renderDrivers();
    if (typeof renderAssignments === "function") renderAssignments();
    if (typeof renderBuses === "function") renderBuses();
}

async function restoreTrashItem(id, isServerItem = false, type = "") {
    if (!hasPermission("restore_trash")) {
        alert("You don't have permission to restore items.");
        return;
    }

    if (isServerItem) {
        try {
            const response = await fetch(
                `/api/trash/${encodeURIComponent(type.toLowerCase())}/${encodeURIComponent(id)}/restore`,
                {
                    method: "POST",
                    headers: {
                        "Accept": "application/json",
                        "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]')?.content || ""
                    }
                }
            );
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                alert(data.message || "Could not restore this item.");
                return;
            }

            await fetchTrash();
            await refreshRestoredType(type);
            showNotification(data.message || "Item restored");
            await renderTrash();
        } catch (error) {
            console.error("Could not restore trashed item:", error);
            alert("Network error while restoring this item.");
        }
        return;
    }

    let items = getLocalTrash();
    const item = items.find(entry => String(entry.id) === String(id));
    if (!item) return;

    let restoredBusData = false;
    if (item.type === "User") {
        users.push(item.data);
    } else if (item.type === "Role") {
        roles.push(item.data);
    } else if (item.type === "Department") {
        departments.push(item.data);
    } else if (item.type === "Permission") {
        permissions.push(item.data);
    } else if (item.type === "Bus") {
        buses.push(item.data);
        restoredBusData = true;
    } else if (item.type === "Route") {
        busRoutes.push(item.data);
        restoredBusData = true;
    } else if (item.type === "Schedule") {
        const { _trashSeats = [], ...schedule } = item.data;
        schedules.push(schedule);
        busSeats.push(..._trashSeats);
        const bus = buses.find(entry => entry.id === schedule.busId);
        if (bus && bus.status === "Available") bus.status = "In Service";
        restoredBusData = true;
    } else if (item.type === "Reservation") {
        reservations.push(item.data);
        if (item.data.status !== "Cancelled") {
            const seat = busSeats.find(entry =>
                entry.scheduleId === item.data.scheduleId && entry.seat === item.data.seat
            );
            if (seat) {
                seat.status = "booked";
                seat.reservedBy = item.data.customerName;
            }
        }
        restoredBusData = true;
    } else if (item.type === "Driver") {
        busDrivers.push(item.data);
        restoredBusData = true;
    }

    if (restoredBusData) {
        saveBusData();
    }

    items = items.filter(entry => String(entry.id) !== String(id));
    localStorage.setItem("trash", JSON.stringify(items));
    logActivity({ action: "Restored", module: "Trash", details: `Restored ${item.type.toLowerCase()}`, target: item.data.name || item.data.plate || "" });
    showNotification("Item restored");
    await renderTrash();
    if (typeof displayUsers === "function") displayUsers();
    if (typeof renderRoutes === "function") renderRoutes();
    if (typeof renderSchedules === "function") renderSchedules();
    if (typeof renderReservations === "function") renderReservations();
    if (typeof renderAssignments === "function") renderAssignments();
    if (typeof renderSeatMap === "function") renderSeatMap();
    if (typeof renderDrivers === "function") renderDrivers();
    if (typeof renderBuses === "function") renderBuses();
    if (typeof renderBusDashboard === "function") renderBusDashboard();
    if (typeof renderBusReports === "function") renderBusReports();
}

async function permanentlyDeleteTrashItem(id, isServerItem = false, type = "") {
    if (!hasPermission("delete_trash")) {
        alert("You don't have permission to permanently delete items.");
        return;
    }

    if (!confirm("Permanently delete this item? This cannot be undone.")) return;

    if (isServerItem) {
        try {
            const response = await fetch(
                `/api/trash/${encodeURIComponent(type.toLowerCase())}/${encodeURIComponent(id)}`,
                {
                    method: "DELETE",
                    headers: {
                        "Accept": "application/json",
                        "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]')?.content || ""
                    }
                }
            );
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                alert(data.message || "Could not permanently delete this item.");
                return;
            }
            await fetchTrash();
            showNotification(data.message || "Item permanently deleted");
            await renderTrash();
        } catch (error) {
            console.error("Could not permanently delete trashed item:", error);
            alert("Network error while deleting this item.");
        }
        return;
    }

    const items = getLocalTrash();
    const item = items.find(entry => String(entry.id) === String(id));
    if (!item) return;
    localStorage.setItem("trash", JSON.stringify(
        items.filter(entry => String(entry.id) !== String(id))
    ));
    logActivity({ action: "Deleted", module: "Trash", details: `Permanently deleted ${item.type.toLowerCase()}`, target: item.data.name || item.data.plate || "" });
    showNotification("Item permanently deleted");
    await renderTrash();
}

async function emptyTrash() {
    if (!hasPermission("empty_trash")) {
        alert("You don't have permission to empty the trash.");
        return;
    }

    const localItems = getLocalTrash();
    const serverItems = serverTrash || [];
    const total = localItems.length + serverItems.length;
    if (total === 0) {
        alert("Trash is already empty.");
        return;
    }
    if (!confirm("Permanently delete all items in trash?")) return;

    if (serverItems.length > 0) {
        try {
            const response = await fetch("/api/trash", {
                method: "DELETE",
                headers: {
                    "Accept": "application/json",
                    "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]')?.content || ""
                }
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                alert(data.message || "Could not empty the server trash.");
                return;
            }
        } catch (error) {
            console.error("Could not empty server trash:", error);
            alert("Network error while emptying server trash.");
            return;
        }
    }

    localStorage.setItem("trash", JSON.stringify([]));
    serverTrash = [];
    showNotification(`Trash emptied (${total} items removed)`);
    await renderTrash();
}

document.getElementById("trashSearchInput")?.addEventListener("input", renderTrash);
document.getElementById("trashTypeFilter")?.addEventListener("change", renderTrash);
document.getElementById("trashTableBody")?.addEventListener("click", event => {
    const button = event.target.closest("button[data-trash-action]");
    if (!button) return;

    const { trashAction, trashId, trashServer, trashType } = button.dataset;
    if (trashAction === "restore") {
        restoreTrashItem(trashId, trashServer === "true", trashType);
    } else if (trashAction === "delete") {
        permanentlyDeleteTrashItem(trashId, trashServer === "true", trashType);
    }
});

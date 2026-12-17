/* trash.js */

function renderTrash() {
    const tbody = document.getElementById("trashTableBody");
    if (!tbody) return;

    const searchEl = document.getElementById("trashSearchInput");
    const typeEl = document.getElementById("trashTypeFilter");
    const search = searchEl ? searchEl.value.toLowerCase().trim() : "";
    const typeFilter = typeEl ? typeEl.value : "All Types";

    let items = JSON.parse(localStorage.getItem("trash")) || [];

    if (typeFilter !== "All Types") {
        items = items.filter(i => i.type === typeFilter);
    }
    if (search) {
        items = items.filter(i => {
            const name = (i.data && (i.data.name || i.data.plate || i.data.origin || i.data.date || i.data.mobile || "")) || "";
            return i.type.toLowerCase().includes(search) || name.toLowerCase().includes(search);
        });
    }

    // Update stat counters (count ALL items, not filtered)
    const all = JSON.parse(localStorage.getItem("trash")) || [];
    const totalEl = document.getElementById("trashTotalCount");
    const userEl = document.getElementById("trashUserCount");
    const roleEl = document.getElementById("trashRoleCount");
    const deptEl = document.getElementById("trashDeptCount");
    if (totalEl) totalEl.textContent = all.length;
    if (userEl) userEl.textContent = all.filter(i => i.type === "User").length;
    if (roleEl) roleEl.textContent = all.filter(i => i.type === "Role").length;
    if (deptEl) deptEl.textContent = all.filter(i => i.type === "Department").length;

    const countEl = document.getElementById("trashCount");
    if (countEl) {
        const shown = items.length;
        countEl.textContent = shown === 0
            ? "Showing 0 - 0 of 0 items"
            : `Showing 1 - ${shown} of ${shown} items`;
    }

    if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5"><div class="no-users"><strong>No Items in Trash</strong><span>Deleted items will appear here.</span></div></td></tr>`;
        return;
    }

    tbody.innerHTML = items.map(item => {
        // 🟢 Added 'plate' so Buses show their plate number in the Trash
        const name = item.data && (item.data.name || item.data.plate || item.data.origin || item.data.date || item.data.mobile || "—");
        const by = item.deletedBy && item.deletedBy.name ? item.deletedBy.name : "System";
        const at = item.deletedAt ? new Date(item.deletedAt).toLocaleString() : "—";
        const color = getUserColor(item.deletedBy && item.deletedBy.id ? item.deletedBy.id : 0);
        const initials = getInitials(by);

        return `<tr>
            <td><span class="role-badge">${item.type}</span></td>
            <td>${name}</td>
            <td>
                <div style="display:flex;align-items:center;gap:8px;">
                    <div style="width:24px;height:24px;border-radius:50%;background:${color};color:${getContrastColor(color)};display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:bold;flex-shrink:0;">${initials}</div>
                    <span>${by}</span>
                </div>
            </td>
            <td>${at}</td>
            <td>
                <div class="actions">
                    <button class="view-btn" onclick="restoreTrashItem(${JSON.stringify(item.id)})">Restore</button>
                    <button class="delete-btn" onclick="permanentlyDeleteTrashItem(${JSON.stringify(item.id)})">Delete</button>
                </div>
            </td>
        </tr>`;
    }).join("");
}

function restoreTrashItem(id) {
    let trash = JSON.parse(localStorage.getItem("trash")) || [];
    const item = trash.find(t => String(t.id) === String(id));
    if (!item) return;

    if (item.type === "User") {
        const users = JSON.parse(localStorage.getItem("users")) || [];
        users.push(item.data);
        localStorage.setItem("users", JSON.stringify(users));
    } else if (item.type === "Role") {
        const roles = JSON.parse(localStorage.getItem("roles")) || [];
        roles.push(item.data);
        localStorage.setItem("roles", JSON.stringify(roles));
    } else if (item.type === "Department") {
        const depts = JSON.parse(localStorage.getItem("departments")) || [];
        depts.push(item.data);
        localStorage.setItem("departments", JSON.stringify(depts));
    } else if (item.type === "Permission") {
        const perms = JSON.parse(localStorage.getItem("permissions")) || [];
        perms.push(item.data);
        localStorage.setItem("permissions", JSON.stringify(perms));
    } else if (item.type === "Bus") {
        const busesArr = JSON.parse(localStorage.getItem("buses")) || [];
        busesArr.push(item.data);
        localStorage.setItem("buses", JSON.stringify(busesArr));
        if (typeof buses !== "undefined") buses = busesArr;
    } else if (item.type === "Route") {
        const routes = JSON.parse(localStorage.getItem("busRoutes")) || [];
        routes.push(item.data);
        localStorage.setItem("busRoutes", JSON.stringify(routes));
        if (typeof busRoutes !== "undefined") busRoutes = routes;
    } else if (item.type === "Schedule") {
        const scheds = JSON.parse(localStorage.getItem("schedules")) || [];
        scheds.push(item.data);
        localStorage.setItem("schedules", JSON.stringify(scheds));
        if (typeof schedules !== "undefined") schedules = scheds;
    } else if (item.type === "Reservation") {
        const res = JSON.parse(localStorage.getItem("reservations")) || [];
        res.push(item.data);
        localStorage.setItem("reservations", JSON.stringify(res));
        if (typeof reservations !== "undefined") reservations = res;
    } else if (item.type === "Driver") {
        const drivers = JSON.parse(localStorage.getItem("busDrivers")) || [];
        drivers.push(item.data);
        localStorage.setItem("busDrivers", JSON.stringify(drivers));
        if (typeof busDrivers !== "undefined") busDrivers = drivers;
    }

    trash = trash.filter(t => String(t.id) !== String(id));
    localStorage.setItem("trash", JSON.stringify(trash));

    if (typeof logActivity === "function") {
        logActivity({ action: "Restored", module: "Trash", details: "Restored " + item.type.toLowerCase(), target: item.data.name || item.data.plate || "" });
    }
    if (typeof showNotification === "function") showNotification("Item restored");
    renderTrash();
    if (typeof displayUsers === "function") displayUsers();
    if (typeof renderDrivers === "function") renderDrivers();
    if (typeof renderAssignments === "function") renderAssignments();
    if (typeof renderBuses === "function") renderBuses();
}

function permanentlyDeleteTrashItem(id) {
    if (!confirm("Permanently delete this item? This cannot be undone.")) return;
    let trash = JSON.parse(localStorage.getItem("trash")) || [];
    const item = trash.find(t => String(t.id) === String(id));
    if (!item) return;

    trash = trash.filter(t => String(t.id) !== String(id));
    localStorage.setItem("trash", JSON.stringify(trash));

    if (typeof logActivity === "function") {
        logActivity({ action: "Deleted", module: "Trash", details: "Permanently deleted " + item.type.toLowerCase(), target: item.data.name || item.data.plate || "" });
    }
    if (typeof showNotification === "function") showNotification("Item permanently deleted");
    renderTrash();
}

function emptyTrash() {
    let trash = JSON.parse(localStorage.getItem("trash")) || [];
    if (trash.length === 0) {
        alert("Trash is already empty.");
        return;
    }
    if (!confirm("Permanently delete all items in trash?")) return;

    const count = trash.length;
    localStorage.setItem("trash", JSON.stringify([]));

    if (typeof logActivity === "function") {
        logActivity({ action: "Deleted", module: "Trash", details: `Emptied trash (${count} items)`, target: "" });
    }
    if (typeof showNotification === "function") showNotification(`Trash emptied (${count} items removed)`);
    renderTrash();
}

document.getElementById("trashSearchInput")?.addEventListener("input", renderTrash);
document.getElementById("trashTypeFilter")?.addEventListener("change", renderTrash);
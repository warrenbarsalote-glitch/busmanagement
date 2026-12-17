/* bus-drivers.js — Crew picker (Drivers + Conductors) */

function seedDriversIfEmpty() {
    /* nothing to seed */
}

function getRoleUsers(roleName) {
    return users.filter(u =>
        (u.role || "").toLowerCase() === roleName.toLowerCase() &&
        (u.status || "Active") === "Active"
    );
}

function renderDrivers() {
    const tbody = document.getElementById("driverTableBody");
    if (!tbody) return;

    const canManage = hasPermission("manage_drivers");
    const addBtn = document.querySelector('button[onclick="openDriverModal()"]');
    if (addBtn) addBtn.style.display = canManage ? "" : "none";

    const search = ((document.getElementById("driverSearchInput") || {}).value || "").toLowerCase().trim();
    const filtered = busDrivers.filter(driver =>
        !search ||
        (driver.name || "").toLowerCase().includes(search) ||
        (driver.email || "").toLowerCase().includes(search) ||
        (driver.role || "").toLowerCase().includes(search)
    );
    const countEl = document.getElementById("totalDriversCount");
    if (countEl) countEl.textContent = busDrivers.length;

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4"><div class="no-users"><strong>No crew yet</strong><span>Click + Add Crew to pick drivers and conductors</span></div></td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(driver => {
        const roleClass = (driver.role || "").toLowerCase() === "driver" ? "hl hl-super" : "hl hl-verified";
        const actions = canManage
            ? `<div class="actions"><button class="delete-btn" onclick="deleteDriver(${driver.id})">Delete</button></div>`
            : `<span style="color:#555;font-size:9px;">—</span>`;
        return `<tr>
            <td>${driver.name || "—"}</td>
            <td>${driver.email || "—"}</td>
            <td><span class="${roleClass}">${driver.role || "—"}</span></td>
            <td>${actions}</td>
        </tr>`;
    }).join("");
}

function openDriverModal() {
    if (!hasPermission("manage_drivers")) {
        alert("You don't have permission to manage crew.");
        return;
    }
    const modal = document.getElementById("driverModal");
    if (!modal) return;

    const driverBox = document.getElementById("driverListBox");
    const conductorBox = document.getElementById("conductorListBox");

    const drivers = getRoleUsers("driver");
    const conductors = getRoleUsers("conductor");

    if (driverBox) {
        if (drivers.length === 0) {
            driverBox.innerHTML = `<div class="no-users" style="padding:20px;"><strong>No users with the driver role</strong><span>Assign the "driver" role in User Management first</span></div>`;
        } else {
            driverBox.innerHTML = drivers.map(u => {
                const already = busDrivers.some(d => d.userId === u.id);
                return `<label class="driver-pick">
                    <input type="checkbox" value="${u.id}" data-role="driver" ${already ? "checked" : ""}>
                    <div class="driver-pick-info">
                        <div class="driver-pick-name">${u.name || "—"}</div>
                        <div class="driver-pick-email">${u.email || "—"}</div>
                    </div>
                </label>`;
            }).join("");
        }
    }

    if (conductorBox) {
        if (conductors.length === 0) {
            conductorBox.innerHTML = `<div class="no-users" style="padding:20px;"><strong>No users with the conductor role</strong><span>Assign the "conductor" role in User Management first</span></div>`;
        } else {
            conductorBox.innerHTML = conductors.map(u => {
                const already = busDrivers.some(d => d.userId === u.id);
                return `<label class="driver-pick">
                    <input type="checkbox" value="${u.id}" data-role="conductor" ${already ? "checked" : ""}>
                    <div class="driver-pick-info">
                        <div class="driver-pick-name">${u.name || "—"}</div>
                        <div class="driver-pick-email">${u.email || "—"}</div>
                    </div>
                </label>`;
            }).join("");
        }
    }

    modal.classList.add("show");
}

function closeDriverModal() {
    document.getElementById("driverModal").classList.remove("show");
}

function saveDrivers() {
    if (!hasPermission("manage_drivers")) {
        alert("You don't have permission to manage crew.");
        return;
    }
    const checked = [...document.querySelectorAll("#driverListBox input[type=checkbox]:checked, #conductorListBox input[type=checkbox]:checked")];
    const checkedIds = checked.map(cb => Number(cb.value));

    busDrivers
        .filter(driver => !checkedIds.includes(driver.userId))
        .forEach(driver => moveToTrash("Driver", driver));
    busDrivers = busDrivers.filter(d => checkedIds.includes(d.userId));

    let added = 0;
    checked.forEach(cb => {
        const userId = Number(cb.value);
        const role = cb.dataset.role || "driver";
        const user = users.find(u => u.id === userId);
        if (!user) return;
        if (busDrivers.some(d => d.userId === userId)) return;

        const newId = busDrivers.length ? Math.max(...busDrivers.map(d => d.id)) + 1 : 1;
        busDrivers.push({
            id: newId,
            userId: user.id,
            name: user.name,
            email: user.email,
            role: role
        });
        added++;
    });

    saveBusData();
    closeDriverModal();
    renderDrivers();
    if (typeof showNotification === "function") showNotification(`Saved. ${added} added.`);
}

function deleteDriver(id) {
    if (!hasPermission("manage_drivers")) {
        alert("You don't have permission to delete crew.");
        return;
    }
    const d = busDrivers.find(x => x.id === id);
    if (!d) return;
    if (!confirm(`Remove ${d.name} from crew?`)) return;
    moveToTrash("Driver", d);
    busDrivers = busDrivers.filter(x => x.id !== id);
    saveBusData();
    renderDrivers();
    if (typeof showNotification === "function") showNotification("Crew member moved to trash.");
}

document.addEventListener("DOMContentLoaded", () => {
    const search = document.getElementById("driverSearchInput");
    if (search) search.addEventListener("input", renderDrivers);
});

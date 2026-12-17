/* bus-routes.js */

let editRouteId = null;

function renderRoutes() {
    const tbody = document.getElementById("routeTableBody");
    if (!tbody) return;

    const canManage = hasPermission("manage_routes");

    const addBtn = document.querySelector('button[onclick="openRouteModal()"]');
    if (addBtn) addBtn.style.display = canManage ? "" : "none";

    const countEl = document.getElementById("totalRoutesCount");
    if (countEl) countEl.textContent = busRoutes.length;

    const search = ((document.getElementById("routeSearchInput") || {}).value || "").toLowerCase().trim();
    let filtered = [...busRoutes];
    if (search) {
        filtered = filtered.filter(r =>
            (r.origin || "").toLowerCase().includes(search) ||
            (r.destination || "").toLowerCase().includes(search)
        );
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5"><div class="no-users"><strong>No routes</strong><span>Click + Add Route to create one</span></div></td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(r => {
        const actions = canManage
            ? `<div class="actions">
                <button class="edit-btn" onclick="openRouteModal(${r.id})">Edit</button>
                <button class="delete-btn" onclick="deleteRoute(${r.id})">Delete</button>
               </div>`
            : `<span style="color:#555;font-size:9px;">—</span>`;
        return `<tr>
            <td>${r.origin || "—"}</td>
            <td>${r.destination || "—"}</td>
            <td>${r.distance != null ? r.distance + " km" : "—"}</td>
            <td>${r.duration != null ? r.duration + " min" : "—"}</td>
            <td>${actions}</td>
        </tr>`;
    }).join("");
}

function openRouteModal(id) {
    if (!hasPermission("manage_routes")) {
        alert("You don't have permission to manage routes.");
        return;
    }
    editRouteId = id || null;
    document.getElementById("routeModalTitle").textContent = id ? "Edit Route" : "Add Route";
    document.getElementById("routeId").value = id || "";
    if (id) {
        const r = busRoutes.find(x => x.id === id);
        if (r) {
            document.getElementById("routeOrigin").value = r.origin || "";
            document.getElementById("routeDestination").value = r.destination || "";
            document.getElementById("routeDistance").value = r.distance || "";
            document.getElementById("routeDuration").value = r.duration || "";
        }
    } else {
        document.getElementById("routeOrigin").value = "";
        document.getElementById("routeDestination").value = "";
        document.getElementById("routeDistance").value = "";
        document.getElementById("routeDuration").value = "";
    }
    document.getElementById("routeModal").classList.add("show");
}

function closeRouteModal() {
    document.getElementById("routeModal").classList.remove("show");
    editRouteId = null;
}

function saveRoute(e) {
    if (e) e.preventDefault();
    if (!hasPermission("manage_routes")) {
        alert("You don't have permission to manage routes.");
        return;
    }
    const origin = document.getElementById("routeOrigin").value.trim();
    const destination = document.getElementById("routeDestination").value.trim();
    const distance = parseFloat(document.getElementById("routeDistance").value);
    const duration = parseInt(document.getElementById("routeDuration").value, 10);

    if (!origin || !destination || !distance || !duration) {
        showNotification("Please fill all fields.");
        return;
    }

    if (editRouteId) {
        const idx = busRoutes.findIndex(r => r.id === editRouteId);
        if (idx >= 0) {
            busRoutes[idx] = { ...busRoutes[idx], origin, destination, distance, duration };
            showNotification("Route updated.");
        }
    } else {
        const newId = busRoutes.length ? Math.max(...busRoutes.map(r => r.id)) + 1 : 1;
        busRoutes.push({ id: newId, origin, destination, distance, duration });
        showNotification("Route added.");
    }
    saveBusData();
    closeRouteModal();
    renderRoutes();
}

function deleteRoute(id) {
    if (!hasPermission("manage_routes")) {
        alert("You don't have permission to delete routes.");
        return;
    }
    if (!confirm("Delete this route?")) return;
    const route = busRoutes.find(r => r.id === id);
    if (!route) return;
    moveToTrash("Route", route);
    busRoutes = busRoutes.filter(r => r.id !== id);
    saveBusData();
    showNotification("Route moved to trash.");
    renderRoutes();
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("routeForm");
    if (form) form.addEventListener("submit", saveRoute);
    const search = document.getElementById("routeSearchInput");
    if (search) search.addEventListener("input", renderRoutes);
});

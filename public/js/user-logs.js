/* user-logs.js */

let currentTimeFilter = "recent"; // Default

function setTimeFilter(range, btn) {
    currentTimeFilter = range;
    
    // Highlight the active button
    document.querySelectorAll(".time-filter-btn").forEach(b => {
        b.style.background = "#111";
        b.style.color = "#ccc";
        b.style.borderColor = "#292929";
    });
    if (btn) {
        btn.style.background = "#ff2020";
        btn.style.color = "#fff";
        btn.style.borderColor = "#ff2020";
    }
    
    logsCurrentPage = 1; 
    renderLogs();
}

function getTimeRangeCutoff(range) {
    const now = Date.now();
    if (range === "pastday") return now - 24 * 60 * 60 * 1000;
    if (range === "last3days") return now - 3 * 24 * 60 * 60 * 1000;
    if (range === "lastweek") return now - 7 * 24 * 60 * 60 * 1000;
    if (range === "lastmonth") return now - 30 * 24 * 60 * 60 * 1000;
    if (range === "alltime") return 0;
    return now - 60 * 60 * 1000; // recent (1 hour)
}

function getFilteredLogs() {
    const search = (document.getElementById("logsSearchInput")?.value || "").toLowerCase().trim();
    const action = document.getElementById("logsActionFilter")?.value || "All Actions";
    const user = document.getElementById("logsUserFilter")?.value || "All Users";
    const module = document.getElementById("logsModuleFilter")?.value || "All Modules";
    
    // Use the global variable set by the button
    const cutoff = getTimeRangeCutoff(currentTimeFilter);

    return activityLog.filter(l => {
        // 1. Time Filter
        if (new Date(l.timestamp).getTime() < cutoff) return false;
        
        // 2. Search Filter
        if (search && !JSON.stringify(l).toLowerCase().includes(search)) return false;
        
        // 3. Action Filter
        if (action !== "All Actions" && l.action !== action) return false;
        
        // 4. User Filter
        if (user !== "All Users" && l.userName !== user) return false;
        
        // 5. Module Filter
        if (module !== "All Modules") {
            const modName = (l.module || "").toLowerCase();
            if (module === "Bus Management") {
                if (!modName.includes("bus") && !modName.includes("route") && !modName.includes("assign") && !modName.includes("schedule") && !modName.includes("reservation")) return false;
            } else if (module === "User Management") {
                if (!modName.includes("user") && !modName.includes("role") && !modName.includes("permission") && !modName.includes("department")) return false;
            } else {
                if (modName !== module.toLowerCase()) return false;
            }
        }
        return true;
    }).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

function renderLogs() {
    const hasView = hasPermission("view_logs");
    const noAccess = document.getElementById("logsNoAccess");
    const content = document.getElementById("logsContent");
    if (!hasView) {
        if (noAccess) noAccess.style.display = "";
        if (content) content.style.display = "none";
        return;
    }
    if (noAccess) noAccess.style.display = "none";
    if (content) content.style.display = "";

    populateLogFilterDropdowns();
    
    const filtered = getFilteredLogs();
    const tbody = document.getElementById("logsTableBody");
    
    // Show empty state if no logs match
    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7"><div class="no-users"><strong>No Activity Logs</strong><span>No activity found for this time range.</span></div></td></tr>`;
        document.getElementById("logsCount").textContent = `Showing 0 - 0 of 0 logs`;
        document.getElementById("logsPagination").innerHTML = "";
        return;
    }

    // Render the table
    const totalPages = Math.max(1, Math.ceil(filtered.length / LOGS_PER_PAGE));
    if (logsCurrentPage > totalPages) logsCurrentPage = totalPages;
    const start = (logsCurrentPage - 1) * LOGS_PER_PAGE;
    const page = filtered.slice(start, start + LOGS_PER_PAGE);

    tbody.innerHTML = page.map((l, idx) => {
        const num = start + idx + 1;
        const color = getUserColor(l.userId || 0);
        const initials = getInitials(l.userName || "U");
        const actionKey = (l.action || "").toLowerCase().replace(/\s+/g, "");
        let badgeClass = "log-badge-viewed";
        if (actionKey.includes("created") || actionKey.includes("loggedin")) badgeClass = "log-badge-created";
        else if (actionKey.includes("updated") || actionKey.includes("assigned")) badgeClass = "log-badge-updated";
        else if (actionKey.includes("deleted") || actionKey.includes("loggedout") || actionKey.includes("cleared")) badgeClass = "log-badge-deleted";

        const dt = new Date(l.timestamp);
        const dateStr = dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        const timeStr = dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

        const canClear = hasPermission("clear_logs");
        const actionsHtml = canClear
            ? `<div class="actions"><button class="view-btn" onclick="viewLogEntry('${l.id}')">View</button><button class="delete-btn" onclick="clearLogEntry('${l.id}')">Clear</button></div>`
            : `<div class="actions"><button class="view-btn" onclick="viewLogEntry('${l.id}')">View</button></div>`;

        return `<tr>
            <td class="col-num">${num}</td>
            <td class="col-user"><div class="log-user-cell"><div class="log-user-avatar" style="background:${color};color:${getContrastColor(color)};">${initials}</div><div class="log-user-info"><strong>${l.userName || "System"}</strong><span>${l.userId || "—"}</span></div></div></td>
            <td class="col-action"><span class="log-badge ${badgeClass}">${l.action || "—"}</span></td>
            <td class="col-module"><span class="log-module">${l.module || "—"}</span></td>
            <td class="col-details"><div class="log-details"><span class="log-details-main">${l.details || "—"}</span>${l.target ? `<span class="log-details-target">${l.target}</span>` : ""}</div></td>
            <td class="col-time"><div class="log-time"><span class="log-time-date">${dateStr}</span><span class="log-time-clock">${timeStr}</span></div></td>
            <td class="col-menu">${actionsHtml}</td>
        </tr>`;
    }).join("");

    // Pagination
    document.getElementById("logsCount").textContent = `Showing ${start + 1} - ${Math.min(start + LOGS_PER_PAGE, filtered.length)} of ${filtered.length} logs`;
    
    let html = `<button ${logsCurrentPage === 1 ? "disabled" : ""} onclick="goToLogsPage(${logsCurrentPage - 1})">‹</button>`;
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= logsCurrentPage - 1 && i <= logsCurrentPage + 1)) {
            html += `<button class="${i === logsCurrentPage ? "active" : ""}" onclick="goToLogsPage(${i})">${i}</button>`;
        } else if (i === logsCurrentPage - 2 || i === logsCurrentPage + 2) {
            html += `<button disabled>...</button>`;
        }
    }
    html += `<button ${logsCurrentPage === totalPages ? "disabled" : ""} onclick="goToLogsPage(${logsCurrentPage + 1})">›</button>`;
    document.getElementById("logsPagination").innerHTML = html;
}

function goToLogsPage(page) {
    logsCurrentPage = page;
    renderLogs();
}

function populateLogFilterDropdowns() {
    const actionSel = document.getElementById("logsActionFilter");
    const userSel = document.getElementById("logsUserFilter");
    const moduleSel = document.getElementById("logsModuleFilter");
    if (!actionSel || !userSel || !moduleSel) return;

    const actions = [...new Set(activityLog.map(l => l.action).filter(Boolean))].sort();
    const users = [...new Set(activityLog.map(l => l.userName).filter(Boolean))].sort();
    let modules = ["All Modules", "User Management", "Bus Management", "Authentication", "Trash"];

    const curAction = actionSel.value;
    const curUser = userSel.value;
    const curModule = moduleSel.value;

    actionSel.innerHTML = `<option value="All Actions">All Actions</option>` + actions.map(a => `<option value="${a}">${a}</option>`).join("");
    userSel.innerHTML = `<option value="All Users">All Users</option>` + users.map(u => `<option value="${u}">${u}</option>`).join("");
    moduleSel.innerHTML = modules.map(m => `<option value="${m}">${m}</option>`).join("");

    if ([...actionSel.options].some(o => o.value === curAction)) actionSel.value = curAction;
    if ([...userSel.options].some(o => o.value === curUser)) userSel.value = curUser;
    if ([...moduleSel.options].some(o => o.value === curModule)) moduleSel.value = curModule;
}

// Other necessary functions
function viewLogEntry(id) {
    const l = activityLog.find(x => String(x.id) === String(id));
    if (!l) return;
    document.getElementById("viewLogId").value = l.id;
    document.getElementById("viewLogUserId").value = l.userId || "—";
    document.getElementById("viewLogUser").value = l.userName || "—";
    document.getElementById("viewLogAction").value = l.action || "—";
    document.getElementById("viewLogModule").value = l.module || "—";
    document.getElementById("viewLogDetails").value = l.details || "—";
    document.getElementById("viewLogTarget").value = l.target || "—";
    const dt = new Date(l.timestamp);
    document.getElementById("viewLogDate").value = dt.toLocaleDateString();
    document.getElementById("viewLogTime").value = dt.toLocaleTimeString();
    document.getElementById("viewLogModal").classList.add("show");
}
function closeViewLogModal() { document.getElementById("viewLogModal").classList.remove("show"); }
function clearLogEntry(id) { logToDelete = id; pendingDeleteType = "log"; pendingDeleteIndex = null; document.getElementById("confirmTitle").textContent = "Clear Log Entry?"; document.getElementById("confirmMessage").textContent = "Are you sure you want to permanently clear this log entry?"; document.getElementById("confirmModal").classList.add("show"); }
function openClearRangeModal() { const filtered = getFilteredLogs(); if (filtered.length === 0) { showNotification("No logs found to clear."); return; } pendingDeleteType = "clearFiltered"; pendingDeleteIndex = filtered.map(l => l.id); document.getElementById("confirmTitle").textContent = "Clear Filtered Logs?"; document.getElementById("confirmMessage").textContent = `This will permanently delete the ${filtered.length} log(s) currently shown.`; document.getElementById("confirmModal").classList.add("show"); }

// Event Listeners for Search and other dropdowns
document.getElementById("logsSearchInput")?.addEventListener("input", () => { logsCurrentPage = 1; renderLogs(); });
document.getElementById("logsActionFilter")?.addEventListener("change", () => { logsCurrentPage = 1; renderLogs(); });
document.getElementById("logsUserFilter")?.addEventListener("change", () => { logsCurrentPage = 1; renderLogs(); });
document.getElementById("logsModuleFilter")?.addEventListener("change", () => { logsCurrentPage = 1; renderLogs(); });

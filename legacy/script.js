/* script.js — shared state and router (Laravel Port) */

const USERS_PER_PAGE = 10;
const DEPTS_PER_PAGE = 10;
const LOGS_PER_PAGE = 10;

let currentPage = 1;
let deptCurrentPage = 1;
let userToDelete = null;

const MAX_ACTIVITY = 500;
const ACTIVITY_PER_PAGE = 10;
let activityCurrentPage = 1;
let logToDelete = null;
let logsCurrentPage = 1;

const AVATAR_COLORS = [
    "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7",
    "#DDA0DD", "#FF8A5C", "#A8E6CF", "#FFB3B3", "#87CEEB",
    "#F7B267", "#B39CD0", "#6BCB77", "#F76C6C", "#4D96FF",
    "#FFC75F", "#845EC2", "#00C9A7", "#F9F871", "#FF9671"
];

const userColors = {};
const deptColors = {};

let editPermissionIndex = null;
let editRoleIndex = null;
let pendingDeleteType = null;
let pendingDeleteIndex = null;

let currentUser = null;
let currentPermissions = [];

async function loadLoggedInUser() {
    try {
        const response = await fetch('/api/me', {
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) {
            window.location.replace("/login");
            return;
        }

        const data = await response.json();
        
        // Map Laravel user to vanilla JS user format
        currentUser = {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            department: data.user.department,
            status: data.user.status,
            verified: data.user.verified,
            is_protected: data.user.is_protected,
            role: data.user.role
        };
        
        currentPermissions = data.permissions;

        // Update UI
        const nameEl = document.getElementById("sidebarName");
        const emailEl = document.getElementById("sidebarEmail");
        const avatar = document.getElementById("sidebarAvatar");
        if (nameEl) nameEl.textContent = currentUser.name;
        if (emailEl) emailEl.textContent = currentUser.email;
        if (avatar) {
            avatar.textContent = getInitials(currentUser.name);
            const color = getUserColor(currentUser.id);
            avatar.style.background = color;
            avatar.style.color = getContrastColor(color);
        }

        applyPermissions();
    } catch (error) {
        console.error("Failed to load user:", error);
        // window.location.replace("/login"); // Temporarily disabled
    }
}

function logout() {
    if (!confirm("Log out of your account?")) return;
    
    // Create a hidden form to submit a POST request to Laravel's logout route
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = '/logout';
    
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (csrfToken) {
        const csrfInput = document.createElement('input');
        csrfInput.type = 'hidden';
        csrfInput.name = '_token';
        csrfInput.value = csrfToken;
        form.appendChild(csrfInput);
    }
    
    document.body.appendChild(form);
    form.submit();
}

function showView(view) {
    /* Close every open modal before switching views */
    document.querySelectorAll(".modal.show").forEach(m => m.classList.remove("show"));

    const allViews = [
        "mainDashboardView", "dashboardView", "usersView", "departmentsView", "logsView", "trashView",
        "busDashboardView", "busListView", "busDriversView", "busAssignView",
        "busRoutesView", "busSchedulesView", "busSeatsView", "busReservationsView",
        "busPassengersView", "busReportsView", "settingsView"
    ];
    allViews.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
    });

    if (view === "main_dashboard") { 
        document.getElementById("mainDashboardView").style.display = ""; 
        renderMainDashboard(); 
    }
    else if (view === "dashboard") { document.getElementById("dashboardView").style.display = ""; renderDashboard(); }
    else if (view === "departments") { document.getElementById("departmentsView").style.display = ""; renderDepartments(); }
    else if (view === "logs") { document.getElementById("logsView").style.display = ""; renderLogs(); }
    else if (view === "trash") { document.getElementById("trashView").style.display = ""; if (typeof renderTrash === "function") renderTrash(); }
    else if (view === "settings") { document.getElementById("settingsView").style.display = ""; }
    else if (view === "bus_dashboard") { document.getElementById("busDashboardView").style.display = ""; if (typeof renderBusDashboard === "function") renderBusDashboard(); }
    else if (view === "bus_list") { document.getElementById("busListView").style.display = ""; if (typeof renderBuses === "function") renderBuses(); }
    else if (view === "bus_drivers") { document.getElementById("busDriversView").style.display = ""; if (typeof renderDrivers === "function") renderDrivers(); }
    else if (view === "bus_assign") { document.getElementById("busAssignView").style.display = ""; if (typeof renderAssignments === "function") renderAssignments(); }
    else if (view === "bus_routes") { document.getElementById("busRoutesView").style.display = ""; if (typeof renderRoutes === "function") renderRoutes(); }
    else if (view === "bus_schedules") { document.getElementById("busSchedulesView").style.display = ""; if (typeof renderSchedules === "function") renderSchedules(); }
    else if (view === "bus_seats" || view === "bus_seatmap") { document.getElementById("busSeatsView").style.display = ""; if (typeof renderSeatMap === "function") renderSeatMap(); else if (typeof renderSeatsView === "function") renderSeatsView(); }
    else if (view === "bus_reservations") { document.getElementById("busReservationsView").style.display = ""; if (typeof renderReservations === "function") renderReservations(); }
    else if (view === "bus_passengers") { document.getElementById("busPassengersView").style.display = ""; if (typeof renderPassengers === "function") renderPassengers(); }
    else if (view === "bus_reports") { document.getElementById("busReportsView").style.display = ""; if (typeof renderBusReports === "function") renderBusReports(); }
    else { document.getElementById("usersView").style.display = ""; displayUsers(); }

    const navs = document.querySelectorAll(".nav-item");
    navs.forEach(n => n.classList.remove("active"));

    if (["main_dashboard", "dashboard", "users", "departments", "logs"].includes(view)) {
        const ug = document.getElementById("userMgmtGroup");
        if (ug) ug.classList.add("open");
    }
    if (String(view).startsWith("bus_")) {
        const bg = document.getElementById("busMgmtGroup");
        if (bg) bg.classList.add("open");
    }

    let matchText = "users";
    if (view === "main_dashboard") matchText = "main dashboard";
    if (view === "dashboard") matchText = "dashboard";
    if (view === "departments") matchText = "departments";
    if (view === "logs") matchText = "activity logs";
    if (view === "trash") matchText = "trash";
    if (view === "settings") matchText = "settings";
    if (view === "bus_dashboard") matchText = "dashboard";
    if (view === "bus_list") matchText = "buses";
    if (view === "bus_drivers") matchText = "drivers";
    if (view === "bus_assign") matchText = "assignments";
    if (view === "bus_routes") matchText = "routes";
    if (view === "bus_schedules") matchText = "schedules";
    if (view === "bus_seats" || view === "bus_seatmap") matchText = "seat map";
    if (view === "bus_reservations") matchText = "reservations";
    if (view === "bus_passengers") matchText = "passengers";
    if (view === "bus_reports") matchText = "reports";

    const clicked = [...navs].find(n => n.classList.contains("nav-sub") && n.textContent.toLowerCase().includes(matchText))
        || [...navs].find(n => !n.classList.contains("nav-sub") && !n.classList.contains("nav-parent") && n.textContent.toLowerCase().includes(matchText));
    if (clicked) clicked.classList.add("active");

    if (window.innerWidth <= 767) {
        const sidebar = document.getElementById("appSidebar");
        const overlay = document.getElementById("sidebarOverlay");
        if (sidebar) sidebar.classList.remove("open");
        if (overlay) overlay.classList.remove("show");
    }
}

function renderMainDashboard() {
    if (!hasPermission("main_view_dashboard")) {
        document.getElementById("mainDashboardNoAccess").style.display = "";
        document.getElementById("mainDashboardContent").style.display = "none";
        return;
    }
    document.getElementById("mainDashboardNoAccess").style.display = "none";
    document.getElementById("mainDashboardContent").style.display = "";

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

    // User Stats
    if (hasPermission("user_view_dashboard_stats")) {
        set("mainDashTotalUsers", typeof users !== 'undefined' ? users.length : 0);
        set("mainDashActiveUsers", typeof users !== 'undefined' ? users.filter(u => u.status === "Active").length : 0);
        set("mainDashDepartments", typeof departments !== 'undefined' ? departments.length : 0);
        set("mainDashRoles", typeof roles !== 'undefined' ? roles.length : 0);
    }

    // Bus Stats
    if (hasPermission("bus_view_dashboard_stats")) {
        set("mainDashTotalBuses", typeof buses !== 'undefined' ? buses.length : 0);
        set("mainDashScheduledTrips", typeof schedules !== 'undefined' ? schedules.length : 0);
        
        const activeReservations = typeof reservations !== 'undefined' ? reservations.filter(r => r.status === "Confirmed" || r.status === "Pending") : [];
        set("mainDashTotalReservations", activeReservations.length);
        
        const revenue = typeof reservations !== 'undefined' ? reservations
            .filter(r => r.status === "Confirmed")
            .reduce((sum, r) => sum + (Number(r.amount) || 0), 0) : 0;
        set("mainDashRevenue", typeof formatCurrency === "function" ? formatCurrency(revenue) : "₱" + revenue.toFixed(2));
    }

    // Combined Activity (Latest 10)
    const list = document.getElementById("mainDashActivityList");
    if (list) {
        const logs = typeof activityLog !== 'undefined' ? activityLog : [];
        const sortedLogs = [...logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 10);
        if (sortedLogs.length === 0) {
            list.innerHTML = `<div class="activity-empty">No recent activity</div>`;
        } else {
            list.innerHTML = sortedLogs.map(l => {
                const color = getUserColor(l.userId || 0);
                const initials = getInitials(l.userName || "U");
                return `<div class="activity-item">
                    <div class="activity-avatar" style="background:${color};color:${getContrastColor(color)};">${initials}</div>
                    <div class="activity-text"><strong>${l.userName || "System"}</strong> ${l.action.toLowerCase()} ${l.details || ""}</div>
                    <div class="activity-time">${timeAgo(l.timestamp)}</div>
                </div>`;
            }).join("");
        }
    }
}

function renderDashboard() {
    const hasDashboard = hasPermission("view_dashboard");
    const hasStats = hasPermission("view_dashboard_stats");
    const noAccessEl = document.getElementById("dashboardNoAccess");
    const contentEl = document.getElementById("dashboardContent");
    const statsEl = document.getElementById("dashboardStats");
    if (!hasDashboard) {
        /* No permission — bounce them to the first page they can see */
        if (hasPermission("view_bus")) { showView("bus_dashboard"); return; }
        if (hasPermission("manage_seats")) { showView("bus_seatmap"); return; }
        if (hasPermission("manage_bookings")) { showView("bus_reservations"); return; }
        if (hasPermission("view_users")) { showView("users"); return; }
        if (hasPermission("view_departments")) { showView("departments"); return; }
        if (hasPermission("view_logs")) { showView("logs"); return; }
        noAccessEl.style.display = "";
        contentEl.style.display = "none";
        return;
    }
    noAccessEl.style.display = "none";
    contentEl.style.display = "";
    statsEl.style.display = hasStats ? "" : "none";
    if (hasStats && typeof users !== 'undefined') {
        document.getElementById("dashTotalUsers").textContent = users.length;
        document.getElementById("dashActiveUsers").textContent = users.filter(u => u.status === "Active").length;
        document.getElementById("dashInactiveUsers").textContent = users.filter(u => u.status === "Inactive").length;
        document.getElementById("dashRoles").textContent = typeof roles !== 'undefined' ? roles.length : 0;
        document.getElementById("dashDepartments").textContent = typeof departments !== 'undefined' ? departments.length : 0;
        document.getElementById("dashSuperAdmins").textContent = users.filter(u => isProtectedUser(u) || roleHasSuperAdmin(u.role)).length;
        document.getElementById("dashVerified").textContent = users.filter(u => isVerifiedUser(u)).length;
        
        let protectedCount = users.filter(u => isProtectedUser(u)).length;
        if (protectedCount > 0 && users.some(u => roleHasSuperAdmin(u.role))) {
            protectedCount = 2; 
        }
        document.getElementById("dashProtected").textContent = protectedCount;
    }
    
    // Activity List Rendering with Pagination
    const activityList = document.getElementById("activityList");
    if (activityList) {
        const logs = typeof activityLog !== 'undefined' ? activityLog : [];
        const sortedLogs = [...logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        const totalPages = Math.ceil(sortedLogs.length / ACTIVITY_PER_PAGE) || 1;
        if (activityCurrentPage > totalPages) activityCurrentPage = totalPages;
        
        const start = (activityCurrentPage - 1) * ACTIVITY_PER_PAGE;
        const pageLogs = sortedLogs.slice(start, start + ACTIVITY_PER_PAGE);

        if (pageLogs.length === 0) {
            activityList.innerHTML = `<div class="activity-empty">No recent activity</div>`;
        } else {
            activityList.innerHTML = pageLogs.map(l => {
                const color = getUserColor(l.userId || 0);
                const initials = getInitials(l.userName || "U");
                
                let actionText = l.action.toLowerCase();
                let detailsText = "";
                if (l.details && l.details.toLowerCase() !== l.action.toLowerCase() && l.details.toLowerCase() !== "user logged in") {
                    detailsText = l.details;
                }

                return `<div class="activity-item">
                    <div class="activity-avatar" style="background:${color};color:${getContrastColor(color)};">${initials}</div>
                    <div class="activity-text"><strong>${l.userName || "System"}</strong> ${actionText} ${detailsText}</div>
                    <div class="activity-time">${timeAgo(l.timestamp)}</div>
                </div>`;
            }).join("");
        }
        
        const prevBtn = document.getElementById("activityPrevButton");
        const nextBtn = document.getElementById("activityNextButton");
        if (prevBtn) prevBtn.disabled = activityCurrentPage === 1;
        if (nextBtn) nextBtn.disabled = activityCurrentPage >= totalPages;
    }
}

async function init() {
    await loadLoggedInUser();
    if (!currentUser) return;

    // FETCH DATA FROM LARAVEL
    if (typeof fetchUsers === "function") await fetchUsers();
    if (typeof fetchDepartments === "function") await fetchDepartments();
    if (typeof fetchActivityLogs === "function") await fetchActivityLogs();

    // ... rest of the init function (renderPermissionCheckboxes, etc.)

    if (typeof renderPermissionCheckboxes === "function") renderPermissionCheckboxes();
    if (typeof refreshRoleDropdowns === "function") refreshRoleDropdowns();
    if (typeof refreshDepartmentDropdown === "function") refreshDepartmentDropdown();
    if (typeof loadRolePermissions === "function") loadRolePermissions();

    if (typeof seedBusDataIfEmpty === "function") seedBusDataIfEmpty();
    if (typeof seedDriversIfEmpty === "function") seedDriversIfEmpty();

    /* Decide the landing page based on permissions */
    if (hasPermission("main_view_dashboard")) {
        showView("main_dashboard");
    } else if (hasPermission("view_dashboard")) {
        showView("dashboard");
    } else if (hasPermission("view_bus")) {
        showView("bus_dashboard");
    } else if (hasPermission("manage_seats")) {
        showView("bus_seatmap");
    } else if (hasPermission("manage_bookings")) {
        showView("bus_reservations");
    } else if (hasPermission("view_users")) {
        showView("users");
    } else if (hasPermission("view_departments")) {
        showView("departments");
    } else if (hasPermission("view_logs")) {
        showView("logs");
    } else if (hasPermission("view_trash")) {
        showView("trash");
    } else {
        showView("dashboard");
    }

    /* Open the right sidebar group */
    const userMgmtGroup = document.getElementById("userMgmtGroup");
    if (userMgmtGroup) userMgmtGroup.classList.add("open");
    const busMgmtGroup = document.getElementById("busMgmtGroup");
    if (busMgmtGroup) busMgmtGroup.classList.add("open");
}

function toggleUserMgmt(event) {
    if (event) event.preventDefault();
    const group = document.getElementById("userMgmtGroup");
    if (!group) return;
    group.classList.toggle("open");
}

function toggleBusMgmt(event) {
    if (event) event.preventDefault();
    const group = document.getElementById("busMgmtGroup");
    if (!group) return;
    group.classList.toggle("open");
}

function toggleMobileSidebar() {
    const sidebar = document.getElementById("appSidebar");
    const overlay = document.getElementById("sidebarOverlay");
    if (!sidebar) return;
    sidebar.classList.toggle("open");
    if (overlay) overlay.classList.toggle("show");
}

["userModal", "permissionModal", "roleModal", "confirmModal", "viewModal", "departmentModal",
 "viewDepartmentModal", "viewLogModal", "profileModal", "busModal", "routeModal",
 "scheduleModal", "reservationModal", "driverModal", "assignModal", "clearDateModal",
 "crewDetailModal"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", function (event) {
        if (event.target === this) this.classList.remove("show");
    });
});

// Initialize
document.addEventListener("DOMContentLoaded", init);

/* ---------- THEME TOGGLE LOGIC (Per User) ---------- */
function getCurrentTheme() {
    // Fallback to local storage for theme only
    const userEmail = currentUser ? currentUser.email : "default";
    return localStorage.getItem("theme_" + userEmail) || "dark"; 
}

function applyTheme() {
    const theme = getCurrentTheme();
    const body = document.body;
    const icon = document.getElementById("themeIcon");
    const text = document.getElementById("themeText");

    if (theme === "light") {
        body.classList.add("light-mode");
        if (icon) icon.textContent = "☀️";
        if (text) text.textContent = "Light Mode";
    } else {
        body.classList.remove("light-mode");
        if (icon) icon.textContent = "🌙";
        if (text) text.textContent = "Dark Mode";
    }
}

function toggleTheme() {
    const currentTheme = getCurrentTheme();
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    
    const userEmail = currentUser ? currentUser.email : "default";
    localStorage.setItem("theme_" + userEmail, newTheme);
    
    applyTheme();
}

// Apply theme on load
applyTheme(); 

/* ---------- ACTIVITY PAGINATION ---------- */
function activityNextPage() {
    const logs = typeof activityLog !== 'undefined' ? activityLog : [];
    const totalPages = Math.ceil(logs.length / ACTIVITY_PER_PAGE);
    if (activityCurrentPage < totalPages) {
        activityCurrentPage++;
        renderDashboard(); 
    }
}

function activityPreviousPage() {
    if (activityCurrentPage > 1) {
        activityCurrentPage--;
        renderDashboard(); 
    }
}
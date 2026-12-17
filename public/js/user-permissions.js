/* user-permissions.js */

const ALL_PERMISSION_VALUES = [
    /* Main Dashboard */
    "main_view_dashboard", "main_view_dashboard_stats",
    "user_view_dashboard", "user_view_dashboard_stats",
    "bus_view_dashboard", "bus_view_dashboard_stats",

    /* Dashboard */
    "view_dashboard", "view_dashboard_stats",

    /* Users */
    "view_users", "create_users", "edit_users", "delete_users",
    "edit_status", "edit_password", "view_id",
    "view_user_status", "view_user_permissions", "reset_password",

    /* Roles & Permissions */
    "view_roles", "create_roles", "edit_roles", "delete_roles",
    "create_permission", "edit_permission", "delete_permission",

    /* Departments */
    "view_departments", "create_departments", "edit_departments", "delete_departments",

    /* Activity Logs */
    "view_logs", "filter_logs", "clear_logs",
    "export_logs", "delete_log",

    /* Profile */
    "view_profile", "edit_profile", "edit_status_profile", "edit_role_profile", "delete_profile",

    /* Trash */
    "view_trash", "restore_trash", "delete_trash", "empty_trash",

    /* Settings */
    "manage_settings",

    /* Bus Management — view */
    "view_bus", "view_buses", "view_drivers", "view_assignments",
    "view_routes", "view_schedules", "view_seatmap", "view_reservations",
    "view_passengers", "view_reports",

    /* Bus Management — manage */
    "manage_bus", "manage_routes", "manage_schedules",
    "manage_seats", "manage_bookings", "view_bus_reports",
    "manage_drivers", "manage_assignments", "manage_tickets", "manage_clear_data",

    /* Bus Management — bus actions */
    "create_bus", "edit_bus", "delete_bus",

    /* Bus Management — route actions */
    "create_route", "edit_route", "delete_route",

    /* Bus Management — schedule actions */
    "create_schedule", "edit_schedule", "delete_schedule",

    /* Bus Management — booking actions */
    "create_booking", "cancel_booking", "delete_booking", "print_ticket",
    "clear_date_data",

    /* Bus Management — crew */
    "assign_driver", "assign_conductor", "manage_crew",

    /* Bus Management — clerk shortcut */
    "ticket_clerk",

    /* Bus Management — reports */
    "view_booking_reports", "view_revenue_reports", "export_reports"
];

const PERMISSION_GROUPS = [
    { title: "Main Dashboard", perms: [
        "main_view_dashboard", "main_view_dashboard_stats",
        "user_view_dashboard", "user_view_dashboard_stats",
        "bus_view_dashboard", "bus_view_dashboard_stats"
    ]},

    { title: "Dashboard", perms: ["view_dashboard", "view_dashboard_stats"] },

    { title: "Users", perms: [
        "view_users", "create_users", "edit_users", "delete_users",
        "edit_status", "edit_password", "view_id",
        "view_user_status", "view_user_permissions", "reset_password"
    ]},

    { title: "Roles & Permissions", perms: [
        "view_roles", "create_roles", "edit_roles", "delete_roles",
        "create_permission", "edit_permission", "delete_permission"
    ]},

    { title: "Departments", perms: [
        "view_departments", "create_departments", "edit_departments", "delete_departments"
    ]},

    { title: "Activity Logs", perms: [
        "view_logs", "filter_logs", "clear_logs", "export_logs", "delete_log"
    ]},

    { title: "Profile", perms: [
        "view_profile", "edit_profile", "edit_status_profile", "edit_role_profile", "delete_profile"
    ]},

    { title: "Trash", perms: [
        "view_trash", "restore_trash", "delete_trash", "empty_trash"
    ]},

    { title: "Settings", perms: ["manage_settings"] },

    { title: "Bus Management — View", perms: [
        "view_bus", "view_buses", "view_drivers", "view_assignments",
        "view_routes", "view_schedules", "view_seatmap", "view_reservations",
        "view_passengers", "view_reports"
    ]},

    { title: "Bus Management — Manage", perms: [
        "manage_bus", "manage_routes", "manage_schedules", "manage_seats",
        "manage_bookings", "view_bus_reports", "manage_drivers",
        "manage_assignments", "manage_tickets", "manage_clear_data"
    ]},

    { title: "Bus — Bus Actions", perms: ["create_bus", "edit_bus", "delete_bus"] },

    { title: "Bus — Route Actions", perms: ["create_route", "edit_route", "delete_route"] },

    { title: "Bus — Schedule Actions", perms: [
        "create_schedule", "edit_schedule", "delete_schedule"
    ]},

    { title: "Bus — Booking Actions", perms: [
        "create_booking", "cancel_booking", "delete_booking",
        "print_ticket", "clear_date_data"
    ]},

    { title: "Bus — Crew", perms: [
        "assign_driver", "assign_conductor", "manage_crew"
    ]},

    { title: "Bus — Reports", perms: [
        "view_booking_reports", "view_revenue_reports", "export_reports"
    ]},

    { title: "Ticket Clerk (shortcut)", perms: ["ticket_clerk"] }
];

function hasPermission(perm) {
    if (!currentPermissions) return false;
    if (currentPermissions.includes("super_admin")) return true;
    return currentPermissions.includes(perm);
}

const PERMISSION_VIEWS = [
    { view: "main_dashboard", permissions: ["main_view_dashboard"] },
    { view: "dashboard", permissions: ["view_dashboard"] },
    { view: "bus_dashboard", permissions: ["view_bus"] },
    { view: "bus_list", permissions: ["view_buses", "manage_bus"] },
    { view: "bus_drivers", permissions: ["view_drivers", "manage_drivers"] },
    { view: "bus_assign", permissions: ["view_assignments", "manage_assignments"] },
    { view: "bus_routes", permissions: ["view_routes", "manage_routes"] },
    { view: "bus_schedules", permissions: ["view_schedules", "manage_schedules"] },
    { view: "bus_seatmap", permissions: ["view_seatmap", "manage_seats"] },
    { view: "bus_reservations", permissions: ["view_reservations", "manage_bookings", "manage_tickets", "ticket_clerk"] },
    { view: "bus_passengers", permissions: ["view_passengers"] },
    { view: "bus_reports", permissions: ["view_reports", "view_bus_reports", "view_booking_reports", "view_revenue_reports"] },
    { view: "users", permissions: ["view_user_management", "view_users", "create_users", "edit_users", "delete_users"] },
    { view: "departments", permissions: ["view_departments", "create_departments", "edit_departments", "delete_departments"] },
    { view: "logs", permissions: ["view_logs", "filter_logs"] },
    { view: "trash", permissions: ["view_trash"] },
    { view: "settings", permissions: ["manage_settings"] }
];

function hasAnyPermission(permissionNames) {
    return permissionNames.some(hasPermission);
}

function getFirstPermittedView(excludedViews = []) {
    return PERMISSION_VIEWS.find(({ view, permissions }) =>
        !excludedViews.includes(view) && hasAnyPermission(permissions)
    )?.view ?? null;
}

function computeCurrentPermissions() {
    return currentUser ? [...new Set(currentPermissions || [])] : [];
}

function isProtectedUser(user) {
    if (!user) return false;
    return user.is_protected === true || user.email === "admin@gmail.com" || user.name === "Admin";
}

function isSuperAdminUser(user) {
    return Boolean(user && isVerifiedUser(user) &&
        (user.role === "super_admin" || roleHasSuperAdmin(user.role)));
}

function isSuperAdminRole(user) {
    return Boolean(user && (user.role === "super_admin" || roleHasSuperAdmin(user.role)));
}

function isVerifiedUser(user) {
    if (!user) return false;
    return user.verified === true || user.verified === "true" || user.verified === 1 || user.verified === "1";
}
function roleHasSuperAdmin(roleName) {
    if (!roleName) return false;
    if (roleName === "super_admin") return true;
    const roleObj = roles.find(r => r.name === roleName);
    if (!roleObj) return false;
    return (roleObj.permissions || []).includes("super_admin") ||
        (roleObj.permission_bundles || []).some(name =>
            String(name).trim().toLowerCase() === "super_admin"
        );
}

function canAssignSuperAdminRole() {
    if (!currentUser) return false;
    return isProtectedUser(currentUser) || isSuperAdminUser(currentUser);
}

function canManagePermissions() {
    if (!currentUser) return false;
    return isProtectedUser(currentUser) || isSuperAdminUser(currentUser);
}

function canDoWithPermission(permName) {
    if (!currentUser) return false;
    if (isProtectedUser(currentUser) || isSuperAdminUser(currentUser)) return true;
    return isVerifiedUser(currentUser) && hasPermission(permName);
}

function applyPermissions() {
    document.querySelectorAll("[data-permission]").forEach(el => {
        const required = el.getAttribute("data-permission")
            .split(",")
            .map(permission => permission.trim())
            .filter(Boolean);
        el.style.display = hasAnyPermission(required) ? "" : "none";
    });

    const dashboardLink = [...document.querySelectorAll(".nav-item")]
        .find(a => a.dataset.permission === "main_view_dashboard");
    if (dashboardLink) {
        dashboardLink.style.display = hasAnyPermission(["main_view_dashboard"]) ? "" : "none";
    }

    const userGroup = document.getElementById("userMgmtGroup");
    if (userGroup) {
        const canSeeAny = [
            "view_users", "create_users", "edit_users", "delete_users", "view_departments",
            "create_departments", "edit_departments", "delete_departments",
            "view_logs", "view_trash", "manage_settings"
        ].some(hasPermission);
        userGroup.style.display = canSeeAny ? "" : "none";
    }

    const busGroup = document.getElementById("busMgmtGroup");
    if (busGroup) {
        const canSeeAny = [
            "view_bus", "view_buses", "view_drivers", "view_assignments",
            "view_routes", "view_schedules", "view_seatmap", "view_reservations",
            "view_passengers", "view_reports", "manage_bus", "manage_routes",
            "manage_schedules", "manage_seats", "manage_bookings",
            "view_bus_reports", "manage_drivers", "manage_assignments",
            "manage_tickets", "manage_clear_data", "ticket_clerk"
        ].some(hasPermission);
        busGroup.style.display = canSeeAny ? "" : "none";
    }

    const addPermBtn = document.querySelector('button[onclick="openPermissionModal()"]');
    if (addPermBtn) {
        const canAddPerm = isProtectedUser(currentUser) ||
            isSuperAdminUser(currentUser) ||
            (isVerifiedUser(currentUser) && (hasPermission("create_permission") || hasPermission("edit_permission")));
        addPermBtn.style.display = canAddPerm ? "" : "none";
    }

    const addRoleBtn = document.querySelector('button[onclick="openRoleModal()"]');
    if (addRoleBtn) {
        const canAddRole = isProtectedUser(currentUser) ||
            isSuperAdminRole(currentUser) ||
            (isVerifiedUser(currentUser) && (hasPermission("create_roles") || hasPermission("edit_roles")));
        addRoleBtn.style.display = canAddRole ? "" : "none";
    }

    const addUserBtn = document.querySelector('button[onclick="openAddModal()"]');
    if (addUserBtn) {
        const canAddUser = isProtectedUser(currentUser) ||
            isSuperAdminRole(currentUser) ||
            (isVerifiedUser(currentUser) && hasPermission("create_users"));
        addUserBtn.style.display = canAddUser ? "" : "none";
    }

    const delPermBtn = document.getElementById("deletePermissionButton");
    if (delPermBtn) {
        const canDelPerm = isProtectedUser(currentUser) ||
            isSuperAdminUser(currentUser) ||
            (isVerifiedUser(currentUser) && hasPermission("delete_permission"));
        delPermBtn.style.display = canDelPerm ? "" : "none";
    }

    const delRoleBtn = document.getElementById("deleteRoleButton");
    if (delRoleBtn) {
        const canDelRole = isProtectedUser(currentUser) ||
            isSuperAdminRole(currentUser) ||
            (isVerifiedUser(currentUser) && hasPermission("delete_roles"));
        delRoleBtn.style.display = canDelRole ? "" : "none";
    }
}

function renderPermissionCheckboxes() {
    const container = document.getElementById("permissionCheckboxContainer");
    if (!container) return;
    
    let html = "";
    // Use your original PERMISSION_GROUPS array to build the UI
    PERMISSION_GROUPS.forEach(g => {
        html += `<div class="perm-group-header">${g.title}</div>`;
        g.perms.forEach(p => {
            html += `<label class="perm-group-item">
                        <input type="checkbox" value="${p}"> 
                        ${p}
                     </label>`;
        });
    });
    container.innerHTML = html;
}
function loadRolePermissions() {
    /* placeholder */
}

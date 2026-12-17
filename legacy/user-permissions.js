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

function computeCurrentPermissions() {
    if (!currentUser) return [];
    if (isProtectedUser(currentUser) || currentUser.role === "super_admin") {
        return [...ALL_PERMISSION_VALUES, "super_admin"];
    }
    const roleObj = roles.find(r => r.name === currentUser.role);
    if (!roleObj) return [];
    let perms = [];
    (roleObj.permissions || []).forEach(pName => {
        const pDef = permissions.find(p => p.name === pName);
        if (pDef && Array.isArray(pDef.permissions)) {
            perms = perms.concat(pDef.permissions);
        } else {
            perms.push(pName);
        }
    });

    /* Expand ticket_clerk into its actual permissions */
    if (perms.includes("ticket_clerk")) {
        perms = perms.concat([
            "view_bus", "manage_seats", "manage_bookings", "print_ticket"
        ]);
    }

    return [...new Set(perms)];
}

function isProtectedUser(user) {
    if (!user) return false;
    return user.email === "admin@gmail.com" || user.name === "Admin";
}

function isSuperAdminUser(user) {
    if (!user) return false;
    if (!isVerifiedUser(user)) return false;
    const roleObj = roles.find(r => r.name === user.role);
    if (!roleObj) return false;
    const bundles = JSON.parse(localStorage.getItem("permissions")) || [];
    return (roleObj.permissions || []).some(bundleName => {
        const n = String(bundleName).trim().toLowerCase();
        if (n === "super_admin") return true;
        const b = bundles.find(x => x.name.trim().toLowerCase() === n);
        if (!b || !Array.isArray(b.permissions)) return false;
        return b.permissions.some(p => String(p).trim().toLowerCase() === "super_admin");
    });
}

function isSuperAdminRole(user) {
    if (!user) return false;
    if (user.role === "super_admin") return true;
    const roleObj = roles.find(r => r.name === user.role);
    if (!roleObj) return false;
    const bundles = JSON.parse(localStorage.getItem("permissions")) || [];
    return (roleObj.permissions || []).some(bundleName => {
        const n = String(bundleName).trim().toLowerCase();
        if (n === "super_admin") return true;
        const b = bundles.find(x => x.name.trim().toLowerCase() === n);
        if (!b || !Array.isArray(b.permissions)) return false;
        return b.permissions.some(p => String(p).trim().toLowerCase() === "super_admin");
    });
}

function isVerifiedUser(user) {
    if (!user) return false;
    return user.verified === true || user.verified === "true";
}

function roleHasSuperAdmin(roleName) {
    if (!roleName) return false;
    if (roleName === "super_admin") return true;
    const roleObj = roles.find(r => r.name === roleName);
    if (!roleObj) return false;
    return (roleObj.permissions || []).includes("super_admin");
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
        const needed = el.getAttribute("data-permission");
        if (!hasPermission(needed) && needed !== "view_user_management") {
            el.style.display = "none";
        } else {
            el.style.display = "";
        }
    });

    const dashboardLink = [...document.querySelectorAll(".nav-item")]
        .find(a => a.dataset.permission === "main_view_dashboard");
    if (dashboardLink) {
        dashboardLink.style.display = hasPermission("main_view_dashboard") ? "" : "none";
    }

    const userGroup = document.getElementById("userMgmtGroup");
    if (userGroup) {
        const canSeeAny = [
            "view_user_management", "view_users", "view_departments",
            "view_logs", "view_trash", "manage_settings"
        ].some(p => hasPermission(p));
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
        ].some(p => hasPermission(p));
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
    PERMISSION_GROUPS.forEach(g => {
        html += `<div class="perm-group-header">${g.title}</div>`;
        g.perms.forEach(p => {
            html += `<label class="perm-group-item"><input type="checkbox" value="${p}"> ${p}</label>`;
        });
    });
    container.innerHTML = html;
}

function loadRolePermissions() {
    /* placeholder */
}
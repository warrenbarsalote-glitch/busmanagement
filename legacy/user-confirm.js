/* user-confirm.js */

function openConfirm(title, message, type, index = null) {
    pendingDeleteType = type;
    pendingDeleteIndex = index;
    document.getElementById("confirmTitle").textContent = title;
    document.getElementById("confirmMessage").textContent = message;
    document.getElementById("confirmModal").classList.add("show");
}

function closeConfirm() {
    document.getElementById("confirmModal").classList.remove("show");
    pendingDeleteType = null;
    pendingDeleteIndex = null;
}

function confirmDelete() {
    if (pendingDeleteType === "self") {
        if (!currentUser) { closeConfirm(); return; }
        if (isProtectedUser(currentUser) || isSuperAdminUser(currentUser)) {
            alert("This account cannot be deleted.");
            closeConfirm();
            return;
        }
        const idToDelete = currentUser.id;
        const nameToLog = currentUser.name;
        logActivity({ action: "Deleted", module: "User Management", details: "Deleted own account", target: nameToLog });
        delete userColors[idToDelete];
        users = users.filter(u => u.id !== idToDelete);
        localStorage.setItem("users", JSON.stringify(users));
        sessionStorage.clear();
        closeConfirm();
        alert("Your account has been deleted.");
        window.location.replace("login.html");
        return;
    }

    if (pendingDeleteType === "clearFiltered") {
        const idsToDelete = pendingDeleteIndex || [];
        const before = activityLog.length;
        
        activityLog = activityLog.filter(l => !idsToDelete.includes(l.id));
        
        const removed = before - activityLog.length;
        localStorage.setItem("activityLog", JSON.stringify(activityLog));
        closeConfirm();
        if (typeof renderLogs === "function") renderLogs();
        showNotification(`Cleared ${removed} log${removed === 1 ? "" : "s"}`);
        return;
    }

    if (pendingDeleteType === "log") {
        if (logToDelete !== null) {
            activityLog = activityLog.filter(l => String(l.id) !== String(logToDelete));
            localStorage.setItem("activityLog", JSON.stringify(activityLog));
            logToDelete = null;
            if (typeof renderLogs === "function") renderLogs();
            showNotification("Log entry cleared");
        }
        closeConfirm();
        return;
    }

    if (pendingDeleteType === "trashRestore") {
        if (typeof restoreTrashItem === "function") restoreTrashItem(pendingDeleteIndex);
        closeConfirm();
        return;
    }

    if (pendingDeleteType === "trashItem") {
        if (typeof permanentlyDeleteTrashItem === "function") {
            permanentlyDeleteTrashItem(pendingDeleteIndex);
        } else {
            const item = trash.find(t => String(t.id) === String(pendingDeleteIndex));
            if (item) {
                logActivity({ action: "Deleted", module: "Trash", details: `Permanently deleted ${item.type.toLowerCase()}`, target: item.data.name || "" });
                trash = trash.filter(t => String(t.id) !== String(pendingDeleteIndex));
                saveTrash();
            }
            if (typeof renderTrash === "function") renderTrash();
            showNotification("Item permanently deleted");
        }
        closeConfirm();
        return;
    }

    if (pendingDeleteType === "emptyTrash") {
        const count = trash.length;
        logActivity({ action: "Deleted", module: "Trash", details: `Emptied trash (${count} items)`, target: "" });
        trash = [];
        saveTrash();
        closeConfirm();
        if (typeof renderTrash === "function") renderTrash();
        showNotification(`Trash emptied (${count} items removed)`);
        return;
    }

    if (pendingDeleteType === "user") {
        const user = users.find(item => item.id === userToDelete);
        if (user) {
            const adminCount = users.filter(u => u.role === "super_admin" || isProtectedUser(u)).length;
            const isAdmin = user.role === "super_admin" || isProtectedUser(user);

            if (isAdmin && adminCount <= 1) {
                alert("You cannot delete the last administrator account.");
                userToDelete = null;
                saveData();
                closeConfirm();
                displayUsers();
                return;
            }

            const isSelf = currentUser && currentUser.id === userToDelete;

            moveToTrash("User", user);
logActivity({ action: "Deleted", module: "User Management", details: "Moved user to trash", target: user.name });
delete userColors[user.id];

// --- NEW FIX: Remove user from Bus Crew (Drivers/Conductors) ---
if (typeof busDrivers !== "undefined") {
    busDrivers = busDrivers.filter(d => d.userId !== user.id);
    if (typeof saveBusData === "function") saveBusData();
    if (typeof renderDrivers === "function") renderDrivers();
    if (typeof renderSeatMap === "function") renderSeatMap();
}
// ---------------------------------------------------------------

users = users.filter(item => item.id !== userToDelete);
localStorage.setItem("users", JSON.stringify(users));
            userToDelete = null;

            if (isSelf) {
                sessionStorage.clear();
                closeConfirm();
                alert("Your account has been removed. Returning to login.");
                window.location.replace("login.html");
                return;
            }

            showNotification("User moved to trash");
        }
    }

    if (pendingDeleteType === "permission") {
        const perm = permissions[pendingDeleteIndex];
        if (perm) {
            moveToTrash("Permission", perm);
            permissions.splice(pendingDeleteIndex, 1);
            roles.forEach(role => { role.permissions = role.permissions.filter(item => item !== perm.name); });
            logActivity({ action: "Deleted", module: "Permissions", details: "Moved permission to trash", target: perm.name });
        }
        showNotification("Permission moved to trash");
    }

    if (pendingDeleteType === "role") {
        const role = roles[pendingDeleteIndex];
        if (!role) { closeConfirm(); return; }
        if (role.name.toLowerCase() === "super_admin") {
            alert("The super_admin role is locked and cannot be deleted.");
            closeConfirm();
            return;
        }
        moveToTrash("Role", role);
        roles.splice(pendingDeleteIndex, 1);
        logActivity({ action: "Deleted", module: "Roles", details: "Moved role to trash", target: role.name });
        showNotification("Role moved to trash");
    }

    if (pendingDeleteType === "department") {
        const dept = departments.find(d => d.id === pendingDeleteIndex);
        if (dept) {
            moveToTrash("Department", dept);
            const deptName = dept.name;
            users.forEach(u => { if (u.department === deptName) u.department = ""; });
            departments = departments.filter(d => d.id !== pendingDeleteIndex);
            delete deptColors[pendingDeleteIndex];
            logActivity({ action: "Deleted", module: "Departments", details: "Moved department to trash", target: deptName });
            showNotification("Department moved to trash");
        }
    }

    saveData();
    closeConfirm();
    if (typeof closePermissionModal === "function") closePermissionModal();
    if (typeof closeRoleModal === "function") closeRoleModal();
    refreshRoleDropdowns();
    refreshDepartmentDropdown();
    loadRolePermissions();
    displayUsers();
    renderDepartments();
}
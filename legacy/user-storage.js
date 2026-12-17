/* user-storage.js */

let users = JSON.parse(localStorage.getItem("users")) || [];
let roles = JSON.parse(localStorage.getItem("roles")) || [];
let permissions = JSON.parse(localStorage.getItem("permissions")) || [];
let departments = JSON.parse(localStorage.getItem("departments")) || [];
let activityLog = JSON.parse(localStorage.getItem("activityLog")) || [];
let trash = JSON.parse(localStorage.getItem("trash")) || [];

function saveData() {
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("roles", JSON.stringify(roles));
    localStorage.setItem("permissions", JSON.stringify(permissions));
    localStorage.setItem("departments", JSON.stringify(departments));
    localStorage.setItem("activityLog", JSON.stringify(activityLog));
    localStorage.setItem("trash", JSON.stringify(trash));
}
function saveTrash() {
    localStorage.setItem("trash", JSON.stringify(trash));
}

function logActivity({ action, module, details, target }) {
    const entry = {
        id: Date.now() + Math.random(),
        userId: currentUser ? currentUser.id : null,
        userName: currentUser ? currentUser.name : "System",
        action: action || "",
        module: module || "",
        details: details || "",
        target: target || "",
        timestamp: new Date().toISOString()
    };
    activityLog.unshift(entry);
    if (activityLog.length > MAX_ACTIVITY) {
        activityLog = activityLog.slice(0, MAX_ACTIVITY);
    }
    localStorage.setItem("activityLog", JSON.stringify(activityLog));
}

function moveToTrash(type, data) {
    if (!currentUser) {
        // fallback: allow trash even without a logged-in user (shouldn't happen in normal flow)
        trash.unshift({
            id: Date.now() + Math.random(),
            type: type,
            data: JSON.parse(JSON.stringify(data)),
            deletedBy: { id: null, name: "System", email: "" },
            deletedAt: new Date().toISOString()
        });
    } else {
        trash.unshift({
            id: Date.now() + Math.random(),
            type: type,
            data: JSON.parse(JSON.stringify(data)),
            deletedBy: {
                id: currentUser.id,
                name: currentUser.name,
                email: currentUser.email
            },
            deletedAt: new Date().toISOString()
        });
    }
    saveTrash();
}
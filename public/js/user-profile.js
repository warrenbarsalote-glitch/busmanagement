/* user-profile.js */

function openMyProfile() {
    if (!currentUser) return;
    renderProfile();
    document.getElementById("profileModal").classList.add("show");
}

function closeMyProfile() {
    document.getElementById("profileModal").classList.remove("show");
}

function renderProfile() {
    if (!currentUser) return;
    const user = currentUser;
    const color = getUserColor(user.id);
    const initials = getInitials(user.name);

    const avatar = document.getElementById("profileAvatar");
    if (avatar) {
        avatar.textContent = initials;
        avatar.style.background = color;
        avatar.style.color = getContrastColor(color);
    }

    document.getElementById("profileHeaderName").textContent = user.name;
    document.getElementById("profileHeaderEmail").textContent = user.email;
    const statusBadge = document.getElementById("profileHeaderStatus");
    if (statusBadge) {
        statusBadge.textContent = user.status;
        statusBadge.className = "status-badge " + (user.status === "Active" ? "status-active" : "status-inactive");
    }

    document.getElementById("profileFullName").textContent = user.name || "—";
    document.getElementById("profileEmail").textContent = user.email || "—";
    document.getElementById("profileRole").textContent = user.role || "—";
    document.getElementById("profileDepartment").textContent = user.department || "Unassigned";
    document.getElementById("profileStatus").textContent = user.status || "—";

    // 1. Try to find their specific activity first
let lastActivity = activityLog
    .filter(l => l.userId === user.id || (l.userName && l.userName === user.name))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];

// 2. If they have no logs yet, fallback to the VERY latest log in the system (usually their login)
if (!lastActivity) {
    lastActivity = [...activityLog].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
}

// 3. Display the time AND the action
const lastActivityEl = document.getElementById("profileLastActivity");
if (lastActivity) {
    lastActivityEl.textContent = `${timeAgo(lastActivity.timestamp)} (${lastActivity.action})`;
} else {
    lastActivityEl.textContent = "—";
}

    const permList = document.getElementById("profilePermissionsList");
    if (permList) {
        const perms = currentPermissions || [];
        if (perms.length === 0) {
            permList.innerHTML = `<span style="color:#666;font-size:9px;">No permissions</span>`;
        } else {
            permList.innerHTML = perms.map(p => `<span class="perm-chip">${p}</span>`).join("");
        }
    }

    const deleteBtn = document.getElementById("profileDeleteBtn");
    if (deleteBtn) {
        const locked = isProtectedUser(user) || isSuperAdminUser(user);
        deleteBtn.style.display = locked ? "none" : "";
        deleteBtn.disabled = locked;
    }
}

function editMyProfile() {
    if (!currentUser) return;
    if (!hasPermission("edit_profile")) {
        alert("You don't have permission to edit your profile.");
        return;
    }
    closeMyProfile();
    editUser(currentUser.id);
}

function openDeleteMyAccount() {
    if (!currentUser) return;
    if (isProtectedUser(currentUser) || isSuperAdminUser(currentUser)) {
        alert("This account cannot be deleted.");
        return;
    }
    if (!hasPermission("delete_profile")) {
        alert("You don't have permission to delete your account.");
        return;
    }
    pendingDeleteType = "self";
    pendingDeleteIndex = null;
    document.getElementById("confirmTitle").textContent = "Delete Your Account?";
    document.getElementById("confirmMessage").textContent =
        "Are you sure you want to permanently delete your own account? This action cannot be undone and you will be logged out immediately.";
    document.getElementById("confirmModal").classList.add("show");
}

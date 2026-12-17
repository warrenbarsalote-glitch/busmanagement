/* user-list.js */

function getDisplayUserId(internalId) {
    if (!internalId) return "—";
    const sorted = [...users].sort((a, b) => a.id - b.id);
    const target = sorted.find(u => u.id === internalId);
    if (!target) return "—";
    if (isProtectedUser(target)) return "1001";
    const rest = sorted.filter(u => !isProtectedUser(u));
    const pos = rest.findIndex(u => u.id === internalId);
    if (pos === -1) return "—";
    return String(1002 + pos);
}

function refreshRoleDropdowns() {
    const roleFilter = document.getElementById("roleFilter");
    const currentFilter = roleFilter.value;
    roleFilter.innerHTML = `<option value="All Roles">All Roles</option>`;
    roles.forEach(role => {
        const opt = document.createElement("option");
        opt.value = role.name;
        opt.textContent = role.name;
        roleFilter.appendChild(opt);
    });
    if ([...roleFilter.options].some(o => o.value === currentFilter)) {
        roleFilter.value = currentFilter;
    } else {
        roleFilter.value = "All Roles";
    }

    const userRoleSelect = document.getElementById("role");
    const currentUserRole = userRoleSelect.value;
    userRoleSelect.innerHTML = `<option value="">Select roles</option>`;
    const canAssignSuper = isProtectedUser(currentUser) || isSuperAdminUser(currentUser);
    roles.forEach(role => {
        const opt = document.createElement("option");
        opt.value = role.name;
        if (role.name.toLowerCase() === "super_admin" && !canAssignSuper) {
            opt.textContent = "super_admin 🔒";
            opt.disabled = true;
        } else {
            opt.textContent = role.name;
        }
        userRoleSelect.appendChild(opt);
    });
    const stillValid = [...userRoleSelect.options].some(o =>
        o.value === currentUserRole && !o.disabled
    );
    if (stillValid) {
        userRoleSelect.value = currentUserRole;
    } else {
        userRoleSelect.value = "";
    }
}

function refreshDepartmentDropdown() {
    const select = document.getElementById("department");
    if (!select) return;
    const current = select.value;
    select.innerHTML = `<option value="">— Unassigned —</option>`;
    departments.forEach(dept => {
        const opt = document.createElement("option");
        opt.value = dept.name;
        opt.textContent = dept.name;
        select.appendChild(opt);
    });
    if ([...select.options].some(o => o.value === current)) {
        select.value = current;
    }
}

function getUserRank(user) {
    const myId = currentUser ? currentUser.id : null;
    if (myId !== null && user.id === myId) return 1;
    if (isProtectedUser(user)) return 2;
    if (isVerifiedUser(user)) return 3;
    if (roleHasSuperAdmin(user.role)) return 4;
    return 5;
}

function getFilteredUsers() {
    const search = document.getElementById("searchInput").value.toLowerCase().trim();
    const role = document.getElementById("roleFilter").value;
    const filtered = users.filter(user => {
        const matchesSearch =
            user.name.toLowerCase().includes(search) ||
            user.email.toLowerCase().includes(search);
        const matchesRole = role === "All Roles" || user.role === role;
        return matchesSearch && matchesRole;
    });
    filtered.sort((a, b) => {
        const rankA = getUserRank(a);
        const rankB = getUserRank(b);
        if (rankA !== rankB) return rankA - rankB;
        if (a.role !== b.role) return a.role.localeCompare(b.role);
        return a.name.localeCompare(b.name);
    });
    return filtered;
}

function updateStatistics() {
    document.getElementById("totalUsers").textContent = users.length;
    document.getElementById("totalActive").textContent = users.filter(u => u.status === "Active").length;
    document.getElementById("totalInactive").textContent = users.filter(u => u.status === "Inactive").length;
}

function nextPage() {
    const totalPages = Math.ceil(getFilteredUsers().length / USERS_PER_PAGE);
    if (currentPage < totalPages) { currentPage++; displayUsers(); }
}

function previousPage() {
    if (currentPage > 1) { currentPage--; displayUsers(); }
}

function displayUsers() {
    const table = document.getElementById("userTableBody");
    table.innerHTML = "";
    const filtered = getFilteredUsers();
    const totalPages = Math.max(1, Math.ceil(filtered.length / USERS_PER_PAGE));
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * USERS_PER_PAGE;
    const pageUsers = filtered.slice(start, start + USERS_PER_PAGE);

    if (pageUsers.length === 0) {
        table.innerHTML = `<tr><td colspan="7"><div class="no-users"><strong>No User Found</strong><span>No users match your search or filter.</span></div></td></tr>`;
    } else {
        pageUsers.forEach(user => {
            const color = getUserColor(user.id);
            const initials = getInitials(user.name);
            const isProtected = isProtectedUser(user);
            const isVerified = isVerifiedUser(user);
            const viewerIsProtected = isProtectedUser(currentUser);
            const viewerIsSelf = currentUser && currentUser.id === user.id;

            let deptBadge = user.department && user.department.trim() !== ""
                ? `<span class="dept-badge">${user.department}</span>`
                : `<span class="dept-badge unassigned">Unassigned</span>`;

            let permChips = "";
            // Hardcode the badges for Admin/Super Admin
            if (isProtected || roleHasSuperAdmin(user.role)) {
                permChips = `<span class="hl hl-super">super_admin</span>`;
                if (isVerified) permChips += ` <span class="hl hl-verified">verified</span>`;
            } else {
                const roleObj = roles.find(r => r.name === user.role);
                const bundles = roleObj?.assigned_permission_bundles?.length
                    ? roleObj.assigned_permission_bundles
                    : roleObj?.permission_bundles?.length
                    ? roleObj.permission_bundles
                    : roleObj?.permissions || [];

                permChips = bundles
                    .map(bundle => `<span class="role-badge">${typeof bundle === "string" ? bundle : bundle.label || bundle.name}</span>`)
                    .join(" ");

                if (isVerified) permChips += ` <span class="hl hl-verified">verified</span>`;
            }

            let actionCell = "";
            if (viewerIsSelf) {
                actionCell = `<div class="actions"><button class="view-btn" onclick="openMyProfile()">My Profile</button></div>`;
            } else if (isProtected) {
                actionCell = `<span class="protected-label">Protected 🔒</span>`;
            } else if (isVerified && !viewerIsProtected) {
                actionCell = `<div class="actions">${hasPermission("view_users") ? `<button class="view-btn" onclick="viewUser(${user.id})">View</button>` : ""}</div>`;
            } else {
                const targetIsSuper = roleHasSuperAdmin(user.role);
                const canEditTarget = hasPermission("edit_users") && (!targetIsSuper || isProtectedUser(currentUser) || isSuperAdminUser(currentUser));
                const canDeleteTarget = hasPermission("delete_users") && (!targetIsSuper || isProtectedUser(currentUser) || isSuperAdminUser(currentUser));
                actionCell = `<div class="actions">
                    ${hasPermission("view_users") ? `<button class="view-btn" onclick="viewUser(${user.id})">View</button>` : ""}
                    ${canEditTarget ? `<button class="edit-btn" onclick="editUser(${user.id})">Edit</button>` : ""}
                    ${canDeleteTarget ? `<button class="delete-btn" onclick="deleteUser(${user.id})">Delete</button>` : ""}
                </div>`;
            }

            const row = document.createElement("tr");
            if (viewerIsSelf) row.classList.add("current-user-row");
            if (isProtected) row.classList.add("protected-row");

            row.innerHTML = `
                <td><div style="display:flex;align-items:center;gap:8px;"><div style="width:26px;height:26px;border-radius:50%;background:${color};color:${getContrastColor(color)};display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:bold;flex-shrink:0;">${initials}</div><span>${user.name}</span></div></td>
                <td>${user.email}</td>
                <td>${deptBadge}</td>
                <td><span class="role-badge">${user.role}</span></td>
                <td><span class="permission-preview">${permChips}</span></td>
                <td><span class="status-badge ${user.status === "Active" ? "status-active" : "status-inactive"}">${user.status}</span></td>
                <td>${actionCell}</td>
            `;
            table.appendChild(row);
        });
    }

    document.getElementById("previousButton").disabled = currentPage === 1;
    document.getElementById("nextButton").disabled = currentPage >= totalPages;
    updateStatistics();
}

function openAddModal() {
    if (!hasPermission("create_users")) return;
    document.getElementById("modalTitle").textContent = "Add New User";
    document.getElementById("userForm").reset();
    document.getElementById("userId").value = "";
    document.getElementById("editProfileAvatar").style.display = "none";
    refreshRoleDropdowns();
    const roleSelect = document.getElementById("role");
    roleSelect.disabled = false;
    roleSelect.value = "";
    refreshDepartmentDropdown();
    document.getElementById("department").value = "";
    document.getElementById("emailSuggestion").classList.remove("show");
    const statusSelect = document.getElementById("status");
    statusSelect.value = "Active";
    statusSelect.disabled = !hasPermission("edit_status");
    document.getElementById("password").disabled = false;
    document.getElementById("confirmPassword").disabled = false;
    const verifiedGroup = document.getElementById("verifiedGroup");
    if (verifiedGroup) {
        if (isProtectedUser(currentUser)) {
            verifiedGroup.style.display = "";
            const verifiedSelect = document.getElementById("verified");
            verifiedSelect.value = "false";
            verifiedSelect.disabled = false;
        } else {
            verifiedGroup.style.display = "none";
        }
    }
    document.getElementById("userModal").classList.add("show");
}

function closeModal() {
    document.getElementById("userModal").classList.remove("show");
}

function editUser(id) {
    const user = users.find(item => item.id === id);
    if (!user) return;

    const isSelf = currentUser && currentUser.id === user.id;

    if (isSelf) {
        if (!hasPermission("edit_profile")) {
            alert("You don't have permission to edit your own profile.");
            return;
        }
    } else {
        if (!hasPermission("edit_users")) return;
    }

    if (isProtectedUser(user) && !isProtectedUser(currentUser)) { alert("This user is protected and cannot be edited."); return; }
    if (isVerifiedUser(user) && !isProtectedUser(currentUser) && !isSuperAdminUser(currentUser)) {
        alert("This user is verified and can only be edited by the protected user or a verified super_admin."); return;
    }
    document.getElementById("modalTitle").textContent = "Edit User";
    document.getElementById("userId").value = user.id;
    document.getElementById("name").value = user.name;
    document.getElementById("email").value = user.email;

    refreshRoleDropdowns();
    const roleSelect = document.getElementById("role");
    if (isProtectedUser(user)) {
        roleSelect.value = "super_admin";
        roleSelect.disabled = true;
    } else if (isSelf) {
        roleSelect.value = user.role;
        roleSelect.disabled = !hasPermission("edit_role_profile");
    } else {
        roleSelect.value = user.role;
        roleSelect.disabled = false;
    }

    refreshDepartmentDropdown();
    document.getElementById("department").value = user.department || "";

    const avatar = document.getElementById("editProfileAvatar");
    const color = getUserColor(user.id);
    avatar.textContent = getInitials(user.name);
    avatar.style.background = color;
    avatar.style.color = getContrastColor(color);
    avatar.style.display = "flex";

    const statusSelect = document.getElementById("status");
    if (isProtectedUser(user)) {
        statusSelect.value = "Active";
        statusSelect.disabled = true;
    } else if (isSelf) {
        statusSelect.value = user.status;
        statusSelect.disabled = !hasPermission("edit_status_profile");
    } else {
        statusSelect.value = user.status;
        statusSelect.disabled = !hasPermission("edit_status");
    }

    const canEditPassword = hasPermission("edit_password");
    document.getElementById("password").disabled = !canEditPassword;
    document.getElementById("confirmPassword").disabled = !canEditPassword;
    document.getElementById("password").value = "";
    document.getElementById("confirmPassword").value = "";

    const verifiedGroup = document.getElementById("verifiedGroup");
    if (verifiedGroup) {
        if (isProtectedUser(currentUser)) {
            verifiedGroup.style.display = "";
            const verifiedSelect = document.getElementById("verified");
            if (isProtectedUser(user)) {
                verifiedSelect.value = "true";
                verifiedSelect.disabled = true;
            } else if (isSelf) {
                verifiedSelect.value = isVerifiedUser(user) ? "true" : "false";
                verifiedSelect.disabled = true;
            } else {
                verifiedSelect.value = isVerifiedUser(user) ? "true" : "false";
                verifiedSelect.disabled = false;
            }
        } else {
            verifiedGroup.style.display = "none";
        }
    }
    document.getElementById("userModal").classList.add("show");
}

function deleteUser(id) {
    if (!hasPermission("delete_users")) return;
    const user = users.find(item => item.id === id);
    if (!user) return;
    if (isProtectedUser(user)) { alert("This user is protected and cannot be deleted."); return; }
    if (isVerifiedUser(user) && !isProtectedUser(currentUser)) { alert("This user is verified and can only be deleted by the protected user."); return; }
    userToDelete = id;
    pendingDeleteType = "user";
    pendingDeleteIndex = null;
    document.getElementById("confirmTitle").textContent = "Delete User?";
    document.getElementById("confirmMessage").textContent = `Are you sure you want to delete ${user.name}? This action cannot be undone.`;
    document.getElementById("confirmModal").classList.add("show");
}

function viewUser(id) {
    if (!hasPermission("view_users")) return;
    const user = users.find(item => item.id === id);
    if (!user) return;
    if (isProtectedUser(user) && !isProtectedUser(currentUser)) { alert("This user is protected."); return; }
    const color = getUserColor(user.id);
    document.getElementById("viewAvatar").textContent = getInitials(user.name);
    document.getElementById("viewAvatar").style.background = color;
    document.getElementById("viewAvatar").style.color = getContrastColor(color);
    document.getElementById("viewUserName").textContent = user.name;
    document.getElementById("viewName").value = user.name;
    document.getElementById("viewEmail").value = user.email;
    document.getElementById("viewRole").value = user.role;
    document.getElementById("viewDepartment").value = user.department || "Unassigned";
    document.getElementById("viewStatus").value = user.status;

    const idGroup = document.getElementById("viewIdGroup");
    const idInput = document.getElementById("viewUserId");
    if (idGroup && idInput) {
        if (hasPermission("view_id")) {
            idGroup.style.display = "";
            idInput.value = getDisplayUserId(user.id);
        } else {
            idGroup.style.display = "none";
        }
    }
    document.getElementById("viewModal").classList.add("show");
}

function closeViewModal() { document.getElementById("viewModal").classList.remove("show"); }

function buildEmailSuggestion(name) {
    const clean = name.trim().toLowerCase().replace(/\s+/g, "");
    if (!clean) return "";
    return clean + "@gmail.com";
}

function updateEmailSuggestion() {
    const name = document.getElementById("name").value;
    const emailInput = document.getElementById("email");
    const suggestion = document.getElementById("emailSuggestion");
    const suggested = buildEmailSuggestion(name);
    if (!suggested || emailInput.value.trim() !== "") {
        suggestion.classList.remove("show"); suggestion.textContent = ""; return;
    }
    suggestion.textContent = "💡 Suggested: " + suggested;
    suggestion.classList.add("show");
}

function applyEmailSuggestion() {
    const name = document.getElementById("name").value;
    const suggested = buildEmailSuggestion(name);
    if (!suggested) return;
    document.getElementById("email").value = suggested;
    document.getElementById("emailSuggestion").classList.remove("show");
}

// ==========================================
// SAVE USER TO LARAVEL BACKEND
// ==========================================
document.getElementById("userForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    
    const id = document.getElementById("userId").value;
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const role = document.getElementById("role").value;
    const department = document.getElementById("department").value;
    const status = document.getElementById("status").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const verifiedEl = document.getElementById("verified");
    const verified = verifiedEl ? verifiedEl.value === "true" : false;

    if (!role) { alert("Please select a role."); return; }

    if (role.toLowerCase() === "super_admin" &&
        !isProtectedUser(currentUser) && !isSuperAdminUser(currentUser)) {
        alert("Only the protected user or a verified super_admin can assign the super_admin role.");
        return;
    }

    if (id && (password || confirmPassword) && !hasPermission("edit_password")) {
        alert("You don't have permission to change passwords.");
        return;
    }

    if (!id && !password) { alert("Please enter a password."); return; }
    if (password && password.length < 6) { alert("Password must be at least 6 characters."); return; }
    if (password !== confirmPassword) { alert("Passwords do not match."); return; }

    const payload = {
        name, email, role, department, status, 
        password: password || null
    };
    if (isProtectedUser(currentUser)) payload.verified = verified;

    const url = id ? `/api/users/${id}` : '/api/users';
    const method = id ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            if (data.errors) {
                alert(Object.values(data.errors).flat().join("\n"));
            } else {
                alert(data.message || "Failed to save user.");
            }
            return;
        }

        showNotification(id ? "User updated successfully" : "User added successfully");
        closeModal();

        if (id && String(currentUser?.id) === String(id)) {
            await init();
            return;
        }
        
        // Refresh the table from the database
        await fetchUsers();
        currentPage = 1;
        displayUsers();
        if (typeof renderDepartments === "function") renderDepartments();
        
    } catch (error) {
        console.error("Error saving user:", error);
        alert("A network error occurred while saving.");
    }
});

document.getElementById("searchInput").addEventListener("input", () => { currentPage = 1; displayUsers(); });
document.getElementById("roleFilter").addEventListener("change", () => { currentPage = 1; displayUsers(); });

document.getElementById("name").addEventListener("input", updateEmailSuggestion);
document.getElementById("email").addEventListener("input", updateEmailSuggestion);
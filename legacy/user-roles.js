/* user-roles.js */

function openPermissionModal() {
    const allowed = isProtectedUser(currentUser) ||
        isSuperAdminUser(currentUser) ||
        (isVerifiedUser(currentUser) && (hasPermission("create_permission") || hasPermission("edit_permission")));
    if (!allowed) {
        alert("You don't have permission to manage permissions.");
        return;
    }

    editPermissionIndex = null;
    document.getElementById("permissionModalTitle").textContent = "Add Permission";
    document.getElementById("permissionName").value = "";
    document.getElementById("permissionSaveButton").textContent = "Add Permission";
    document.getElementById("deletePermissionButton").disabled = true;

    const sel = document.getElementById("existingPermission");
    sel.innerHTML = `<option value="">New Permission</option>` +
        permissions
            .map((p, i) => ({ p, i }))
            .filter(x => (x.p.name || "").toLowerCase() !== "super_admin")
            .map(x => `<option value="${x.i}">${x.p.name}</option>`)
            .join("");

    document.querySelectorAll("#permissionCheckboxContainer input").forEach(cb => cb.checked = false);
    document.getElementById("permissionModal").classList.add("show");
}

function closePermissionModal() {
    document.getElementById("permissionModal").classList.remove("show");
}

function loadPermissionForEdit() {
    const idx = document.getElementById("existingPermission").value;
    if (idx === "") {
        editPermissionIndex = null;
        document.getElementById("permissionModalTitle").textContent = "Add Permission";
        document.getElementById("permissionName").value = "";
        document.getElementById("permissionSaveButton").textContent = "Add Permission";
        document.getElementById("deletePermissionButton").disabled = true;
        document.querySelectorAll("#permissionCheckboxContainer input").forEach(cb => cb.checked = false);
        return;
    }
    editPermissionIndex = Number(idx);
    const perm = permissions[editPermissionIndex];
    if (!perm) return;
    if ((perm.name || "").toLowerCase() === "super_admin") {
        alert("The super_admin permission cannot be edited.");
        editPermissionIndex = null;
        document.getElementById("existingPermission").value = "";
        return;
    }
    document.getElementById("permissionModalTitle").textContent = "Edit Permission";
    document.getElementById("permissionName").value = perm.name;
    document.getElementById("permissionSaveButton").textContent = "Update Permission";
    document.getElementById("deletePermissionButton").disabled = false;
    document.querySelectorAll("#permissionCheckboxContainer input").forEach(cb => {
        cb.checked = (perm.permissions || []).includes(cb.value);
    });
}

function savePermission() {
    const isEditing = editPermissionIndex !== null;
    const requiredPerm = isEditing ? "edit_permission" : "create_permission";
    const allowed = isProtectedUser(currentUser) ||
        isSuperAdminUser(currentUser) ||
        (isVerifiedUser(currentUser) && hasPermission(requiredPerm));
    if (!allowed) { alert("You don't have permission."); return; }

    const name = document.getElementById("permissionName").value.trim();
    if (!name) { alert("Please enter a permission name."); return; }

    if (name.toLowerCase() === "super_admin") {
        alert("You cannot create a permission named 'super_admin'.");
        return;
    }

    const selected = [...document.querySelectorAll("#permissionCheckboxContainer input:checked")].map(cb => cb.value);
    if (selected.length === 0) {
        alert("Please select at least one permission.");
        return;
    }

    const duplicateName = permissions.some((p, idx) =>
        (p.name || "").toLowerCase() === name.toLowerCase() && idx !== editPermissionIndex
    );
    if (duplicateName) {
        alert("A permission with that name already exists.");
        return;
    }

    const sortedSelected = [...selected].sort().join(",");
    const duplicateSet = permissions.some((p, idx) => {
        if (idx === editPermissionIndex) return false;
        if ((p.name || "").toLowerCase() === "super_admin") return false;
        const sortedExisting = [...(p.permissions || [])].sort().join(",");
        return sortedExisting === sortedSelected;
    });
    if (duplicateSet) {
        alert("A permission with the same set of permissions already exists.");
        return;
    }

    if (editPermissionIndex !== null) {
        permissions[editPermissionIndex].name = name;
        permissions[editPermissionIndex].permissions = selected;
        logActivity({ action: "Updated", module: "Permissions", details: "Updated permission", target: name });
        showNotification("Permission updated");
    } else {
        permissions.push({ name, permissions: selected });
        logActivity({ action: "Created", module: "Permissions", details: "Created permission", target: name });
        showNotification("Permission created");
    }
    localStorage.setItem("permissions", JSON.stringify(permissions));
    closePermissionModal();
}

function deletePermission() {
    const allowed = isProtectedUser(currentUser) ||
        isSuperAdminUser(currentUser) ||
        (isVerifiedUser(currentUser) && hasPermission("delete_permission"));
    if (!allowed) { alert("You don't have permission."); return; }

    if (editPermissionIndex === null) return;
    const perm = permissions[editPermissionIndex];
    if (!perm) return;
    if ((perm.name || "").toLowerCase() === "super_admin") {
        alert("The super_admin permission is locked and cannot be deleted.");
        return;
    }
    pendingDeleteType = "permission";
    pendingDeleteIndex = editPermissionIndex;
    document.getElementById("confirmTitle").textContent = "Delete Permission?";
    document.getElementById("confirmMessage").textContent = `Are you sure you want to delete the permission "${perm.name}"?`;
    document.getElementById("confirmModal").classList.add("show");
}

function openRoleModal() {
    /* Protected OR super_admin role (verified or not) OR verified user with permission */
    const allowed = isProtectedUser(currentUser) ||
        isSuperAdminRole(currentUser) ||
        (isVerifiedUser(currentUser) && (hasPermission("create_roles") || hasPermission("edit_roles")));
    if (!allowed) {
        alert("You don't have permission to manage roles.");
        return;
    }

    editRoleIndex = null;
    document.getElementById("roleModalTitle").textContent = "Add Role";
    document.getElementById("roleName").value = "";
    document.getElementById("roleSaveButton").textContent = "Create Role";
    document.getElementById("deleteRoleButton").disabled = true;

    const sel = document.getElementById("existingRole");
    sel.innerHTML = `<option value="">New Role</option>` +
        roles
            .map((r, i) => ({ r, i }))
            .filter(x => (x.r.name || "").toLowerCase() !== "super_admin")
            .map(x => `<option value="${x.i}">${x.r.name}</option>`)
            .join("");

    const canSuper = canAssignSuperAdminRole();
    const box = document.getElementById("rolePermissions");
    box.innerHTML = permissions
        .filter(p => canSuper || (p.name || "").toLowerCase() !== "super_admin")
        .map(p => `<label><input type="checkbox" value="${p.name}"> ${p.name}</label>`)
        .join("");

    document.getElementById("selectedCount").textContent = "Selected: 0 permissions";
    document.getElementById("selectAllRolePermissions").checked = false;
    document.getElementById("roleModal").classList.add("show");
}

function closeRoleModal() {
    document.getElementById("roleModal").classList.remove("show");
}

function loadRoleForEdit() {
    const idx = document.getElementById("existingRole").value;
    if (idx === "") {
        editRoleIndex = null;
        document.getElementById("roleModalTitle").textContent = "Add Role";
        document.getElementById("roleName").value = "";
        document.getElementById("roleSaveButton").textContent = "Create Role";
        document.getElementById("deleteRoleButton").disabled = true;
        document.querySelectorAll("#rolePermissions input").forEach(cb => cb.checked = false);
        document.getElementById("selectedCount").textContent = "Selected: 0 permissions";
        return;
    }
    editRoleIndex = Number(idx);
    const role = roles[editRoleIndex];
    if (!role) return;

    if ((role.name || "").toLowerCase() === "super_admin") {
        alert("The super_admin role cannot be edited.");
        editRoleIndex = null;
        document.getElementById("existingRole").value = "";
        return;
    }

    document.getElementById("roleModalTitle").textContent = "Edit Role";
    document.getElementById("roleName").value = role.name;
    document.getElementById("roleSaveButton").textContent = "Update Role";
    document.getElementById("deleteRoleButton").disabled = false;
    document.querySelectorAll("#rolePermissions input").forEach(cb => {
        cb.checked = (role.permissions || []).includes(cb.value);
    });
    updateSelectedCount();
}

function toggleSelectAllRolePermissions(cb) {
    document.querySelectorAll("#rolePermissions input").forEach(c => c.checked = cb.checked);
    updateSelectedCount();
}

function updateSelectedCount() {
    const count = document.querySelectorAll("#rolePermissions input:checked").length;
    document.getElementById("selectedCount").textContent = `Selected: ${count} permissions`;
}

document.getElementById("rolePermissions")?.addEventListener("change", updateSelectedCount);

function saveRole() {
    const isEditing = editRoleIndex !== null;

    let allowed;
    if (isEditing) {
        /* EDITING a role → requires verification */
        allowed = isProtectedUser(currentUser) ||
            isSuperAdminUser(currentUser) ||
            (isVerifiedUser(currentUser) && hasPermission("edit_roles"));
    } else {
        /* ADDING a role → super_admin role (verified or not) is OK */
        allowed = isProtectedUser(currentUser) ||
            isSuperAdminRole(currentUser) ||
            (isVerifiedUser(currentUser) && hasPermission("create_roles"));
    }
    if (!allowed) { alert("You don't have permission."); return; }

    const name = document.getElementById("roleName").value.trim();
    if (!name) { alert("Please enter a role name."); return; }

    if (name.toLowerCase() === "super_admin") {
        alert("You cannot create a role named 'super_admin'.");
        return;
    }

    const selected = [...document.querySelectorAll("#rolePermissions input:checked")].map(cb => cb.value);

    /* Assigning the super_admin permission still requires verification */
    if (selected.some(n => n.toLowerCase() === "super_admin") && !canAssignSuperAdminRole()) {
        alert("Only the protected user or a verified super_admin can grant the super_admin permission.");
        return;
    }

    if (editRoleIndex !== null) {
        const role = roles[editRoleIndex];
        role.name = name;
        role.permissions = selected;
        logActivity({ action: "Updated", module: "Roles", details: "Updated role", target: name });
        showNotification("Role updated");
    } else {
        if (roles.some(r => r.name.toLowerCase() === name.toLowerCase())) {
            alert("A role with that name already exists."); return;
        }
        roles.push({ name, permissions: selected });
        logActivity({ action: "Created", module: "Roles", details: "Created role", target: name });
        showNotification("Role created");
    }
    localStorage.setItem("roles", JSON.stringify(roles));
    refreshRoleDropdowns();
    closeRoleModal();
}

function deleteRole() {
    const allowed = isProtectedUser(currentUser) ||
        isSuperAdminRole(currentUser) ||
        (isVerifiedUser(currentUser) && hasPermission("delete_roles"));
    if (!allowed) { alert("You don't have permission."); return; }

    if (editRoleIndex === null) return;
    const role = roles[editRoleIndex];
    if (!role) return;
    if (role.name.toLowerCase() === "super_admin") {
        alert("The super_admin role is locked and cannot be deleted.");
        return;
    }
    pendingDeleteType = "role";
    pendingDeleteIndex = editRoleIndex;
    document.getElementById("confirmTitle").textContent = "Delete Role?";
    document.getElementById("confirmMessage").textContent = `Are you sure you want to delete the role "${role.name}"?`;
    document.getElementById("confirmModal").classList.add("show");
}
/* user-roles.js */

function openPermissionModal() {
    const allowed = isProtectedUser(currentUser) ||
        isSuperAdminUser(currentUser) ||
        (isVerifiedUser(currentUser) &&
            (hasPermission("create_permission") || hasPermission("edit_permission")));

    if (!allowed) {
        alert("You don't have permission to manage permissions.");
        return;
    }

    editPermissionIndex = null;
    document.getElementById("permissionModalTitle").textContent = "Add Permission";
    document.getElementById("permissionName").value = "";
    document.getElementById("permissionSaveButton").textContent = "Add Permission";
    document.getElementById("deletePermissionButton").disabled = true;

    const select = document.getElementById("existingPermission");
    select.innerHTML = `<option value="">New Permission</option>` +
        permissions
            .map((permission, index) => ({ permission, index }))
            .filter(item => (item.permission.name || "").toLowerCase() !== "super_admin")
            .map(item => `<option value="${item.index}">${item.permission.name}</option>`)
            .join("");

    document.querySelectorAll("#permissionCheckboxContainer input")
        .forEach(checkbox => checkbox.checked = false);

    document.getElementById("permissionModal").classList.add("show");
}

function closePermissionModal() {
    document.getElementById("permissionModal")?.classList.remove("show");
}

function loadPermissionForEdit() {
    const select = document.getElementById("existingPermission");
    const checkboxes = document.querySelectorAll(
        "#permissionCheckboxContainer input[type='checkbox']"
    );

    if (!select.value) {
        editPermissionIndex = null;
        checkboxes.forEach(checkbox => checkbox.checked = false);
        return;
    }

    editPermissionIndex = Number(select.value);
    const permission = permissions[editPermissionIndex];
    if (!permission) return;

    document.getElementById("permissionModalTitle").textContent = "Edit Permission";
    document.getElementById("permissionName").value = permission.name || "";
    document.getElementById("permissionSaveButton").textContent = "Update Permission";
    document.getElementById("deletePermissionButton").disabled = false;

    let selected = permission.permissions ?? [];

    if (typeof selected === "string") {
        try {
            selected = JSON.parse(selected);
        } catch {
            selected = [selected];
        }
    }

    if (!Array.isArray(selected)) {
        selected = selected.permissions ?? Object.values(selected);
    }

    const names = new Set(selected.map(item => {
        if (typeof item === "string" || typeof item === "number") {
            return String(item).trim().toLowerCase();
        }

        return String(item?.name ?? item?.permission ?? item?.value ?? "")
            .trim()
            .toLowerCase();
    }));

    checkboxes.forEach(checkbox => {
        checkbox.checked = names.has(checkbox.value.trim().toLowerCase());
    });
}

async function savePermission() {
    const isEditing = editPermissionIndex !== null;
    const requiredPermission = isEditing ? "edit_permission" : "create_permission";

    const allowed = isProtectedUser(currentUser) ||
        isSuperAdminUser(currentUser) ||
        (isVerifiedUser(currentUser) && hasPermission(requiredPermission));

    if (!allowed) {
        alert("You don't have permission.");
        return;
    }

    const name = document.getElementById("permissionName").value.trim();
    const selected = [
        ...document.querySelectorAll(
            "#permissionCheckboxContainer input[type='checkbox']:checked"
        )
    ].map(checkbox => checkbox.value);

    if (!name) {
        alert("Please enter a permission name.");
        return;
    }

    if (selected.length === 0) {
        alert("Please select at least one permission.");
        return;
    }

    const permission = isEditing ? permissions[editPermissionIndex] : null;

    if (isEditing && !permission?.id) {
        alert("Permission bundle ID is missing. Refresh the page and try again.");
        return;
    }

    try {
        const response = await fetch(
            isEditing
                ? `/api/roles/permissions/${encodeURIComponent(permission.id)}`
                : "/api/roles/permissions",
            {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "X-CSRF-TOKEN":
                        document.querySelector('meta[name="csrf-token"]')?.content || ""
                },
                body: JSON.stringify({ name, permissions: selected })
            }
        );

        const contentType = response.headers.get("content-type") || "";
        const data = contentType.includes("application/json")
            ? await response.json()
            : {};

        if (!response.ok || response.redirected || !contentType.includes("application/json")) {
            alert(data.message || "Could not save permission. Check the Laravel response.");
            return;
        }

        closePermissionModal();
        showNotification(data.message || "Saved");

        if (typeof fetchRolesAndPermissions === "function") {
            try {
                await fetchRolesAndPermissions();
            } catch (refreshError) {
                console.error("Permission saved, but refreshing the list failed:", refreshError);
            }
        }
    } catch (error) {
        console.error("Permission save request failed:", error);
        alert("Could not reach Laravel. Check that the server is running.");
    }
}

function deletePermission() {
    const allowed = isProtectedUser(currentUser) ||
        isSuperAdminUser(currentUser) ||
        (isVerifiedUser(currentUser) && hasPermission("delete_permission"));

    if (!allowed) {
        alert("You don't have permission.");
        return;
    }

    if (editPermissionIndex === null) return;

    const permission = permissions[editPermissionIndex];
    if (!permission) return;

    if ((permission.name || "").toLowerCase() === "super_admin") {
        alert("The super_admin permission is locked and cannot be deleted.");
        return;
    }

    pendingDeleteType = "permission";
    pendingDeleteIndex = editPermissionIndex;

    document.getElementById("confirmTitle").textContent = "Delete Permission?";
    document.getElementById("confirmMessage").textContent =
        `Are you sure you want to delete the permission "${permission.name}"?`;
    document.getElementById("confirmModal").classList.add("show");
}

// ---------- ROLE MODAL ----------

function updateSelectedCount() {
    const checkboxes = document.querySelectorAll("#rolePermissions input[type='checkbox']");
    const count = document.querySelectorAll(
        "#rolePermissions input[type='checkbox']:checked"
    ).length;
    const selectedCount = document.getElementById("selectedCount");
    if (selectedCount) {
        selectedCount.textContent = `Selected: ${count} bundles`;
    }
    const selectAll = document.getElementById("selectAllRolePermissions");
    if (selectAll) {
        selectAll.checked = checkboxes.length > 0 && count === checkboxes.length;
    }
}

async function openRoleModal() {
    const allowed = isProtectedUser(currentUser) ||
        isSuperAdminRole(currentUser) ||
        (isVerifiedUser(currentUser) &&
            (hasPermission("create_roles") || hasPermission("edit_roles")));

    if (!allowed) {
        alert("You don't have permission to manage roles.");
        return;
    }

    try {
        const response = await fetch("/api/roles", {
            headers: { "Accept": "application/json" }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Could not load roles and permissions.");
            return;
        }

        if (Array.isArray(data.roles)) {
            roles.splice(0, roles.length, ...data.roles);
        }

        if (!Array.isArray(data.permissions) || !Array.isArray(data.rolePermissions)) {
            throw new TypeError("The roles API returned invalid permission options.");
        }
        permissions = data.permissions;

        window.rolePermissionOptions = data.rolePermissions;

    } catch (error) {
        console.error("Could not load role permissions:", error);
        alert("Could not load role permissions. Check the server and try again.");
        return;
    }

    editRoleIndex = null;
    document.getElementById("roleModalTitle").textContent = "Add Role";
    document.getElementById("roleName").value = "";
    document.getElementById("roleSaveButton").textContent = "Create Role";
    document.getElementById("deleteRoleButton").disabled = true;

    const select = document.getElementById("existingRole");
    select.innerHTML = `<option value="">New Role</option>` +
        roles
            .map((role, index) => ({ role, index }))
            .filter(item => (item.role.name || "").toLowerCase() !== "super_admin")
            .map(item => `<option value="${item.index}">${item.role.name}</option>`)
            .join("");

    renderRolePermissionOptions();

    document.getElementById("selectedCount").textContent = "Selected: 0 bundles";
    document.getElementById("selectAllRolePermissions").checked = false;
    document.getElementById("roleModal").classList.add("show");
}

function renderRolePermissionOptions(selectedNames = [], assignedBundles = []) {
    const optionsByName = new Map(
        [...permissions, ...assignedBundles].map(permission => [permission.name, permission])
    );
    const options = [...optionsByName.values()].filter(permission =>
        !permission.is_system &&
        (permission.name || "").toLowerCase() !== "super_admin"
    );
    const selected = new Set(selectedNames.map(name => name.trim().toLowerCase()));
    const box = document.getElementById("rolePermissions");
    box.replaceChildren();

    options.forEach(option => {
        const label = document.createElement("label");
        label.className = "clean-perm-row";

        const text = document.createElement("span");
        text.className = "clean-perm-text";
        text.textContent = option.label || option.name;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = option.name;
        checkbox.checked = selected.has(option.name.trim().toLowerCase());
        checkbox.addEventListener("change", updateSelectedCount);

        label.append(text, checkbox);
        box.appendChild(label);
    });

    updateSelectedCount();
}

function closeRoleModal() {
    document.getElementById("roleModal")?.classList.remove("show");
}

function loadRoleForEdit() {
    const index = document.getElementById("existingRole").value;

    if (index === "") {
        editRoleIndex = null;
        document.getElementById("roleModalTitle").textContent = "Add Role";
        document.getElementById("roleName").value = "";
        document.getElementById("roleSaveButton").textContent = "Create Role";
        document.getElementById("deleteRoleButton").disabled = true;
        renderRolePermissionOptions();
        document.getElementById("selectedCount").textContent = "Selected: 0 bundles";
        return;
    }

    editRoleIndex = Number(index);
    const role = roles[editRoleIndex];
    if (!role) return;

    if ((role.name || "").toLowerCase() === "super_admin") {
        alert("The super_admin role cannot be edited.");
        editRoleIndex = null;
        document.getElementById("existingRole").value = "";
        return;
    }

    document.getElementById("roleModalTitle").textContent = "Edit Role";
    document.getElementById("roleName").value = role.name || "";
    document.getElementById("roleSaveButton").textContent = "Update Role";
    document.getElementById("deleteRoleButton").disabled = false;

    const roleBundles = Array.isArray(role.permission_bundles) ? role.permission_bundles : [];
    renderRolePermissionOptions(
        roleBundles,
        role.assigned_permission_bundles || []
    );
}

async function saveRole() {
    const isEditing = editRoleIndex !== null;

    const allowed = isProtectedUser(currentUser) ||
        (isEditing
            ? isSuperAdminUser(currentUser) ||
                (isVerifiedUser(currentUser) && hasPermission("edit_roles"))
            : isSuperAdminRole(currentUser) ||
                (isVerifiedUser(currentUser) && hasPermission("create_roles")));

    if (!allowed) {
        alert("You don't have permission.");
        return;
    }

    const name = document.getElementById("roleName").value.trim();

    if (!name) {
        alert("Please enter a role name.");
        return;
    }

    if (name.toLowerCase() === "super_admin") {
        alert("The super_admin role name is reserved.");
        return;
    }

    const selected = [
        ...document.querySelectorAll("#rolePermissions input:checked")
    ].map(checkbox => checkbox.value);

    if (selected.some(permission => permission.toLowerCase() === "super_admin") &&
        !canAssignSuperAdminRole()) {
        alert("You don't have permission to grant the super_admin permission.");
        return;
    }

    const role = isEditing ? roles[editRoleIndex] : null;

    if (isEditing && !role?.id) {
        alert("Role ID is missing. Refresh the page and try again.");
        return;
    }

    try {
        const response = await fetch(
            isEditing
                ? `/api/roles/${encodeURIComponent(role.id)}`
                : "/api/roles",
            {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "X-CSRF-TOKEN":
                        document.querySelector('meta[name="csrf-token"]')?.content || ""
                },
                body: JSON.stringify({
                    name,
                    guard_name: role?.guard_name || "web",
                    permission_bundles: selected,
                    permissions: role?.direct_permissions || []
                })
            }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            const validationErrors = Object.values(data.errors || {})
                .flat()
                .join("\n");
            alert(validationErrors || data.message || "Could not save role.");
            return;
        }

        closeRoleModal();
        showNotification(data.message || "Role saved successfully.");

        if (typeof fetchRolesAndPermissions === "function") {
            await fetchRolesAndPermissions();
        } else if (data.role) {
            if (isEditing) {
                roles[editRoleIndex] = data.role;
            } else {
                roles.push(data.role);
            }
            if (typeof refreshRoleDropdowns === "function") {
                refreshRoleDropdowns();
            }
        }
    } catch (error) {
        console.error("Role save request failed:", error);
        alert("Network error while saving role.");
    }
}

function deleteRole() {
    const allowed = isProtectedUser(currentUser) ||
        isSuperAdminRole(currentUser) ||
        (isVerifiedUser(currentUser) && hasPermission("delete_roles"));

    if (!allowed) {
        alert("You don't have permission.");
        return;
    }

    if (editRoleIndex === null) return;

    const role = roles[editRoleIndex];
    if (!role) return;

    if ((role.name || "").toLowerCase() === "super_admin") {
        alert("The super_admin role cannot be deleted.");
        return;
    }

    pendingDeleteType = "role";
    pendingDeleteIndex = editRoleIndex;

    document.getElementById("confirmTitle").textContent = "Delete Role?";
    document.getElementById("confirmMessage").textContent =
        `Are you sure you want to delete the role "${role.name}"?`;
    document.getElementById("confirmModal").classList.add("show");
}

window.toggleSelectAllRolePermissions = function (checkbox) {
    document.querySelectorAll("#rolePermissions input[type='checkbox']")
        .forEach(item => {
            item.checked = checkbox.checked;
        });

    if (typeof updateSelectedCount === "function") {
        updateSelectedCount();
    }
};
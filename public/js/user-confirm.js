/* user-confirm.js */

function openConfirm(title, message, type, index = null) {
    pendingDeleteType = type;
    pendingDeleteIndex = index;
    document.getElementById("confirmTitle").textContent = title;
    document.getElementById("confirmMessage").textContent = message;
    document.getElementById("confirmModal").classList.add("show");
}

function closeConfirm() {
    document.getElementById("confirmModal")?.classList.remove("show");
    pendingDeleteType = null;
    pendingDeleteIndex = null;
}

async function confirmDelete() {
    if (pendingDeleteType === "self") {
        if (!currentUser) {
            closeConfirm();
            return;
        }

        if (isProtectedUser(currentUser) || isSuperAdminUser(currentUser)) {
            alert("This account cannot be deleted.");
            closeConfirm();
            return;
        }

        try {
            const response = await fetch(`/api/users/${currentUser.id}`, {
                method: "DELETE",
                headers: {
                    "Accept": "application/json",
                    "X-CSRF-TOKEN":
                        document.querySelector('meta[name="csrf-token"]')?.content || ""
                }
            });
            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                alert(data.message || "Could not delete your account.");
                closeConfirm();
                return;
            }
            window.location.replace("/login");
        } catch (error) {
            console.error("Error deleting own account:", error);
            closeConfirm();
        }
        return;
    }

    if (pendingDeleteType === "clearFiltered") {
        const idsToDelete = pendingDeleteIndex || [];
        try {
            const response = await fetch("/api/logs", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]')?.content || ""
                },
                body: JSON.stringify({ ids: idsToDelete })
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                alert(data.message || "Could not clear activity logs.");
                closeConfirm();
                return;
            }
            await fetchActivityLogs();
            closeConfirm();
            if (typeof renderLogs === "function") renderLogs();
            showNotification(`Cleared ${data.deleted || 0} log${data.deleted === 1 ? "" : "s"}`);
        } catch (error) {
            console.error("Could not clear activity logs:", error);
            alert("Network error while clearing activity logs.");
            closeConfirm();
        }
        return;
    }

    if (pendingDeleteType === "log") {
        if (logToDelete !== null) {
            try {
                const response = await fetch(`/api/logs/${encodeURIComponent(logToDelete)}`, {
                    method: "DELETE",
                    headers: {
                        "Accept": "application/json",
                        "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]')?.content || ""
                    }
                });
                const data = await response.json().catch(() => ({}));
                if (!response.ok) {
                    alert(data.message || "Could not clear activity log.");
                    closeConfirm();
                    return;
                }
                logToDelete = null;
                await fetchActivityLogs();
                if (typeof renderLogs === "function") renderLogs();
                showNotification(data.message || "Log entry cleared");
            } catch (error) {
                console.error("Could not clear activity log:", error);
                alert("Network error while clearing activity log.");
            }
        }
        closeConfirm();
        return;
    }

    if (pendingDeleteType === "trashRestore") {
        if (typeof restoreTrashItem === "function") {
            restoreTrashItem(pendingDeleteIndex);
        }
        closeConfirm();
        return;
    }

    if (pendingDeleteType === "trashItem") {
        if (typeof permanentlyDeleteTrashItem === "function") {
            permanentlyDeleteTrashItem(pendingDeleteIndex);
        } else {
            const item = trash.find(
                entry => String(entry.id) === String(pendingDeleteIndex)
            );
            if (item) {
                trash = trash.filter(
                    entry => String(entry.id) !== String(pendingDeleteIndex)
                );
            }
            if (typeof renderTrash === "function") renderTrash();
            showNotification("Item permanently deleted");
        }
        closeConfirm();
        return;
    }

    if (pendingDeleteType === "emptyTrash") {
        const count = trash.length;
        trash = [];
        closeConfirm();
        if (typeof renderTrash === "function") renderTrash();
        showNotification(`Trash emptied (${count} items removed)`);
        return;
    }

    if (pendingDeleteType === "user") {
        const user = users.find(item => item.id === userToDelete);

        if (user) {
            const adminCount = users.filter(
                item => item.role === "super_admin" || isProtectedUser(item)
            ).length;
            const isAdmin = user.role === "super_admin" || isProtectedUser(user);

            if (isAdmin && adminCount <= 1) {
                alert("You cannot delete the last administrator account.");
                userToDelete = null;
                closeConfirm();
                displayUsers();
                return;
            }

            const isSelf = currentUser && currentUser.id === userToDelete;

            try {
                const response = await fetch(`/api/users/${userToDelete}`, {
                    method: "DELETE",
                    headers: {
                        "Accept": "application/json",
                        "X-CSRF-TOKEN":
                            document.querySelector('meta[name="csrf-token"]')?.content || ""
                    }
                });

                if (!response.ok) {
                    const data = await response.json().catch(() => ({}));
                    alert(data.message || "Failed to delete user.");
                    closeConfirm();
                    return;
                }

                if (typeof busDrivers !== "undefined") {
                    busDrivers = busDrivers.filter(driver => driver.userId !== user.id);
                    if (typeof renderDrivers === "function") renderDrivers();
                    if (typeof renderSeatMap === "function") renderSeatMap();
                }

                userToDelete = null;

                if (isSelf) {
                    window.location.replace("/login");
                    return;
                }

                showNotification("User deleted");

                if ((hasPermission("view_users") || hasPermission("create_users") ||
                    hasPermission("edit_users") || hasPermission("delete_users")) &&
                    typeof fetchUsers === "function") {
                    await fetchUsers();
                }
                if (hasPermission("view_trash") && typeof fetchTrash === "function") {
                    await fetchTrash();
                }
                currentPage = 1;
                displayUsers();
                if (hasPermission("view_trash") && typeof renderTrash === "function") {
                    renderTrash();
                }
            } catch (error) {
                console.error("Error deleting user:", error);
                alert("Network error while deleting user.");
            }
        }

        closeConfirm();
        return;
    }

    if (pendingDeleteType === "permission") {
        const permissionIndex = Number(pendingDeleteIndex);
        const permission = permissions?.[permissionIndex];

        if (!permission?.id) {
            alert("Could not find this permission bundle's ID. Refresh and try again.");
            closeConfirm();
            return;
        }

        try {
            const response = await fetch(
                `/api/permissions/${encodeURIComponent(permission.id)}`,
                {
                    method: "DELETE",
                    headers: {
                        "Accept": "application/json",
                        "X-CSRF-TOKEN":
                            document.querySelector('meta[name="csrf-token"]')?.content || ""
                    }
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                alert(data.message || "Failed to delete permission.");
                closeConfirm();
                return;
            }

            // Close both modals immediately after the server confirms deletion.
            if (typeof closePermissionModal === "function") {
                closePermissionModal();
            }
            closeConfirm();

            showNotification(data.message || "Permission deleted");

            if (typeof fetchRolesAndPermissions === "function") {
                try {
                    await fetchRolesAndPermissions();
                } catch (refreshError) {
                    console.error(
                        "Permission was deleted, but refreshing the list failed:",
                        refreshError
                    );
                }
            } else {
                permissions.splice(permissionIndex, 1);
            }
            if (hasPermission("view_trash") && typeof fetchTrash === "function") {
                await fetchTrash();
            }
            if (hasPermission("view_trash") && typeof renderTrash === "function") {
                renderTrash();
            }
        } catch (error) {
            console.error("Error deleting permission:", error);
            alert("Network error while deleting permission.");
            closeConfirm();
        }
        return;
    }

    if (pendingDeleteType === "role") {
        const role = roles?.[Number(pendingDeleteIndex)];
        if (!role?.id) {
            alert("Could not find this role. Refresh and try again.");
            closeConfirm();
            return;
        }

        try {
            const response = await fetch(`/api/roles/${encodeURIComponent(role.id)}`, {
                method: "DELETE",
                headers: {
                    "Accept": "application/json",
                    "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]')?.content || ""
                }
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                alert(data.message || "Could not delete role.");
                closeConfirm();
                return;
            }

            await fetchRolesAndPermissions();
            if (hasPermission("view_trash")) await fetchTrash();
            refreshRoleDropdowns();
            displayUsers();
            if (hasPermission("view_trash")) renderTrash();
            closeConfirm();
            closeRoleModal();
            showNotification(data.message || "Role moved to trash");
        } catch (error) {
            console.error("Could not delete role:", error);
            alert("Network error while deleting role.");
            closeConfirm();
        }
        return;
    }

    if (pendingDeleteType === "department") {
        try {
            const response = await fetch(`/api/departments/${pendingDeleteIndex}`, {
                method: "DELETE",
                headers: {
                    "Accept": "application/json",
                    "X-CSRF-TOKEN":
                        document.querySelector('meta[name="csrf-token"]')?.content || ""
                }
            });

            if (response.ok) {
                showNotification("Department deleted");
                await fetchDepartments();
                renderDepartments();
                if ((hasPermission("view_users") || hasPermission("create_users") ||
                    hasPermission("edit_users") || hasPermission("delete_users")) &&
                    typeof fetchUsers === "function") {
                    await fetchUsers();
                    displayUsers();
                }
                if (hasPermission("view_trash") && typeof fetchTrash === "function") {
                    await fetchTrash();
                    renderTrash();
                }
            } else {
                alert("Failed to delete department.");
            }
        } catch (error) {
            console.error("Error deleting department:", error);
        }

        closeConfirm();
        return;
    }

    closeConfirm();
    if (typeof closePermissionModal === "function") closePermissionModal();
    if (typeof closeRoleModal === "function") closeRoleModal();
    if (typeof refreshRoleDropdowns === "function") refreshRoleDropdowns();
    if (typeof refreshDepartmentDropdown === "function") refreshDepartmentDropdown();
    if (typeof loadRolePermissions === "function") loadRolePermissions();
    if (typeof displayUsers === "function") displayUsers();
    if (typeof renderDepartments === "function") renderDepartments();
}
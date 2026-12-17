let users = [];
let roles = [];
let permissions = [];
let departments = [];
let activityLog = [];
let trash = [];
let serverTrash = [];

function getApiHeaders() {
    return {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
    };
}

async function getApiError(response) {
    const data = await response.json().catch(() => ({}));
    return data.message || `Request failed with status ${response.status}.`;
}

async function fetchUsers() {
    try {
        const response = await fetch('/api/users', {
            headers: getApiHeaders()
        });

        if (!response.ok) {
            throw new Error(await getApiError(response));
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new TypeError('The users API returned an invalid response.');
        }

        users = data;
    } catch (error) {
        console.error("Failed to fetch users:", error);
        if (typeof showNotification === 'function') showNotification(error.message);
    }
}

async function fetchDepartments() {
    try {
        const response = await fetch('/api/departments', {
            headers: getApiHeaders()
        });

        if (!response.ok) {
            throw new Error(await getApiError(response));
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new TypeError('The departments API returned an invalid response.');
        }

        departments = data;
    } catch (error) {
        console.error("Failed to fetch departments:", error);
        if (typeof showNotification === 'function') showNotification(error.message);
    }
}

async function fetchActivityLogs() {
    try {
        const response = await fetch('/api/logs', {
            headers: getApiHeaders()
        });

        if (!response.ok) {
            throw new Error(await getApiError(response));
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new TypeError('The activity logs API returned an invalid response.');
        }

        activityLog = data;
    } catch (error) {
        console.error("Failed to fetch activity logs:", error);
        if (typeof showNotification === 'function') showNotification(error.message);
    }
}

async function fetchRolesAndPermissions() {
    try {
        const response = await fetch('/api/roles', {
            headers: getApiHeaders()
        });

        if (!response.ok) {
            throw new Error(await getApiError(response));
        }

        const data = await response.json();
        if (!Array.isArray(data.roles) || !Array.isArray(data.permissions)) {
            throw new TypeError('The roles API returned an invalid response.');
        }

        roles = data.roles;
        permissions = data.permissions;
        window.rolePermissionOptions = Array.isArray(data.rolePermissions)
            ? data.rolePermissions
            : [];
    } catch (error) {
        console.error("Failed to fetch roles and permissions:", error);
        if (typeof showNotification === 'function') showNotification(error.message);
    }
}

async function fetchTrash() {
    try {
        const response = await fetch('/api/trash', {
            headers: getApiHeaders()
        });

        if (!response.ok) {
            throw new Error(await getApiError(response));
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new TypeError('The trash API returned an invalid response.');
        }

        serverTrash = data;
    } catch (error) {
        console.error("Failed to fetch trash:", error);
        if (typeof showNotification === 'function') showNotification(error.message);
    }
}

async function logActivity(entry) {
    try {
        const response = await fetch('/api/logs', {
            method: 'POST',
            headers: getApiHeaders(),
            body: JSON.stringify(entry)
        });

        if (!response.ok) {
            throw new Error(await getApiError(response));
        }

        const data = await response.json();
        if (data.log) activityLog.unshift(data.log);
    } catch (error) {
        console.error("Failed to save activity log:", error);
        if (typeof showNotification === 'function') showNotification(error.message);
    }
}
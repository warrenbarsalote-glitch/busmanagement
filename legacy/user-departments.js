/* user-departments.js */

function getUsersInDepartment(deptName) {
    return users.filter(u => u.department === deptName);
}

function getUnassignedUsers() {
    return users.filter(u => !u.department || u.department.trim() === "");
}

function getFilteredDepartments() {
    const searchEl = document.getElementById("deptSearchInput");
    const search = searchEl ? searchEl.value.toLowerCase().trim() : "";
    return departments.filter(dept => {
        const name = (dept.name || "").toLowerCase();
        const desc = (dept.description || "").toLowerCase();
        return name.includes(search) || desc.includes(search);
    });
}

function renderDepartments() {
    const hasView = hasPermission("view_departments");
    const noAccessEl = document.getElementById("departmentsNoAccess");
    const contentEl = document.getElementById("departmentsContent");
    if (!noAccessEl || !contentEl) return;
    if (!hasView) {
        noAccessEl.style.display = "";
        contentEl.style.display = "none";
        return;
    }
    noAccessEl.style.display = "none";
    contentEl.style.display = "";
    displayDepartments();
}

function displayDepartments() {
    const table = document.getElementById("departmentTableBody");
    if (!table) return;
    table.innerHTML = "";
    const filtered = getFilteredDepartments();
    const totalPages = Math.max(1, Math.ceil(filtered.length / DEPTS_PER_PAGE));
    if (deptCurrentPage > totalPages) deptCurrentPage = totalPages;
    const start = (deptCurrentPage - 1) * DEPTS_PER_PAGE;
    const pageDepts = filtered.slice(start, start + DEPTS_PER_PAGE);

    if (pageDepts.length === 0) {
        table.innerHTML = `<tr><td colspan="4"><div class="no-users"><strong>No Department Found</strong><span>No departments match your search.</span></div></td></tr>`;
    } else {
        pageDepts.forEach(dept => {
            const color = getDeptColor(dept.id);
            const initials = getInitials(dept.name);
            const count = getUsersInDepartment(dept.name).length;
            const viewBtn = hasPermission("view_departments") ? `<button class="view-btn" onclick="viewDepartment(${dept.id})">View</button>` : "";
            const editBtn = hasPermission("edit_departments") ? `<button class="edit-btn" onclick="editDepartment(${dept.id})">Edit</button>` : "";
            const deleteBtn = hasPermission("delete_departments") ? `<button class="delete-btn" onclick="deleteDepartment(${dept.id})">Delete</button>` : "";
            const noActions = !viewBtn && !editBtn && !deleteBtn;
            const actionCell = noActions ? `<span style="color:#555;font-size:9px;">—</span>` : `<div class="actions">${viewBtn}${editBtn}${deleteBtn}</div>`;
            const row = document.createElement("tr");
            row.innerHTML = `
                <td><div style="display:flex;align-items:center;gap:8px;"><div style="width:26px;height:26px;border-radius:50%;background:${color};color:${getContrastColor(color)};display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:bold;flex-shrink:0;">${initials}</div><span>${dept.name}</span></div></td>
                <td>${dept.description || "—"}</td>
                <td><span class="dept-count">${count}</span></td>
                <td>${actionCell}</td>
            `;
            table.appendChild(row);
        });
    }

    const prevBtn = document.getElementById("deptPreviousButton");
    const nextBtn = document.getElementById("deptNextButton");
    if (prevBtn) prevBtn.disabled = deptCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = deptCurrentPage >= totalPages;
    updateDepartmentStatistics();
}

function updateDepartmentStatistics() {
    const totalDepts = document.getElementById("totalDepartments");
    const assigned = document.getElementById("totalAssignedUsers");
    const unassigned = document.getElementById("totalUnassignedUsers");
    if (totalDepts) totalDepts.textContent = departments.length;
    if (assigned) assigned.textContent = users.filter(u => u.department && u.department.trim() !== "").length;
    if (unassigned) unassigned.textContent = getUnassignedUsers().length;
}

function deptNextPage() {
    const totalPages = Math.ceil(getFilteredDepartments().length / DEPTS_PER_PAGE);
    if (deptCurrentPage < totalPages) { deptCurrentPage++; displayDepartments(); }
}

function deptPreviousPage() {
    if (deptCurrentPage > 1) { deptCurrentPage--; displayDepartments(); }
}

function openDepartmentModal(id = null) {
    if (id === null && !hasPermission("create_departments")) { alert("You don't have permission to add departments."); return; }
    if (id !== null && !hasPermission("edit_departments")) { alert("You don't have permission to edit departments."); return; }
    const modal = document.getElementById("departmentModal");
    const form = document.getElementById("departmentForm");
    form.reset();
    if (id === null) {
        document.getElementById("departmentModalTitle").textContent = "Add Department";
        document.getElementById("departmentId").value = "";
    } else {
        const dept = departments.find(d => d.id === id);
        if (!dept) return;
        document.getElementById("departmentModalTitle").textContent = "Edit Department";
        document.getElementById("departmentId").value = dept.id;
        document.getElementById("departmentName").value = dept.name;
        document.getElementById("departmentDescription").value = dept.description || "";
    }
    modal.classList.add("show");
}

function closeDepartmentModal() {
    document.getElementById("departmentModal").classList.remove("show");
}

function editDepartment(id) {
    if (!hasPermission("edit_departments")) return;
    openDepartmentModal(id);
}

function viewDepartment(id) {
    if (!hasPermission("view_departments")) return;
    const dept = departments.find(d => d.id === id);
    if (!dept) return;
    const color = getDeptColor(dept.id);
    const initials = getInitials(dept.name);
    const count = getUsersInDepartment(dept.name).length;
    const avatar = document.getElementById("viewDeptAvatar");
    avatar.textContent = initials;
    avatar.style.background = color;
    avatar.style.color = getContrastColor(color);
    document.getElementById("viewDeptName").textContent = dept.name;
    document.getElementById("viewDeptNameField").value = dept.name;
    document.getElementById("viewDeptDescription").value = dept.description || "—";
    document.getElementById("viewDeptUsers").value = count;
    document.getElementById("viewDepartmentModal").classList.add("show");
}

function closeViewDepartmentModal() {
    document.getElementById("viewDepartmentModal").classList.remove("show");
}

function deleteDepartment(id) {
    if (!hasPermission("delete_departments")) return;
    const dept = departments.find(d => d.id === id);
    if (!dept) return;
    const count = getUsersInDepartment(dept.name).length;
    const msg = count > 0
        ? `Are you sure you want to delete "${dept.name}"? ${count} user(s) will become Unassigned.`
        : `Are you sure you want to delete "${dept.name}"?`;
    pendingDeleteType = "department";
    pendingDeleteIndex = id;
    document.getElementById("confirmTitle").textContent = "Delete Department?";
    document.getElementById("confirmMessage").textContent = msg;
    document.getElementById("confirmModal").classList.add("show");
}

document.getElementById("departmentForm").addEventListener("submit", function (event) {
    event.preventDefault();
    const id = document.getElementById("departmentId").value;
    const name = document.getElementById("departmentName").value.trim();
    const description = document.getElementById("departmentDescription").value.trim();
    if (!name) { alert("Please enter a department name."); return; }
    const duplicate = departments.some(d =>
        d.name.toLowerCase() === name.toLowerCase() &&
        (id === "" || d.id !== Number(id))
    );
    if (duplicate) { alert("A department with that name already exists."); return; }

    if (id) {
        const dept = departments.find(d => d.id === Number(id));
        if (!dept) return;
        const oldName = dept.name;
        if (oldName !== name) {
            users.forEach(u => { if (u.department === oldName) u.department = name; });
        }
        dept.name = name;
        dept.description = description;
        logActivity({ action: "Updated", module: "Departments", details: "Updated department", target: `${oldName} → ${name}` });
        showNotification("Department updated successfully");
    } else {
        departments.push({ id: Date.now(), name, description });
        logActivity({ action: "Created", module: "Departments", details: "Created department", target: name });
        showNotification("Department added successfully");
    }
    localStorage.setItem("departments", JSON.stringify(departments));
    localStorage.setItem("users", JSON.stringify(users));
    closeDepartmentModal();
    renderDepartments();
    displayUsers();
    refreshDepartmentDropdown();
});

const deptSearchEl = document.getElementById("deptSearchInput");
if (deptSearchEl) {
    deptSearchEl.addEventListener("input", () => {
        deptCurrentPage = 1;
        displayDepartments();
    });
}

<!-- ADD / EDIT ROLE -->
<div class="modal" id="roleModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="roleModalTitle">Add Role</h2>
            <button onclick="closeRoleModal()">×</button>
        </div>
        <div class="form-group">
            <label>Select Existing Role</label>
            <select id="existingRole" onchange="loadRoleForEdit()">
                <option value="">New Role</option>
            </select>
        </div>
        <div class="form-group">
            <label>Role Name</label>
            <input type="text" id="roleName" placeholder="Example: manager">
        </div>
        <div class="form-group">
            <label style="display:flex;justify-content:space-between;align-items:center;">
                <span>Assign Permissions</span>
                <label style="display:flex;align-items:center;gap:6px;font-size:9px;color:#aaa;cursor:pointer;margin:0;">
                    <input type="checkbox" id="selectAllRolePermissions" onchange="toggleSelectAllRolePermissions(this)"> Select All
                </label>
            </label>
            <div class="permission-box" id="rolePermissions"></div>
            <div class="selected" id="selectedCount">Selected: 0 bundles</div>
        </div>
        <div class="modal-buttons">
            <button type="button" class="cancel-btn" onclick="closeRoleModal()">Cancel</button>
            <button type="button" class="delete-modal-btn" id="deleteRoleButton" onclick="deleteRole()" disabled>Delete Role</button>
            <button type="button" class="save-btn" id="roleSaveButton" onclick="saveRole()">Create Role</button>
        </div>
    </div>
</div>

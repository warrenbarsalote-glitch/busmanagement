<!-- ADD / EDIT PERMISSION -->
<div class="modal" id="permissionModal">
    <div class="modal-content permission-modal">
        <div class="modal-header">
            <h2 id="permissionModalTitle">Add Permission</h2>
            <button onclick="closePermissionModal()">×</button>
        </div>
        <div class="form-group">
            <label>Select Existing Permission</label>
            <select id="existingPermission" onchange="loadPermissionForEdit()">
                <option value="">New Permission</option>
            </select>
        </div>
        <div class="form-group">
            <label>Permission Name</label>
            <input type="text" id="permissionName" placeholder="Example: editor_access">
        </div>
        <div class="form-group">
            <label>Select Permissions</label>
            <div class="permission-box" id="permissionCheckboxContainer"></div>
        </div>
        <div class="modal-buttons">
            <button type="button" class="cancel-btn" onclick="closePermissionModal()">Cancel</button>
            <button type="button" class="delete-modal-btn" id="deletePermissionButton" onclick="deletePermission()" disabled>Delete Permission</button>
            <button type="button" class="save-btn" id="permissionSaveButton" onclick="savePermission()">Add Permission</button>
        </div>
    </div>
</div>

<!-- VIEW DEPARTMENT -->
<div class="modal" id="viewDepartmentModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2>View Department</h2>
            <button onclick="closeViewDepartmentModal()">×</button>
        </div>
        <div class="view-profile">
            <div class="view-avatar" id="viewDeptAvatar">IT</div>
            <div class="view-profile-name">
                <strong id="viewDeptName">IT</strong>
                <span>Department</span>
            </div>
        </div>
        <div class="form-group">
            <label>Name</label>
            <input type="text" id="viewDeptNameField" readonly>
        </div>
        <div class="form-group">
            <label>Description</label>
            <input type="text" id="viewDeptDescription" readonly>
        </div>
        <div class="form-group">
            <label>Users</label>
            <input type="text" id="viewDeptUsers" readonly>
        </div>
        <div class="modal-buttons">
            <button type="button" class="cancel-btn" onclick="closeViewDepartmentModal()">Close</button>
        </div>
    </div>
</div>

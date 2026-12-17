<!-- VIEW USER -->
<div class="modal" id="viewModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2>View User</h2>
            <button onclick="closeViewModal()">×</button>
        </div>
        <div class="view-profile">
            <div class="view-avatar" id="viewAvatar">M</div>
            <div class="view-profile-name">
                <strong id="viewUserName">Mark Russel Dionio</strong>
                <span>User Account</span>
            </div>
        </div>
        <div class="form-group" id="viewIdGroup" style="display:none;">
            <label>User ID</label>
            <input type="text" id="viewUserId" readonly>
        </div>
        <div class="form-group">
            <label>Name</label>
            <input type="text" id="viewName" readonly>
        </div>
        <div class="form-group">
            <label>Email</label>
            <input type="text" id="viewEmail" readonly>
        </div>
        <div class="form-group">
            <label>Role</label>
            <input type="text" id="viewRole" readonly>
        </div>
        <div class="form-group">
            <label>Department</label>
            <input type="text" id="viewDepartment" readonly>
        </div>
        <div class="form-group">
            <label>Status</label>
            <input type="text" id="viewStatus" readonly>
        </div>
        <div class="modal-buttons">
            <button type="button" class="cancel-btn" onclick="closeViewModal()">Close</button>
        </div>
    </div>
</div>

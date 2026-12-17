<!-- ADD / EDIT DEPARTMENT -->
<div class="modal" id="departmentModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="departmentModalTitle">Add Department</h2>
            <button onclick="closeDepartmentModal()">×</button>
        </div>
        <form id="departmentForm">
            <input type="hidden" id="departmentId">
            <div class="form-group">
                <label>Name</label>
                <input type="text" id="departmentName" placeholder="Enter department name" required>
            </div>
            <div class="form-group">
                <label>Description</label>
                <input type="text" id="departmentDescription" placeholder="Enter description">
            </div>
            <div class="modal-buttons">
                <button type="button" class="cancel-btn" onclick="closeDepartmentModal()">Cancel</button>
                <button type="submit" class="save-btn">Save Department</button>
            </div>
        </form>
    </div>
</div>

<div class="modal" id="userModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="modalTitle">Add New User</h2>
            <button onclick="closeModal()">×</button>
        </div>
        <form id="userForm">
            <input type="hidden" id="userId">
            <div class="form-group">
                <label>Name</label>
                <input type="text" id="name" required>
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="email" required>
                <div id="emailSuggestion" class="email-suggestion" onclick="applyEmailSuggestion()"></div>
            </div>
            <div class="form-group">
                <label>Role</label>
                <select id="role" required></select>
            </div>
            <div class="form-group">
                <label>Department</label>
                <select id="department"></select>
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" id="password">
            </div>
            <div class="form-group">
                <label>Confirm Password</label>
                <input type="password" id="confirmPassword">
            </div>
            <div class="form-group">
                <label>Status</label>
                <select id="status" required>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>
            </div>
            <div class="modal-buttons">
                <button type="button" class="cancel-btn" onclick="closeModal()">Cancel</button>
                <button type="submit" class="save-btn">Save User</button>
            </div>
        </form>
    </div>
</div>
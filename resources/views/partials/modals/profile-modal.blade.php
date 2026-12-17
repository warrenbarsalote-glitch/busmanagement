<!-- MY PROFILE -->
<div class="modal" id="profileModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2>My Profile</h2>
            <button onclick="closeMyProfile()">×</button>
        </div>

        <div class="profile-header">
            <div class="profile-avatar" id="profileAvatar">U</div>
            <div class="profile-header-info">
                <strong id="profileHeaderName">User</strong>
                <span id="profileHeaderEmail">user@email.com</span>
                <span class="status-badge status-active" id="profileHeaderStatus">Active</span>
            </div>
        </div>

        <div class="profile-rows">
            <div class="profile-row">
                <div class="profile-row-icon">👤</div>
                <div class="profile-row-label">Full Name</div>
                <div class="profile-row-value" id="profileFullName">—</div>
            </div>
            <div class="profile-row">
                <div class="profile-row-icon">✉</div>
                <div class="profile-row-label">Email</div>
                <div class="profile-row-value" id="profileEmail">—</div>
            </div>
            <div class="profile-row">
                <div class="profile-row-icon">🛡</div>
                <div class="profile-row-label">Role</div>
                <div class="profile-row-value" id="profileRole">—</div>
            </div>
            <div class="profile-row">
                <div class="profile-row-icon">🏢</div>
                <div class="profile-row-label">Department</div>
                <div class="profile-row-value" id="profileDepartment">—</div>
            </div>
            <div class="profile-row">
                <div class="profile-row-icon">🟢</div>
                <div class="profile-row-label">Status</div>
                <div class="profile-row-value" id="profileStatus">—</div>
            </div>
            <div class="profile-row">
                <div class="profile-row-icon">🕐</div>
                <div class="profile-row-label">Last Activity</div>
                <div class="profile-row-value" id="profileLastActivity">—</div>
            </div>
        </div>

        <div class="profile-permissions">
            <div class="profile-permissions-title">🔒 Permissions</div>
            <div class="profile-permissions-list" id="profilePermissionsList"></div>
        </div>

        <div class="modal-buttons profile-buttons">
            <button type="button" class="edit-modal-btn" onclick="editMyProfile()">✎ Edit Profile</button>
            <button type="button" class="delete-modal-btn" id="profileDeleteBtn" onclick="openDeleteMyAccount()">🗑 Delete Account</button>
        </div>
    </div>
</div>

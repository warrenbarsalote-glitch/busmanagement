<!-- VIEW LOG -->
<div class="modal" id="viewLogModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2>View Log Entry</h2>
            <button onclick="closeViewLogModal()">×</button>
        </div>
        <div class="form-group">
            <label>Log ID</label>
            <input type="text" id="viewLogId" readonly>
        </div>
        <div class="form-group">
            <label>User ID</label>
            <input type="text" id="viewLogUserId" readonly>
        </div>
        <div class="form-group">
            <label>User</label>
            <input type="text" id="viewLogUser" readonly>
        </div>
        <div class="form-group">
            <label>Action</label>
            <input type="text" id="viewLogAction" readonly>
        </div>
        <div class="form-group">
            <label>Module</label>
            <input type="text" id="viewLogModule" readonly>
        </div>
        <div class="form-group">
            <label>Details</label>
            <input type="text" id="viewLogDetails" readonly>
        </div>
        <div class="form-group">
            <label>Target</label>
            <input type="text" id="viewLogTarget" readonly>
        </div>
        <div class="form-group">
            <label>Date</label>
            <input type="text" id="viewLogDate" readonly>
        </div>
        <div class="form-group">
            <label>Time</label>
            <input type="text" id="viewLogTime" readonly>
        </div>
        <div class="modal-buttons">
            <button type="button" class="cancel-btn" onclick="closeViewLogModal()">Close</button>
        </div>
    </div>
</div>

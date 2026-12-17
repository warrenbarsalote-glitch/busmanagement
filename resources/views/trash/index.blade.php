@extends('layouts.app')

@section('content')
<div id="trashView" class="view" style="display:none;">

    <div id="trashNoAccess" class="no-access" style="display:none;">
        <div class="no-access-icon">🔒</div>
        <h2>Sorry, you don't have permission to access this page.</h2>
        <p>Please contact your administrator if you believe this is a mistake.</p>
    </div>

    <div id="trashContent">

        <header class="header">
            <div>
                <h1>Trash</h1>
                <p>Restore or permanently delete items</p>
            </div>
            <div class="header-actions">
                <button class="empty-trash-btn" onclick="emptyTrash()">
                    🗑 Empty Trash
                </button>
            </div>
        </header>

        <section class="stats trash-stats">
            <div class="stat-card">
                <div class="stat-icon trash-icon">🗑</div>
                <p>Total in Trash</p>
                <h2 id="trashTotalCount">0</h2>
                <span class="stat-sub">Total deleted items</span>
            </div>
            <div class="stat-card">
                <div class="stat-icon trash-users-icon">👥</div>
                <p>Users</p>
                <h2 id="trashUserCount">0</h2>
                <span class="stat-sub">Deleted users</span>
            </div>
            <div class="stat-card">
                <div class="stat-icon trash-roles-icon">🛡</div>
                <p>Roles</p>
                <h2 id="trashRoleCount">0</h2>
                <span class="stat-sub">Deleted roles</span>
            </div>
            <div class="stat-card">
                <div class="stat-icon trash-depts-icon">🏢</div>
                <p>Departments</p>
                <h2 id="trashDeptCount">0</h2>
                <span class="stat-sub">Deleted departments</span>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🔐</div>
                <p>Permissions</p>
                <h2 id="trashPermissionCount">0</h2>
                <span class="stat-sub">Deleted permissions</span>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🚌</div>
                <p>Buses</p>
                <h2 id="trashBusCount">0</h2>
                <span class="stat-sub">Deleted buses</span>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🛣️</div>
                <p>Routes</p>
                <h2 id="trashRouteCount">0</h2>
                <span class="stat-sub">Deleted routes</span>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🗓️</div>
                <p>Schedules</p>
                <h2 id="trashScheduleCount">0</h2>
                <span class="stat-sub">Deleted schedules</span>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🎫</div>
                <p>Reservations</p>
                <h2 id="trashReservationCount">0</h2>
                <span class="stat-sub">Deleted reservations</span>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🧑‍✈️</div>
                <p>Drivers</p>
                <h2 id="trashDriverCount">0</h2>
                <span class="stat-sub">Deleted drivers</span>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📋</div>
                <p>Activity Logs</p>
                <h2 id="trashActivityLogCount">0</h2>
                <span class="stat-sub">Deleted activity logs</span>
            </div>
        </section>

        <section class="users-card">
            <div class="trash-controls">
                <h2 class="trash-title">Deleted Items</h2>
                <div class="logs-search trash-search">
                    <span>⌕</span>
                    <input type="text" id="trashSearchInput" placeholder="Search deleted items...">
                </div>
                <div class="trash-type-filter">
                    <span class="filter-icon">▼</span>
                    <select id="trashTypeFilter" class="logs-select">
                        <option value="All Types">All Types</option>
                        <option value="User">User</option>
                        <option value="Role">Role</option>
                        <option value="Department">Department</option>
                        <option value="Permission">Permission</option>
                        <option value="Bus">Bus</option>
                        <option value="Route">Route</option>
                        <option value="Schedule">Schedule</option>
                        <option value="Reservation">Reservation</option>
                        <option value="Driver">Driver</option>
                        <option value="Activity Log">Activity Log</option>
                    </select>
                </div>
            </div>

            <div class="table-wrapper">
                <table class="trash-table">
                    <thead>
                        <tr>
                            <th class="col-type">Type</th>
                            <th class="col-name">Name</th>
                            <th class="col-by">Deleted By</th>
                            <th class="col-at">Deleted At</th>
                            <th class="col-actions">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="trashTableBody"></tbody>
                </table>
            </div>

            <div class="logs-footer">
                <span id="trashCount">Showing 0 - 0 of 0 items</span>
                <div class="logs-footer-right">
                    <div class="logs-pagination">
                        <button disabled>‹</button>
                        <button class="active">1</button>
                        <button>›</button>
                    </div>
                </div>
            </div>
        </section>

    </div>
    <!-- /trashContent -->

</div>
<!-- ============ /TRASH VIEW ============ -->

@include('partials.modals.confirm-modal')
@endsection

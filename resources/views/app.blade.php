<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>User Management</title>

    <link rel="stylesheet" href="{{ asset('css/style.css') }}">
    <link rel="stylesheet" href="{{ asset('css/user.css') }}">
    <link rel="stylesheet" href="{{ asset('css/bus.css') }}">
    <link rel="stylesheet" href="{{ asset('css/light-mode.css') }}">
    <link rel="stylesheet" href="{{ asset('css/login.css') }}">
</head>
<body>

<div class="notification-container" id="notificationContainer"></div>


<button class="mobile-menu-btn" id="mobileMenuBtn" onclick="toggleMobileSidebar()">☰</button>
<div class="sidebar-overlay" id="sidebarOverlay" onclick="toggleMobileSidebar()"></div>

<div class="dashboard">

    <aside class="sidebar" id="appSidebar">
    <div class="logo">
        <div class="logo-box">L</div>
        <span>BOOKING</span>
    </div>
   <nav>
<!-- Main Dashboard (standalone) -->
<a href="#" class="nav-item" data-permission="main_view_dashboard"
   onclick="showView('main_dashboard'); return false;">
    <span>🏠</span>Main Dashboard
</a>

<!-- User Management (collapsible parent) -->
<div class="nav-group" id="userMgmtGroup">
    <a href="#" class="nav-item nav-parent" onclick="toggleUserMgmt(event); return false;">
        <span>♙</span>User Management
        <span class="nav-arrow" id="userMgmtArrow">▼</span>
    </a>
    
        <!-- ... rest of user management links -->
        <div class="nav-submenu" id="userMgmtSubmenu">
            <a href="#" class="nav-item nav-sub active" data-permission="view_dashboard"
               onclick="showView('dashboard'); return false;">
                <span>⌂</span>Dashboard
            </a>
            <a href="#" class="nav-item nav-sub" data-permission="view_users,create_users,edit_users,delete_users"
               onclick="showView('users'); return false;">
                <span>♙</span>Users
            </a>
            <a href="#" class="nav-item nav-sub" data-permission="view_departments"
               onclick="showView('departments'); return false;">
                <span>🏢</span>Departments
            </a>
            <a href="#" class="nav-item nav-sub" data-permission="view_logs"
               onclick="showView('logs'); return false;">
                <span>📋</span>Activity Logs
            </a>
        </div>
    </div>

    <!-- Bus Management (collapsible parent) -->
    <div class="nav-group" id="busMgmtGroup">
        <a href="#" class="nav-item nav-parent" onclick="toggleBusMgmt(event); return false;">
            <span>🚌</span>Bus Management
            <span class="nav-arrow" id="busMgmtArrow">▼</span>
        </a>
        <div class="nav-submenu" id="busMgmtSubmenu">
            <a href="#" class="nav-item nav-sub" data-permission="view_bus"
               onclick="showView('bus_dashboard'); return false;">
                <span>🚌</span>Dashboard
            </a>
            <a href="#" class="nav-item nav-sub" data-permission="view_buses,manage_bus"
               onclick="showView('bus_list'); return false;">
                <span>🚌</span>Buses
            </a>
            <a href="#" class="nav-item nav-sub" data-permission="view_drivers,manage_drivers"
               onclick="showView('bus_drivers'); return false;">
                <span>🧑‍✈️</span>Drivers
            </a>
            <a href="#" class="nav-item nav-sub" data-permission="view_assignments,manage_assignments"
               onclick="showView('bus_assign'); return false;">
                <span>📅</span>Assignments
            </a>
            <a href="#" class="nav-item nav-sub" data-permission="view_routes,manage_routes"
               onclick="showView('bus_routes'); return false;">
                <span>🛣</span>Routes
            </a>
            <a href="#" class="nav-item nav-sub" data-permission="view_schedules,manage_schedules"
               onclick="showView('bus_schedules'); return false;">
                <span>🕐</span>Schedules
            </a>
            <a href="#" class="nav-item nav-sub" data-permission="view_seatmap,manage_seats"
               onclick="showView('bus_seatmap'); return false;">
                <span>💺</span>Seat Map
            </a>
            <a href="#" class="nav-item nav-sub" data-permission="view_reservations,manage_bookings,manage_tickets,ticket_clerk"
               onclick="showView('bus_reservations'); return false;">
                <span>🎫</span>Reservations
            </a>
            <a href="#" class="nav-item nav-sub" data-permission="view_passengers"
               onclick="showView('bus_passengers'); return false;">
                <span>👤</span>Passengers
            </a>
            <a href="#" class="nav-item nav-sub" data-permission="view_reports,view_bus_reports,view_booking_reports,view_revenue_reports"
               onclick="showView('bus_reports'); return false;">
                <span>📊</span>Reports
            </a>
        </div>
    </div>

    <!-- Trash (standalone) -->
    <a href="#" class="nav-item trash-nav" data-permission="view_trash"
       onclick="showView('trash'); return false;">
        <span>🗑</span>Trash
    </a>

    <!-- Settings (standalone) -->
<a href="#" class="nav-item" data-permission="manage_settings"
   onclick="showView('settings'); return false;">
    <span>⚙</span>Settings
</a>
</nav>

<div class="sidebar-user">
    <div class="sidebar-user-info" onclick="openMyProfile()" style="cursor:pointer;">
        <div class="sidebar-user-avatar" id="sidebarAvatar">U</div>
        <div class="sidebar-user-text">
            <strong id="sidebarName">User</strong>
            <span id="sidebarEmail">user@email.com</span>
        </div>
    </div>

    <form method="POST" action="{{ route('logout') }}" style="margin:0;">
        @csrf
        <button class="logout-btn" type="submit">
            <span>⎋</span> Log Out
        </button>
    </form>
</div>
</aside>

    <main class="main-content">
<!-- ============ MAIN DASHBOARD VIEW (NEW) ============ -->
<div id="mainDashboardView" class="view" style="display:none;">
    <div id="mainDashboardNoAccess" class="no-access" style="display:none;">
        <div class="no-access-icon">🔒</div>
        <h2>Sorry, you don't have permission to access this page.</h2>
    </div>

    <div id="mainDashboardContent">
        <header class="header">
            <div>
                <h1>Main Dashboard</h1>
                <p>Combined overview of Users and Bus Booking</p>
            </div>
        </header>

        <!-- User Stats -->
        <h3 style="font-size: 12px; color: #aaa; margin-bottom: 10px;">User Management</h3>
        <section class="stats dashboard-stats" style="margin-bottom: 20px;">
            <div class="stat-card">
                <div class="stat-icon users-icon">👤</div>
                <p>Total Users</p>
                <h2 id="mainDashTotalUsers">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-icon active-icon">✓</div>
                <p>Active Users</p>
                <h2 id="mainDashActiveUsers">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-icon dept-icon">🏢</div>
                <p>Departments</p>
                <h2 id="mainDashDepartments">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-icon roles-icon">🛡</div>
                <p>Roles</p>
                <h2 id="mainDashRoles">0</h2>
            </div>
        </section>

        <!-- Bus Stats -->
        <h3 style="font-size: 12px; color: #aaa; margin-bottom: 10px;">Bus Management</h3>
        <section class="stats dashboard-stats">
            <div class="stat-card">
                <div class="stat-icon users-icon">🚌</div>
                <p>Total Buses</p>
                <h2 id="mainDashTotalBuses">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-icon roles-icon">📅</div>
                <p>Scheduled Trips</p>
                <h2 id="mainDashScheduledTrips">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-icon verified-icon">🎫</div>
                <p>Total Reservations</p>
                <h2 id="mainDashTotalReservations">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-icon inactive-icon">₱</div>
                <p>Total Revenue</p>
                <h2 id="mainDashRevenue">₱0</h2>
            </div>
        </section>

        <!-- Combined Activity -->
        <section class="activity-card" style="margin-top: 20px;">
            <h2 style="margin-bottom:14px;">Recent System Activity</h2>
            <div id="mainDashActivityList" class="activity-list"></div>
        </section>
    </div>
</div>
<!-- ============ /MAIN DASHBOARD VIEW ============ -->

<!-- ============ DASHBOARD VIEW ============ -->
        <!-- ============ DASHBOARD VIEW ============ -->
        <div id="dashboardView" class="view">

            <div id="dashboardNoAccess" class="no-access" style="display:none;">
                <div class="no-access-icon">🔒</div>
                <h2>Sorry, you don't have permission to access this page.</h2>
                <p>Please contact your administrator if you believe this is a mistake.</p>
            </div>

            <div id="dashboardContent">

                <header class="header">
                    <div>
                        <h1>Dashboard</h1>
                        <p>Overview of your system</p>
                    </div>
                </header>

                <section class="stats dashboard-stats" id="dashboardStats">
                    <div class="stat-card">
                        <div class="stat-icon users-icon">👤</div>
                        <p>Total Users</p>
                        <h2 id="dashTotalUsers">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon active-icon">✓</div>
                        <p>Active Users</p>
                        <h2 id="dashActiveUsers">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon inactive-icon">•</div>
                        <p>Inactive Users</p>
                        <h2 id="dashInactiveUsers">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon roles-icon">🛡</div>
                        <p>Roles</p>
                        <h2 id="dashRoles">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon dept-icon">🏢</div>
                        <p>Departments</p>
                        <h2 id="dashDepartments">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon super-icon">⚡</div>
                        <p>Super Admins</p>
                        <h2 id="dashSuperAdmins">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon verified-icon">✔</div>
                        <p>Verified</p>
                        <h2 id="dashVerified">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon protected-icon">🔒</div>
                        <p>Protected</p>
                        <h2 id="dashProtected">0</h2>
                    </div>
                </section>

                <section class="activity-card">
                    <h2 style="margin-bottom:14px;">Recent Activity</h2>
                    <div id="activityList" class="activity-list"></div>
                    <div class="pagination" style="margin-top:13px;">
                        <button id="activityPrevButton" onclick="activityPreviousPage()" disabled>&lt;</button>
                        <button id="activityNextButton" onclick="activityNextPage()">&gt;</button>
                    </div>
                </section>

            </div>
            <!-- /dashboardContent -->

        </div>
        <!-- ============ /DASHBOARD VIEW ============ -->
        <!-- ============ USER MANAGEMENT VIEW ============ -->
<div id="usersView" class="view" style="display:none;">

    <div id="usersNoAccess" class="no-access" style="display:none;">
        <div class="no-access-icon">🔒</div>
        <h2>Sorry, you don't have permission to access this page.</h2>
        <p>Please contact your administrator if you believe this is a mistake.</p>
    </div>

    <div id="usersContent">

        <header class="header">
            <div>
                <h1>User Management</h1>
                <p>Manage system users and their access</p>
            </div>

            <div class="header-actions">
    <button class="add-management-btn" onclick="openPermissionModal()">
        + Add Permission
    </button>
    <button class="add-management-btn" onclick="openRoleModal()">
        + Add Role
    </button>
    <button class="add-user-btn" onclick="openAddModal()">
        + Add New User
    </button>
</div>
        </header>

        <section class="stats">
            <div class="stat-card">
                <div class="stat-icon users-icon">👤</div>
                <div class="three-dots">•••</div>
                <p>Total Users</p>
                <h2 id="totalUsers">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-icon active-icon">✓</div>
                <div class="three-dots">•••</div>
                <p>Total Active</p>
                <h2 id="totalActive">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-icon inactive-icon">•</div>
                <div class="three-dots">•••</div>
                <p>Total Inactive</p>
                <h2 id="totalInactive">0</h2>
            </div>
        </section>

        <section class="users-card">

            <div class="users-title">
                <h2>Users</h2>
                <p>View and manage all registered users</p>
            </div>

            <div class="table-controls">
                <div class="search-box">
                    <span>⌕</span>
                    <input type="text" id="searchInput" placeholder="Search users...">
                </div>
                <div class="role-filter">
                    <label>Show:</label>
                    <select id="roleFilter">
                        <option value="All Roles">All Roles</option>
                    </select>
                </div>
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Department</th>
                            <th>Role</th>
                            <th>Permissions</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="userTableBody"></tbody>
                </table>
            </div>

            <div class="pagination">
                <button id="previousButton" onclick="previousPage()" disabled>&lt;</button>
                <button id="nextButton" onclick="nextPage()">&gt;</button>
            </div>

        </section>

    </div>
    <!-- /usersContent -->

</div>
<!-- ============ /USER MANAGEMENT VIEW ============ -->

<!-- ============ DEPARTMENTS VIEW ============ -->
<div id="departmentsView" class="view" style="display:none;">

    <div id="departmentsNoAccess" class="no-access" style="display:none;">
        <div class="no-access-icon">🔒</div>
        <h2>Sorry, you don't have permission to access this page.</h2>
        <p>Please contact your administrator if you believe this is a mistake.</p>
    </div>

    <div id="departmentsContent">

        <header class="header">
            <div>
                <h1>Departments</h1>
                <p>Manage departments and assign users</p>
            </div>
            <div class="header-actions">
                <button class="add-user-btn" onclick="openDepartmentModal()">
                    + Add Department
                </button>
            </div>
        </header>

        <section class="stats">
            <div class="stat-card">
                <div class="stat-icon dept-icon">🏢</div>
                <div class="three-dots">•••</div>
                <p>Total Departments</p>
                <h2 id="totalDepartments">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-icon users-icon">👤</div>
                <div class="three-dots">•••</div>
                <p>Assigned Users</p>
                <h2 id="totalAssignedUsers">0</h2>
            </div>
            <div class="stat-card">
                <div class="stat-icon inactive-icon">•</div>
                <div class="three-dots">•••</div>
                <p>Unassigned Users</p>
                <h2 id="totalUnassignedUsers">0</h2>
            </div>
        </section>

        <section class="users-card">

            <div class="users-title">
                <h2>Departments</h2>
                <p>View and manage all departments</p>
            </div>

            <div class="table-controls">
                <div class="search-box">
                    <span>⌕</span>
                    <input type="text" id="deptSearchInput" placeholder="Search departments...">
                </div>
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Description</th>
                            <th>Users</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="departmentTableBody"></tbody>
                </table>
            </div>

            <div class="pagination">
                <button id="deptPreviousButton" onclick="deptPreviousPage()" disabled>&lt;</button>
                <button id="deptNextButton" onclick="deptNextPage()">&gt;</button>
            </div>

        </section>

    </div>
    <!-- /departmentsContent -->

</div>
<!-- ============ /DEPARTMENTS VIEW ============ -->
                <!-- ============ ACTIVITY LOGS VIEW ============ -->
        <div id="logsView" class="view" style="display:none;">

            <div id="logsNoAccess" class="no-access" style="display:none;">
                <div class="no-access-icon">🔒</div>
                <h2>Sorry, you don't have permission to access this page.</h2>
                <p>Please contact your administrator if you believe this is a mistake.</p>
            </div>

            <div id="logsContent">

                <header class="header">
                    <div>
                        <h1>Activity Logs</h1>
                        <p>View and track system activities and user actions</p>
                    </div>
                </header>

                <section class="logs-filters">
                    <div class="logs-search">
                        <span>⌕</span>
                        <input type="text" id="logsSearchInput" placeholder="Search logs...">
                    </div>
                    <select class="logs-select" id="logsActionFilter">
                        <option value="All Actions">All Actions</option>
                    </select>
                    <select class="logs-select" id="logsUserFilter">
                        <option value="All Users">All Users</option>
                    </select>
                    <select class="logs-select" id="logsModuleFilter">
                        <option value="All Modules">All Modules</option>
                    </select>
                   <select class="logs-select" id="logsTimeRange" style="min-width:130px;">
    <option value="recent">Recent</option>
    <option value="pastday">Past Day</option>
    <option value="last3days">Last 3 Days</option>
    <option value="lastweek">Last Week</option>
    <option value="lastmonth">Last Month</option>
    <option value="alltime">All Time</option>
</select>
                    <button class="logs-refresh-btn" onclick="renderLogs();">
                        ↻ Refresh
                    </button>
                </section>

                <section class="users-card">
                    <div class="table-wrapper">
                        <table class="logs-table">
                            <thead>
                                <tr>
                                    <th class="col-num">#</th>
                                    <th class="col-user">User</th>
                                    <th class="col-action">Action</th>
                                    <th class="col-module">Module</th>
                                    <th class="col-details">Details</th>
                                    <th class="col-time">Date &amp; Time</th>
                                    <th class="col-menu">Action</th>
                                </tr>
                            </thead>
                            <tbody id="logsTableBody"></tbody>
                        </table>
                    </div>

                    <div class="logs-footer">
                        <span id="logsCount">Showing 0 - 0 of 0 logs</span>
                        <div class="logs-footer-right">
                            <div class="logs-pagination" id="logsPagination"></div>
                            <button class="clear-all-logs-btn" id="clearAllLogsBtn" onclick="openClearRangeModal()">
                                Clear All
                            </button>
                        </div>
                    </div>
                </section>

            </div>
            <!-- /logsContent -->

        </div>
        <!-- ============ /ACTIVITY LOGS VIEW ============ -->

        <!-- ============ TRASH VIEW ============ -->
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
                        <div class="three-dots">•••</div>
                        <p>Total in Trash</p>
                        <h2 id="trashTotalCount">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon users-icon">👥</div>
                        <div class="three-dots">•••</div>
                        <p>Users</p>
                        <h2 id="trashUserCount">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon roles-icon">🛡</div>
                        <div class="three-dots">•••</div>
                        <p>Roles</p>
                        <h2 id="trashRoleCount">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon dept-icon">🏢</div>
                        <div class="three-dots">•••</div>
                        <p>Departments</p>
                        <h2 id="trashDeptCount">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🔐</div>
                        <div class="three-dots">•••</div>
                        <p>Permissions</p>
                        <h2 id="trashPermissionCount">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🚌</div>
                        <div class="three-dots">•••</div>
                        <p>Buses</p>
                        <h2 id="trashBusCount">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🛣️</div>
                        <div class="three-dots">•••</div>
                        <p>Routes</p>
                        <h2 id="trashRouteCount">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🗓️</div>
                        <div class="three-dots">•••</div>
                        <p>Schedules</p>
                        <h2 id="trashScheduleCount">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🎫</div>
                        <div class="three-dots">•••</div>
                        <p>Reservations</p>
                        <h2 id="trashReservationCount">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🧑‍✈️</div>
                        <div class="three-dots">•••</div>
                        <p>Drivers</p>
                        <h2 id="trashDriverCount">0</h2>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">📋</div>
                        <div class="three-dots">•••</div>
                        <p>Activity Logs</p>
                        <h2 id="trashActivityLogCount">0</h2>
                    </div>
                </section>

                <section class="users-card">
                    <div class="users-title">
                        <h2>Deleted Items</h2>
                        <p>Restore or permanently delete items</p>
                    </div>

                    <div class="table-controls">
                        <div class="search-box">
                            <span>⌕</span>
                            <input type="text" id="trashSearchInput" placeholder="Search deleted items...">
                        </div>
                        <div class="role-filter">
                            <label>Show:</label>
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
                        <table>
                            <thead>
                                <tr>
                                    <th>Type</th>
                                    <th>Name</th>
                                    <th>Deleted By</th>
                                    <th>Deleted At</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="trashTableBody"></tbody>
                        </table>
                    </div>

                    <div class="logs-footer">
                        <span id="trashCount">Showing 0 - 0 of 0 items</span>
                    </div>
                </section>

            </div>
            <!-- /trashContent -->

        </div>
        <!-- ============ /TRASH VIEW ============ -->

        <!-- ============ BUS DASHBOARD ============ -->
        <div id="busDashboardView" class="view" style="display:none;">
            <header class="header">
                <div>
                    <h1>Bus Dashboard</h1>
                    <p>Overview of buses, trips and reservations</p>
                </div>
            </header>
            <section class="stats dashboard-stats">
                <div class="stat-card">
                    <div class="stat-icon users-icon">🚌</div>
                    <p>Total Buses</p>
                    <h2 id="dashTotalBuses">0</h2>
                </div>
                <div class="stat-card">
                    <div class="stat-icon active-icon">✓</div>
                    <p>Available Buses</p>
                    <h2 id="dashAvailableBuses">0</h2>
                </div>
                <div class="stat-card">
                    <div class="stat-icon roles-icon">📅</div>
                    <p>Scheduled Trips</p>
                    <h2 id="dashScheduledTrips">0</h2>
                </div>
                <div class="stat-card">
                    <div class="stat-icon verified-icon">🎫</div>
                    <p>Total Reservations</p>
                    <h2 id="dashTotalReservations">0</h2>
                </div>
            </section>
            <section class="users-card">
                <div class="users-title">
                    <h2>Recent Schedules</h2>
                    <p>Latest scheduled trips</p>
                </div>
                <div id="dashRecentSchedules" class="activity-list"></div>
            </section>
        </div>

        <!-- ============ BUSES ============ -->
        <div id="busListView" class="view" style="display:none;">
            <header class="header">
                <div>
                    <h1>Buses</h1>
                    <p>Manage fleet buses</p>
                </div>
                <div class="header-actions">
                    <button class="add-management-btn" onclick="openClearDateModal()">🗑 Delete All for Date</button>
                    <button class="add-user-btn" onclick="openBusModal()">+ Add Bus</button>
                </div>
            </header>
            <section class="stats">
                <div class="stat-card">
                    <div class="stat-icon users-icon">🚌</div>
                    <div class="three-dots">•••</div>
                    <p>Total Buses</p>
                    <h2 id="totalBusesCount">0</h2>
                </div>
                <div class="stat-card">
                    <div class="stat-icon active-icon">✓</div>
                    <div class="three-dots">•••</div>
                    <p>Available</p>
                    <h2 id="availableBusesCount">0</h2>
                </div>
                <div class="stat-card">
                    <div class="stat-icon inactive-icon">•</div>
                    <div class="three-dots">•••</div>
                    <p>In Service</p>
                    <h2 id="inServiceBusesCount">0</h2>
                </div>
            </section>
            <section class="users-card">
                <div class="users-title">
                    <h2>Bus Fleet</h2>
                    <p>View and manage all buses</p>
                </div>
                <div class="table-controls">
                    <div class="search-box">
                        <span>⌕</span>
                        <input type="text" id="busSearchInput" placeholder="Search buses...">
                    </div>
                </div>
                <div class="table-wrapper">
                    <table>
    <thead>
        <tr>
            <th>Plate</th>
            <th>Model</th>
            <th>Type</th>
            <th>Status</th>
            <th>Action</th>
        </tr>
    </thead>
    <tbody id="busTableBody"></tbody>
</table>
                </div>
            </section>
        </div>

        <!-- ============ DRIVERS ============ -->
        <div id="busDriversView" class="view" style="display:none;">
          <header class="header">
    <div>
        <h1>Crew</h1>
        <p>Assign users as drivers or conductors</p>
    </div>
    <div class="header-actions">
        <button class="add-user-btn" onclick="openDriverModal()">+ Add Crew</button>
    </div>
</header>
<section class="stats">
    <div class="stat-card">
        <div class="stat-icon users-icon">🧑‍✈️</div>
        <div class="three-dots">•••</div>
        <p>Total Crew</p>
        <h2 id="totalDriversCount">0</h2>
    </div>
</section>
<section class="users-card">
    <div class="users-title">
        <h2>Crew Assignments</h2>
        <p>Drivers and conductors per bus</p>
    </div>
    <div class="table-controls">
        <div class="search-box">
            <span>⌕</span>
            <input type="text" id="driverSearchInput" placeholder="Search crew...">
        </div>
    </div>
    <div class="table-wrapper">
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody id="driverTableBody"></tbody>
        </table>
    </div>
</section>
        </div>

 <!-- ============ ASSIGNMENTS ============ -->
<div id="busAssignView" class="view" style="display:none;">
    <header class="header">
        <div>
            <h1>Assignments</h1>
            <p>Assign bus + date + time + destination + driver</p>
        </div>
        <div class="header-actions">
            <button class="add-user-btn" onclick="openAssignModal()">+ Add Assignment</button>
        </div>
    </header>
    <section class="stats">
        <div class="stat-card">
            <div class="stat-icon roles-icon">📅</div>
            <div class="three-dots">•••</div>
            <p>Total Assignments</p>
            <h2 id="totalAssignmentsCount">0</h2>
        </div>
    </section>
    <section class="users-card">
        <div class="users-title">
            <h2>Trip Assignments</h2>
            <p>Each assignment auto-generates 28 seats</p>
        </div>
        <div class="table-controls">
            <div class="search-box">
                <span>⌕</span>
                <input type="text" id="assignSearchInput" placeholder="Search assignments...">
            </div>
        </div>
        <div class="table-wrapper">
          <table>
    <thead>
        <tr>
            <th>Bus</th>
            <th>Date</th>
            <th>Departure</th>
            <th>Destination</th>
            <th>Driver</th>
            <th>Conductor</th>
            <th>Fare / Seats</th>
            <th>Action</th>
        </tr>
    </thead>
    <tbody id="assignTableBody"></tbody>
</table>
        </div>
    </section>
</div>
<!-- ============ /ASSIGNMENTS ============ -->
        <!-- ============ ROUTES ============ -->
        <div id="busRoutesView" class="view" style="display:none;">
            <header class="header">
                <div>
                    <h1>Routes</h1>
                    <p>Manage origin–destination routes</p>
                </div>
                <div class="header-actions">
                    <button class="add-user-btn" onclick="openRouteModal()">+ Add Route</button>
                </div>
            </header>
            <section class="stats">
                <div class="stat-card">
                    <div class="stat-icon dept-icon">🛣</div>
                    <div class="three-dots">•••</div>
                    <p>Total Routes</p>
                    <h2 id="totalRoutesCount">0</h2>
                </div>
            </section>
            <section class="users-card">
                <div class="users-title">
                    <h2>Routes</h2>
                    <p>View and manage all routes</p>
                </div>
                <div class="table-controls">
                    <div class="search-box">
                        <span>⌕</span>
                        <input type="text" id="routeSearchInput" placeholder="Search routes...">
                    </div>
                </div>
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Origin</th>
                                <th>Destination</th>
                                <th>Distance</th>
                                <th>Duration</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="routeTableBody"></tbody>
                    </table>
                </div>
            </section>
        </div>

        <!-- ============ SCHEDULES ============ -->
        <div id="busSchedulesView" class="view" style="display:none;">
            <header class="header">
                <div>
                    <h1>Schedules</h1>
                    <p>All scheduled trips</p>
                </div>
            </header>
            <section class="stats">
                <div class="stat-card">
                    <div class="stat-icon roles-icon">🕐</div>
                    <div class="three-dots">•••</div>
                    <p>Total Schedules</p>
                    <h2 id="totalSchedulesCount">0</h2>
                </div>
            </section>
            <section class="users-card">
                <div class="users-title">
                    <h2>Schedules</h2>
                    <p>Date, time, destination, driver and fare</p>
                </div>
                <div class="table-controls">
                    <div class="search-box">
                        <span>⌕</span>
                        <input type="text" id="scheduleSearchInput" placeholder="Search schedules...">
                    </div>
                </div>
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Departure</th>
                                <th>Destination</th>
                                <th>Bus</th>
                                <th>Driver</th>
                                <th>Fare</th>
                                <th>Booked</th>
                            </tr>
                        </thead>
                        <tbody id="scheduleTableBody"></tbody>
                    </table>
                </div>
            </section>
        </div>

        <!-- ============ SEAT MAP ============ -->
        <div id="busSeatsView" class="view" style="display:none;">
            <header class="header">
                <div>
                    <h1>Seat Map</h1>
                    <p>View and book seats by date and destination</p>
                </div>
            </header>
            <div class="bus-filters">
                <input type="date" id="seatDateFilter">
                <select id="seatDestFilter">
                    <option value="">All Destinations</option>
                </select>
                <button class="logs-refresh-btn" onclick="renderSeatMap()" style="height:34px;background:#111;color:#ccc;border:1px solid #292929;border-radius:6px;padding:0 14px;font-size:10px;cursor:pointer;">↻ Refresh</button>
            </div>
            <div id="seatMapContainer"></div>
        </div>

        <!-- ============ RESERVATIONS ============ -->
        <div id="busReservationsView" class="view" style="display:none;">
            <header class="header">
                <div>
                    <h1>Reservations</h1>
                    <p>Book, unbook and print tickets</p>
                </div>
                <div class="header-actions">
                    <button class="add-user-btn" onclick="openReservationModal()">+ New Reservation</button>
                </div>
            </header>
            <section class="stats">
                <div class="stat-card">
                    <div class="stat-icon users-icon">🎫</div>
                    <div class="three-dots">•••</div>
                    <p>Total</p>
                    <h2 id="totalReservationsCount">0</h2>
                </div>
                <div class="stat-card">
                    <div class="stat-icon active-icon">✓</div>
                    <div class="three-dots">•••</div>
                    <p>Confirmed</p>
                    <h2 id="confirmedReservationsCount">0</h2>
                </div>
                <div class="stat-card">
                    <div class="stat-icon inactive-icon">•</div>
                    <div class="three-dots">•••</div>
                    <p>Pending</p>
                    <h2 id="pendingReservationsCount">0</h2>
                </div>
            </section>
            <section class="users-card">
                <div class="users-title">
                    <h2>Reservations</h2>
                    <p>All bookings</p>
                </div>
                <div class="table-controls">
                    <div class="search-box">
                        <span>⌕</span>
                        <input type="text" id="reservationSearchInput" placeholder="Search reservations...">
                    </div>
                </div>
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Passenger</th>
                                <th>Mobile</th>
                                <th>Bus</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Seat</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="reservationTableBody"></tbody>
                    </table>
                </div>
            </section>
        </div>

        <!-- ============ PASSENGERS ============ -->
                <div id="busPassengersView" class="view" style="display:none;">
            <header class="header">
                <div>
                    <h1>Passengers</h1>
                    <p>Read-only list of booked passengers</p>
                </div>
            </header>
            <section class="stats">
                <div class="stat-card">
                    <div class="stat-icon users-icon">👤</div>
                    <div class="three-dots">•••</div>
                    <p>Total Passengers</p>
                    <h2 id="totalPassengersCount">0</h2>
                </div>
            </section>
            <section class="users-card">
                <div class="users-title">
                    <h2>Passengers</h2>
                    <p>From confirmed and pending reservations</p>
                </div>
                <div class="table-controls">
                    <div class="search-box">
                        <span>⌕</span>
                        <input type="text" id="passengerSearchInput" placeholder="Search passengers...">
                    </div>
                </div>
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Mobile</th>
                                <th>Bus</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Seat</th>
                                <th>Draft Off</th>
                            </tr>
                        </thead>
                        <tbody id="passengerTableBody"></tbody>
                    </table>
                </div>
            </section>
        </div>

        <!-- ============ REPORTS ============ -->
        <div id="busReportsView" class="view" style="display:none;">
            <header class="header">
                <div>
                    <h1>Reports</h1>
                    <p>Booking summary and revenue</p>
                </div>
            </header>
            <section class="stats report-grid">
                <div class="stat-card">
                    <div class="stat-icon active-icon">✓</div>
                    <p>Confirmed</p>
                    <h2 id="reportConfirmed">0</h2>
                </div>
                <div class="stat-card">
                    <div class="stat-icon inactive-icon">✕</div>
                    <p>Cancelled</p>
                    <h2 id="reportCancelled">0</h2>
                </div>
                <div class="stat-card">
                    <div class="stat-icon roles-icon">⏳</div>
                    <p>Pending</p>
                    <h2 id="reportPending">0</h2>
                </div>
                <div class="stat-card">
                    <div class="stat-icon verified-icon">₱</div>
                    <p>Revenue</p>
                    <h2 id="reportRevenue">₱0</h2>
                </div>
                <div class="stat-card">
                    <div class="stat-icon users-icon">👤</div>
                    <p>Unique Passengers</p>
                    <h2 id="reportUniquePassengers">0</h2>
                </div>
                <div class="stat-card">
                    <div class="stat-icon protected-icon">🎫</div>
                    <p>Total Bookings</p>
                    <h2 id="reportTotalBookings">0</h2>
                </div>
            </section>
            <section class="users-card">
                <div class="users-title">
                    <h2>Per-Trip Summary</h2>
                    <p>Bookings and revenue by schedule</p>
                </div>
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Destination</th>
                                <th>Bus</th>
                                <th>Booked</th>
                                <th>Revenue</th>
                            </tr>
                        </thead>
                        <tbody id="reportTableBody"></tbody>
                    </table>
                </div>
            </section>
        </div>
<!-- ============ SETTINGS VIEW ============ -->
<div id="settingsView" class="view" style="display:none;">
    <header class="header">
        <div>
            <h1>Settings</h1>
            <p>Manage your app preferences</p>
        </div>
    </header>
    
    <section class="users-card" style="max-width: 500px;">
        <div class="users-title">
            <h2>Appearance</h2>
            <p>Customize how the system looks to you</p>
        </div>
        
        <div style="display:flex; justify-content:space-between; align-items:center; padding: 16px 0; border-top: 1px solid #1c1c1c; margin-top: 16px;">
            <div>
                <strong style="font-size: 12px; display: block; margin-bottom: 4px;" class="settings-label">Theme Mode</strong>
<span style="font-size: 10px;" class="settings-desc">Switch between light and dark mode</span>  </div>
            <button class="theme-toggle-btn" id="themeToggleBtn" onclick="toggleTheme()" style="width: auto; padding: 0 16px; margin: 0;">
                <span id="themeIcon">🌙</span> <span id="themeText">Dark Mode</span>
            </button>
        </div>
    </section>
</div>
<!-- ============ /SETTINGS VIEW ============ -->
    </main>
</div>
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

<!-- ADD / EDIT USER -->
<div class="modal" id="userModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="modalTitle">Add New User</h2>
            <button onclick="closeModal()">×</button>
        </div>
        <form id="userForm">
            <input type="hidden" id="userId">
            <div class="edit-avatar-wrap">
                <div id="editProfileAvatar">MD</div>
            </div>
            <div class="form-group">
                <label>Name</label>
                <input type="text" id="name" placeholder="Enter name" required>
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="email" placeholder="Enter email" required>
                <div id="emailSuggestion" class="email-suggestion" onclick="applyEmailSuggestion()"></div>
            </div>
            <div class="form-group">
                <label>Select roles</label>
                <select id="role" required></select>
            </div>
            <div class="form-group">
                <label>Department</label>
                <select id="department">
                    <option value="">— Unassigned —</option>
                </select>
            </div>
            <div class="form-group" id="verifiedGroup" style="display:none;">
                <label>Verified</label>
                <select id="verified">
                    <option value="false">Not Verified</option>
                    <option value="true">Verified ✅</option>
                </select>
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" id="password" placeholder="Enter password">
            </div>
            <div class="form-group">
                <label>Confirm Password</label>
                <input type="password" id="confirmPassword" placeholder="Confirm password">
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
            <div class="selected" id="selectedCount">Selected: 0 permissions</div>
        </div>
        <div class="modal-buttons">
            <button type="button" class="cancel-btn" onclick="closeRoleModal()">Cancel</button>
            <button type="button" class="delete-modal-btn" id="deleteRoleButton" onclick="deleteRole()" disabled>Delete Role</button>
            <button type="button" class="save-btn" id="roleSaveButton" onclick="saveRole()">Create Role</button>
        </div>
    </div>
</div>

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

<!-- DELETE CONFIRMATION -->
<div class="modal" id="confirmModal">
    <div class="modal-content delete-content">
        <div class="warning-icon">!</div>
        <h2 id="confirmTitle">Confirm Delete</h2>
        <p id="confirmMessage">Are you sure?</p>
        <div class="modal-buttons">
            <button type="button" class="cancel-btn" onclick="closeConfirm()">Cancel</button>
            <button type="button" class="confirm-delete-btn" onclick="confirmDelete()">Delete</button>
        </div>
    </div>
</div>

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

<!-- BUS MODAL -->
<div class="modal" id="busModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="busModalTitle">Add Bus</h2>
            <button onclick="closeBusModal()">×</button>
        </div>
        <form id="busForm">
            <input type="hidden" id="busId">
            <div class="form-group">
                <label>Plate Number</label>
                <input type="text" id="busPlate" placeholder="e.g. ABC-1234" required>
            </div>
            <div class="form-group">
                <label>Model</label>
                <input type="text" id="busModel" placeholder="e.g. Mercedes Sprinter" required>
            </div>
            <div class="form-group">
                <label>Type</label>
                <select id="busType" required>
                    <option value="Aircon">Aircon</option>
                    <option value="Non-Aircon">Non-Aircon</option>
                </select>
            </div>
            <div class="form-group">
                <label>Status</label>
                <select id="busStatus" required>
                    <option value="Available">Available</option>
                    <option value="Maintenance">Maintenance</option>
                </select>
            </div>
            <div class="form-group" id="busScheduleInfoGroup" style="display:none;">
                <label>Current Schedule</label>
                <div id="busScheduleInfo" class="bus-schedule-info"></div>
            </div>
            <div class="modal-buttons">
                <button type="button" class="cancel-btn" onclick="closeBusModal()">Cancel</button>
                <button type="submit" class="save-btn">Save Bus</button>
            </div>
        </form>
    </div>
</div>
<!-- CREW MODAL -->
<div class="modal" id="driverModal">
    <div class="modal-content" style="width:440px;">
        <div class="modal-header">
            <h2 id="driverModalTitle">Add Crew</h2>
            <button onclick="closeDriverModal()">×</button>
        </div>
        <div class="form-group">
            <label>Driver</label>
            <div id="driverListBox" class="crew-list-box">
                <div class="no-users" style="padding:20px;">
                    <strong>Loading drivers…</strong>
                </div>
            </div>
        </div>
        <div class="form-group">
            <label>Conductor</label>
            <div id="conductorListBox" class="crew-list-box">
                <div class="no-users" style="padding:20px;">
                    <strong>Loading conductors…</strong>
                </div>
            </div>
        </div>
        <div class="modal-buttons">
            <button type="button" class="cancel-btn" onclick="closeDriverModal()">Cancel</button>
            <button type="button" class="save-btn" onclick="saveDrivers()">Save Crew</button>
        </div>
    </div>
</div>

<!-- ASSIGN MODAL -->
<div class="modal" id="assignModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="assignModalTitle">Add Assignment</h2>
            <button onclick="closeAssignModal()">×</button>
        </div>
        <form id="assignForm">
            <input type="hidden" id="assignId">
            <div class="form-group">
                <label>Bus</label>
                <select id="assignBus" required></select>
            </div>
            <div class="form-group">
                <label>Date</label>
                <input type="date" id="assignDate" required>
            </div>
            <div class="form-group">
                <label>Departure Time</label>
                <select id="assignTime" required>
                    <option value="9:00 am">9:00 am</option>
                    <option value="11:00 am">11:00 am</option>
                    <option value="1:00 pm">1:00 pm</option>
                    <option value="3:00 pm">3:00 pm</option>
                    <option value="6:00 pm">6:00 pm</option>
                    <option value="9:00 pm">9:00 pm</option>
                    <option value="1:00 am">1:00 am</option>
                </select>
            </div>
       <div class="form-group">
    <label>Destination</label>
    <select id="assignDest" required></select>
</div>
         <div class="form-group">
    <label>Driver</label>
    <select id="assignDriver"></select>
</div>
<div class="form-group">
    <label>Conductor</label>
    <select id="assignConductor"></select>
</div>
<div class="form-group">
    <label>Fare</label>
    <input type="number" id="assignFare" min="0" step="0.01" value="350" required>
</div>
            <div class="modal-buttons">
                <button type="button" class="cancel-btn" onclick="closeAssignModal()">Cancel</button>
                <button type="submit" class="save-btn">Save Assignment</button>
            </div>
        </form>
    </div>
</div>

<!-- ROUTE MODAL -->
<div class="modal" id="routeModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="routeModalTitle">Add Route</h2>
            <button onclick="closeRouteModal()">×</button>
        </div>
        <form id="routeForm">
            <input type="hidden" id="routeId">
            <div class="form-group">
                <label>Origin</label>
                <input type="text" id="routeOrigin" placeholder="e.g. Davao" required>
            </div>
            <div class="form-group">
                <label>Destination</label>
                <input type="text" id="routeDestination" placeholder="e.g. Gensan" required>
            </div>
            <div class="form-group">
                <label>Distance (km)</label>
                <input type="number" id="routeDistance" min="1" step="0.1" required>
            </div>
            <div class="form-group">
                <label>Estimated Duration (minutes)</label>
                <input type="number" id="routeDuration" min="1" required>
            </div>
            <div class="modal-buttons">
                <button type="button" class="cancel-btn" onclick="closeRouteModal()">Cancel</button>
                <button type="submit" class="save-btn">Save Route</button>
            </div>
        </form>
    </div>
</div>

<!-- RESERVATION MODAL -->
<div class="modal" id="reservationModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="reservationModalTitle">New Reservation</h2>
            <button onclick="closeReservationModal()">×</button>
        </div>
        <form id="reservationForm">
            <input type="hidden" id="reservationId">
            <div class="form-group">
                <label>Passenger Name</label>
                <input type="text" id="resPassengerName" required>
            </div>
            <div class="form-group">
                <label>Passenger Mobile</label>
                <input type="text" id="resPassengerContact" required>
            </div>
            <div class="form-group">
                <label>Schedule</label>
                <select id="resSchedule" required onchange="loadAvailableSeats()"></select>
            </div>
            <div class="form-group">
                <label>Seat</label>
                <select id="resSeat" required></select>
            </div>
            <div class="form-group">
                <label>Draft Off (Pickup Point)</label>
                <input type="text" id="resDraftOff" placeholder="e.g. Gensan Terminal">
            </div>
            <div class="form-group">
                <label>Amount</label>
                <input type="number" id="resAmount" min="0" step="0.01" placeholder="e.g. 350">
            </div>
            <div class="form-group">
                <label>Status</label>
                <select id="resStatus" required>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Pending">Pending</option>
                    <option value="Cancelled">Cancelled</option>
                </select>
            </div>
            <div class="modal-buttons">
                <button type="button" class="cancel-btn" onclick="closeReservationModal()">Cancel</button>
                <button type="submit" class="save-btn">Save Reservation</button>
            </div>
        </form>
    </div>
</div>
<!-- CREW DETAIL MODAL -->
<div class="modal" id="crewDetailModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2>Crew Details</h2>
            <button onclick="closeCrewDetailModal()">×</button>
        </div>
        <div class="crew-detail-header">
            <div class="crew-detail-avatar" id="crewDetailAvatar">A</div>
            <div class="crew-detail-header-info">
                <strong id="crewDetailName">—</strong>
                <span id="crewDetailRole">—</span>
            </div>
        </div>
        <div class="modal-buttons">
            <button type="button" class="cancel-btn" onclick="closeCrewDetailModal()">Close</button>
        </div>
    </div>
</div>

<!-- CLEAR DATE MODAL -->
<div class="modal" id="clearDateModal">
    <div class="modal-content">
        <div class="modal-header">
            <h2>Delete All Data for Date</h2>
            <button onclick="closeClearDateModal()">×</button>
        </div>
        <div class="form-group">
            <label>Select Date</label>
            <input type="date" id="clearDateInput">
        </div>
        <p style="color:#777;font-size:10px;line-height:1.6;margin-bottom:12px;">
            This will delete ALL seats, bookings, schedules and driver assignments for the selected date. You will be asked twice to confirm.
        </p>
        <div class="modal-buttons">
            <button type="button" class="cancel-btn" onclick="closeClearDateModal()">Cancel</button>
            <button type="button" class="confirm-delete-btn" onclick="clearDataForDate(document.getElementById('clearDateInput').value)">Delete All</button>
        </div>
    </div>
</div>

<div id="printArea"></div>
<script src="{{ asset('js/shared.js') }}"></script>
<script src="{{ asset('js/user-storage.js') }}"></script>
<script src="{{ asset('js/user-permissions.js') }}"></script>
<script src="{{ asset('js/user-list.js') }}"></script>
<script src="{{ asset('js/user-departments.js') }}"></script>
<script src="{{ asset('js/user-logs.js') }}"></script>
<script src="{{ asset('js/user-roles.js') }}"></script>
<script src="{{ asset('js/user-profile.js') }}"></script>
<script src="{{ asset('js/user-confirm.js') }}"></script>
<script src="{{ asset('js/trash.js') }}"></script>
<script src="{{ asset('js/bus-storage.js') }}"></script>
<script src="{{ asset('js/bus-dashboard.js') }}"></script>
<script src="{{ asset('js/bus-list.js') }}"></script>
<script src="{{ asset('js/bus-drivers.js') }}"></script>
<script src="{{ asset('js/bus-assign.js') }}"></script>
<script src="{{ asset('js/bus-routes.js') }}"></script>
<script src="{{ asset('js/bus-schedules.js') }}"></script>
<script src="{{ asset('js/bus-seats.js') }}"></script>
<script src="{{ asset('js/bus-reservations.js') }}"></script>
<script src="{{ asset('js/bus-passengers.js') }}"></script>
<script src="{{ asset('js/bus-reports.js') }}"></script>
<script src="{{ asset('js/bus-ticket.js') }}"></script>
<script src="{{ asset('js/bus-clear.js') }}"></script>
<script src="{{ asset('js/script.js') }}"></script>
</body>
</html>
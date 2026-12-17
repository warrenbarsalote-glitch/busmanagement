@extends('layouts.app')

@section('content')

<!-- ============ MAIN DASHBOARD VIEW ============ -->
<div id="mainDashboardView" class="view" style="display:none;">
    <header class="header">
        <div>
            <h1>Main Dashboard</h1>
            <p>Combined overview of Users and Bus Booking</p>
        </div>
    </header>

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
    </section>
</div>
<!-- ============ /MAIN DASHBOARD VIEW ============ -->


<!-- ============ REGULAR DASHBOARD VIEW ============ -->
<div id="dashboardView" class="view">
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
<!-- ============ /REGULAR DASHBOARD VIEW ============ -->

@endsection
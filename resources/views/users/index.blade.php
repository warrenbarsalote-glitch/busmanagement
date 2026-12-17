@extends('layouts.app')

@section('content')
<div id="usersView" class="view">
    <header class="header">
        <div>
            <h1>User Management</h1>
            <p>Manage system users and their access</p>
        </div>
        <div class="header-actions">
            <button class="add-management-btn" onclick="openPermissionModal()">+ Add Permission</button>
            <button class="add-management-btn" onclick="openRoleModal()">+ Add Role</button>
            <button class="add-user-btn" onclick="openAddModal()">+ Add New User</button>
        </div>
    </header>

    <section class="stats">
        <div class="stat-card">
            <div class="stat-icon users-icon">👤</div>
            <p>Total Users</p>
            <h2 id="totalUsers">0</h2>
        </div>
        <div class="stat-card">
            <div class="stat-icon active-icon">✓</div>
            <p>Total Active</p>
            <h2 id="totalActive">0</h2>
        </div>
        <div class="stat-card">
            <div class="stat-icon inactive-icon">•</div>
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

    <!-- Modals for User Management -->
    @include('partials.modals.user-modal')
    @include('partials.modals.view-user-modal')
    @include('partials.modals.permission-modal')
    @include('partials.modals.role-modal')
    @include('partials.modals.confirm-modal')
    @include('partials.modals.profile-modal')
</div>
@endsection
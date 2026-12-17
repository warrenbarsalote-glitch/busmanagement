@extends('layouts.app')

@section('content')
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

@include('partials.modals.department-modal')
@include('partials.modals.view-department-modal')
@include('partials.modals.confirm-modal')
@endsection

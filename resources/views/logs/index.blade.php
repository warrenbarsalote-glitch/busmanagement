@extends('layouts.app')

@section('content')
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

@include('partials.modals.view-log-modal')
@include('partials.modals.confirm-modal')
@endsection

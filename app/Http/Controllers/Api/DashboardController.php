<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Department;
use App\Models\ActivityLog;
use Spatie\Permission\Models\Role;

class DashboardController extends Controller
{
    public function stats()
    {
        return response()->json([
            'totalUsers' => User::count(),
            'activeUsers' => User::where('status', 'Active')->count(),
            'inactiveUsers' => User::where('status', 'Inactive')->count(),
            'roles' => Role::count(),
            'departments' => Department::count(),
            'superAdmins' => User::role('super_admin')->count(),
            'verified' => User::where('verified', true)->count(),
            'protected' => User::where('is_protected', true)->count(),
        ]);
    }

    public function activity()
    {
        return ActivityLog::orderBy('created_at', 'desc')->take(15)->get();
    }
}
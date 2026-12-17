<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        // Fetch users from MySQL and format them for the JS frontend
        $users = User::with('roles')->get()->map(function ($user) {
            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'department' => $user->department ?? 'Unassigned',
                'status' => $user->status,
                'verified' => (bool) $user->verified,
                'is_protected' => (bool) $user->is_protected,
                'role' => $user->getRoleNames()->first() ?? 'User',
            ];
        });

        return response()->json($users);
    }
}
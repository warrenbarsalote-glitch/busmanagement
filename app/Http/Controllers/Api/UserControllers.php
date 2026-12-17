<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
public function index()
{
    return response()->json(User::orderBy('is_protected', 'desc')->orderBy('name')->get());
}
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'required|exists:roles,name',
            'department' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
            'verified' => 'boolean',
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'department' => $data['department'],
            'status' => $data['status'],
            'verified' => $data['verified'] ?? false,
        ]);

        $user->assignRole($data['role']);

        return response()->json($user->fresh(), 201);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'email', Rule::unique('users')->ignore($user->id)],
            'password' => 'nullable|string|min:6',
            'role' => 'required|exists:roles,name',
            'department' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
            'verified' => 'boolean',
        ]);

        $user->update([
            'name' => $data['name'],
            'email' => $data['email'],
            'department' => $data['department'],
            'status' => $data['status'],
            'verified' => $data['verified'] ?? false,
        ]);

        if (!empty($data['password'])) {
            $user->update(['password' => Hash::make($data['password'])]);
        }

        if (!$user->isProtected()) {
            $user->syncRoles([$data['role']]);
        }

        return response()->json($user->fresh());
    }

    public function destroy($id)
    {
        $user = User::findOrFail($id);
        if ($user->is_protected) abort(403);
        $user->delete();
        return response()->json(['message' => 'User moved to trash']);
    }
}
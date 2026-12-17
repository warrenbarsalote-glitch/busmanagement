<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse { $user = $request->user(); return response()->json(['user' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email, 'role' => $user->role, 'department' => $user->department, 'status' => $user->status, 'verified' => (bool) $user->verified, 'is_protected' => (bool) $user->is_protected, 'permissions' => $user->permissions], 'permissions' => $user->permissions]); }
    public function update(Request $request): JsonResponse { $user = $request->user(); $data = $request->validate(['name' => ['sometimes', 'required', 'string'], 'email' => ['sometimes', 'required', 'email', Rule::unique('users', 'email')->ignore($user->id)], 'password' => ['nullable', 'string', 'min:6']]); if (! empty($data['password'])) $data['password'] = Hash::make($data['password']); else unset($data['password']); $user->update($data); logActivity(['action' => 'Updated', 'module' => 'User Management', 'details' => 'Updated user details', 'target' => $user->name]); return response()->json($user->fresh()); }
    public function destroy(Request $request): JsonResponse { $user = $request->user(); if ($user->isProtected()) abort(403); $name = $user->name; $user->delete(); logActivity(['action' => 'Deleted', 'module' => 'User Management', 'details' => 'Moved user to trash', 'target' => $name]); auth()->logout(); return response()->json(['message' => 'Profile moved to trash.']); }
}

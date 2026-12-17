<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $actor = $request->user();
        abort_unless(
            $actor->isProtectedUser()
                || $actor->isSuperAdminRole()
                || $actor->can('view_users')
                || $actor->can('create_users')
                || $actor->can('edit_users')
                || $actor->can('delete_users'),
            403
        );

        return response()->json(
            User::query()->with('roles')->orderBy('name')->get()->map(
                fn (User $user): array => $this->userPayload($user)
            )
        );
    }

    public function store(Request $request): JsonResponse
    {
        $actor = $request->user();
        abort_unless(
            $actor->isProtectedUser()
                || $actor->isSuperAdminRole()
                || ($actor->verified && $actor->can('create_users')),
            403
        );

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:6'],
            'role' => ['required', 'string', 'exists:roles,name'],
            'department' => ['nullable', 'string', Rule::exists('departments', 'name')->whereNull('deleted_at')],
            'status' => ['required', Rule::in(['Active', 'Inactive'])],
            'verified' => ['sometimes', 'boolean'],
        ]);

        $role = Role::query()->where('name', $validated['role'])->where('guard_name', 'web')->firstOrFail();
        $this->authorizeSuperAdminAssignment($actor, $role);

        $user = DB::transaction(function () use ($validated, $role, $actor): User {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'department' => $validated['department'] ?? null,
                'status' => $validated['status'],
                'active' => $validated['status'] === 'Active',
                'verified' => $actor->isProtectedUser() && ($validated['verified'] ?? false),
            ]);
            $user->assignRole($role);

            return $user->load('roles');
        });

        ActivityLog::record('Created', 'User Management', 'Created a new user', $user->name);

        return response()->json([
            'message' => 'User created successfully.',
            'user' => $this->userPayload($user),
        ], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $actor = $request->user();
        $isSelf = $actor->is($user);

        abort_unless(
            $isSelf
                ? ($actor->isProtectedUser() || $actor->can('edit_profile'))
                : ($actor->isProtectedUser()
                    || $actor->isSuperAdminRole()
                    || ($actor->verified && $actor->can('edit_users'))),
            403
        );

        abort_if($user->isProtectedUser() && ! $actor->isProtectedUser(), 403, 'This user is protected.');
        abort_if(
            $user->verified && ! $actor->isProtectedUser() && ! $actor->isSuperAdminUser(),
            403,
            'This verified user can only be edited by an administrator.'
        );

        $canEditRole = $actor->isProtectedUser()
            || ($isSelf ? $actor->can('edit_role_profile') : $actor->can('edit_users'));
        $canEditStatus = $actor->isProtectedUser()
            || ($isSelf ? $actor->can('edit_status_profile') : $actor->can('edit_status'));
        $canEditPassword = $actor->isProtectedUser() || $actor->can('edit_password');
        $canEditVerified = $actor->isProtectedUser();

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'role' => ['sometimes', 'required', 'string', 'exists:roles,name'],
            'department' => ['sometimes', 'nullable', 'string', Rule::exists('departments', 'name')->whereNull('deleted_at')],
            'status' => ['sometimes', 'required', Rule::in(['Active', 'Inactive'])],
            'password' => ['sometimes', 'nullable', 'string', 'min:6'],
            'verified' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('role', $validated) && ! $canEditRole && $validated['role'] !== $user->getRoleNames()->first()) {
            abort(403, 'You do not have permission to change this role.');
        }

        if (array_key_exists('status', $validated) && ! $canEditStatus && $validated['status'] !== $user->status) {
            abort(403, 'You do not have permission to change this status.');
        }

        if (! empty($validated['password']) && ! $canEditPassword) {
            abort(403, 'You do not have permission to change passwords.');
        }

        if (array_key_exists('verified', $validated) && ! $canEditVerified
            && (bool) $validated['verified'] !== (bool) $user->verified) {
            abort(403, 'Only the protected administrator can change verification status.');
        }

        $role = array_key_exists('role', $validated)
            ? Role::query()->where('name', $validated['role'])->where('guard_name', 'web')->firstOrFail()
            : null;
        if ($role !== null && $canEditRole) {
            $this->authorizeSuperAdminAssignment($actor, $role);
        }

        DB::transaction(function () use ($canEditStatus, $canEditVerified, $role, $validated, $user): void {
            foreach (['name', 'email', 'department'] as $field) {
                if (array_key_exists($field, $validated)) {
                    $user->{$field} = $validated[$field];
                }
            }

            if ($canEditStatus && array_key_exists('status', $validated)) {
                $user->status = $validated['status'];
                $user->active = $validated['status'] === 'Active';
            }

            if ($canEditVerified && array_key_exists('verified', $validated)) {
                $user->verified = $validated['verified'];
            }

            if (! empty($validated['password'])) {
                $user->password = Hash::make($validated['password']);
            }

            if ($user->isProtectedUser()) {
                $user->status = 'Active';
                $user->active = true;
                $user->verified = true;
            }

            $user->save();

            if ($role !== null && $canEditRole && ! $user->isProtectedUser()) {
                $user->syncRoles([$role]);
            }
        });

        $user->refresh()->load('roles');
        ActivityLog::record('Updated', 'User Management', 'Updated user details', $user->name);

        return response()->json([
            'message' => 'User updated successfully.',
            'user' => $this->userPayload($user),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        $actor = $request->user();
        $isSelf = $actor->is($user);

        abort_unless(
            $isSelf
                ? ($actor->isProtectedUser() || $actor->can('delete_profile'))
                : ($actor->isProtectedUser()
                    || $actor->isSuperAdminRole()
                    || ($actor->verified && $actor->can('delete_users'))),
            403
        );

        abort_if($user->isProtectedUser(), 403, 'This user is protected.');
        abort_if(
            $user->verified && ! $actor->isProtectedUser(),
            403,
            'Only the protected administrator can delete a verified user.'
        );

        if ($user->isSuperAdminRole()) {
            $administratorCount = User::role('super_admin')->count();
            abort_if($administratorCount <= 1, 403, 'You cannot delete the last administrator account.');
        }

        $user->deleted_by_id = $actor->id;
        $user->save();
        $user->delete();

        ActivityLog::record('Deleted', 'User Management', 'Moved user to trash', $user->name);

        if ($isSelf) {
            auth()->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json(['message' => 'User moved to trash.']);
    }

    private function authorizeSuperAdminAssignment(User $actor, Role $role): void
    {
        if ($role->isSuperAdminRole()
            && ! $actor->isProtectedUser()
            && ! $actor->isSuperAdminUser()) {
            abort(403, 'Only the protected user or a verified super_admin can assign the super_admin role.');
        }
    }

    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'department' => $user->department,
            'status' => $user->status,
            'active' => (bool) $user->active,
            'verified' => (bool) $user->verified,
            'is_protected' => $user->isProtectedUser(),
            'role' => $user->getRoleNames()->first() ?? 'User',
        ];
    }
}

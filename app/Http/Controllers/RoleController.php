<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Permission;
use App\Models\PermissionBundle;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class RoleController extends Controller
{
    public function index(Request $request)
    {
        $actor = $request->user();
        abort_unless(
            $actor->isProtectedUser()
                || $actor->isSuperAdminRole()
                || $actor->can('view_roles')
                || $actor->can('view_users')
                || $actor->can('create_roles')
                || $actor->can('edit_roles')
                || $actor->can('delete_roles')
                || $actor->can('create_permission')
                || $actor->can('edit_permission')
                || $actor->can('delete_permission')
                || $actor->can('create_users')
                || $actor->can('edit_users')
                || $actor->can('delete_users'),
            403
        );

        $roles = Role::with(['permissions', 'permissionBundles'])->get()->map(function ($role) {
            $assignedBundles = $role->permissionBundles
                ->where('is_system', false)
                ->where('name', '!=', 'super_admin');
            $bundledPermissionNames = $assignedBundles
                ->flatMap(fn (PermissionBundle $bundle): array => $bundle->permissions ?? []);

            return [
                'id' => $role->id,
                'name' => $role->name,
                'guard_name' => $role->guard_name,
                'permissions' => $role->permissions->pluck('name')->toArray(),
                'permission_bundles' => $assignedBundles->pluck('name')->all(),
                'assigned_permission_bundles' => $assignedBundles->map(fn (PermissionBundle $bundle): array => [
                    'name' => $bundle->name,
                    'label' => $bundle->label,
                    'permissions' => $bundle->permissions,
                    'is_system' => $bundle->is_system,
                ])->all(),
                'direct_permissions' => $role->permissions
                    ->pluck('name')
                    ->diff($bundledPermissionNames)
                    ->sort()
                    ->values()
                    ->all(),
            ];
        });

        $permissions = PermissionBundle::query()
            ->where('is_system', false)
            ->where('name', '!=', 'super_admin')
            ->get()
            ->map(function ($bundle) {
                return [
                    'id' => $bundle->id,
                    'name' => $bundle->name,
                    'label' => $bundle->label,
                    'permissions' => $bundle->permissions,
                ];
            });

        return response()->json([
            'roles' => $roles,
            'permissions' => $permissions,
            'rolePermissions' => Permission::query()
                ->where('guard_name', 'web')
                ->orderBy('name')
                ->get(['id', 'name', 'guard_name']),
        ]);
    }

    public function store(Request $request)
    {
        $actor = $request->user();
        abort_unless(
            $actor->isProtectedUser()
                || $actor->isSuperAdminRole()
                || ($actor->verified && $actor->can('create_roles')),
            403
        );

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('roles', 'name')
                    ->where('guard_name', 'web')
                    ->whereNull('deleted_at'),
            ],
            'guard_name' => ['sometimes', Rule::in(['web'])],
            'permissions' => ['sometimes', 'array'],
            'permissions.*' => [
                'string',
                Rule::exists('permissions', 'name')
                    ->where('guard_name', 'web')
                    ->whereNull('deleted_at'),
            ],
            'permission_bundles' => ['sometimes', 'array'],
            'permission_bundles.*' => [
                'string',
                Rule::exists('permission_bundles', 'name')->whereNull('deleted_at'),
            ],
        ]);

        if (strtolower($validated['name']) === 'super_admin') {
            return response()->json(['message' => 'The super_admin role is reserved.'], 422);
        }

        if ($this->requestsSuperAdmin($validated)
            && ! $this->canGrantSuperAdmin($actor)) {
            return response()->json(['message' => 'You cannot grant the super_admin permission.'], 403);
        }

        $role = DB::transaction(function () use ($validated, $actor): Role {
            $role = Role::withTrashed()
                ->where('name', $validated['name'])
                ->where('guard_name', $validated['guard_name'] ?? 'web')
                ->lockForUpdate()
                ->first();

            if ($role?->trashed()) {
                abort_unless($actor->isProtectedUser() || $actor->can('restore_trash'), 403);
                $role->deleted_by_id = null;
                $role->restore();
            } else {
                $role = new Role([
                    'name' => $validated['name'],
                    'guard_name' => $validated['guard_name'] ?? 'web',
                ]);
                $role->save();
            }

            if (array_key_exists('permission_bundles', $validated)) {
                $bundles = PermissionBundle::query()
                    ->whereIn('name', $validated['permission_bundles'])
                    ->get();
                $role->permissionBundles()->sync($bundles->modelKeys());
                $role->load('permissionBundles');
                $role->syncPermissionsFromBundles($validated['permissions'] ?? []);
            } else {
                $role->syncPermissions($validated['permissions'] ?? []);
            }

            $role->load(['permissions', 'permissionBundles']);

            return $role;
        });

        $restored = ! $role->wasRecentlyCreated;
        ActivityLog::record(
            $restored ? 'Restored' : 'Created',
            'Roles',
            $restored ? 'Restored and updated role' : 'Created role',
            $role->name
        );

        return response()->json([
            'message' => $restored ? 'Deleted role restored and updated successfully' : 'Role created successfully',
            'role' => $this->rolePayload($role),
        ], $restored ? 200 : 201);
    }

    public function update(Request $request, Role $role)
    {
        $actor = $request->user();
        abort_unless(
            $actor->isProtectedUser()
                || ($actor->verified && ($actor->isSuperAdminUser() || $actor->can('edit_roles'))),
            403
        );

        if (strtolower($role->name) === 'super_admin') {
            return response()->json(['message' => 'The super_admin role cannot be edited.'], 403);
        }

        $validated = $request->validate([
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('roles', 'name')
                    ->ignore($role->id)
                    ->where('guard_name', $role->guard_name),
            ],
            'permissions' => ['sometimes', 'array'],
            'permissions.*' => [
                'string',
                Rule::exists('permissions', 'name')
                    ->where('guard_name', $role->guard_name)
                    ->whereNull('deleted_at'),
            ],
            'permission_bundles' => ['sometimes', 'array'],
            'permission_bundles.*' => [
                'string',
                Rule::exists('permission_bundles', 'name')->whereNull('deleted_at'),
            ],
        ]);

        if (strtolower($validated['name'] ?? '') === 'super_admin') {
            return response()->json(['message' => 'The super_admin role is reserved.'], 422);
        }

        if ($this->requestsSuperAdmin($validated)
            && ! $this->canGrantSuperAdmin($actor)) {
            return response()->json(['message' => 'You cannot grant the super_admin permission.'], 403);
        }

        DB::transaction(function () use ($role, $validated): void {
            if (array_key_exists('name', $validated)) {
                $role->name = $validated['name'];
                $role->save();
            }

            if (array_key_exists('permission_bundles', $validated)) {
                $bundles = PermissionBundle::query()
                    ->whereIn('name', $validated['permission_bundles'])
                    ->get();
                $role->permissionBundles()->sync($bundles->modelKeys());
                $role->load('permissionBundles');
                $role->syncPermissionsFromBundles($validated['permissions'] ?? []);
            } elseif (array_key_exists('permissions', $validated)) {
                $role->permissionBundles()->sync([]);
                $role->syncPermissions($validated['permissions']);
            }
        });

        $role->refresh()->load(['permissions', 'permissionBundles']);
        ActivityLog::record('Updated', 'Roles', 'Updated role', $role->name);

        return response()->json([
            'message' => 'Role updated successfully',
            'role' => $this->rolePayload($role),
        ]);
    }

    public function destroy(Request $request, Role $role)
    {
        $actor = $request->user();
        abort_unless(
            $actor->isProtectedUser()
                || ($actor->verified && ($actor->isSuperAdminUser() || $actor->can('delete_roles'))),
            403
        );

        if (strtolower($role->name) === 'super_admin') {
            return response()->json(['message' => 'The super_admin role cannot be deleted.'], 403);
        }

        $role->deleted_by_id = $actor->id;
        $role->delete();
        ActivityLog::record('Deleted', 'Roles', 'Deleted role', $role->name);

        return response()->json(['message' => 'Role moved to trash']);
    }

    private function rolePayload(Role $role): array
    {
        $assignedBundles = $role->permissionBundles
            ->where('is_system', false)
            ->where('name', '!=', 'super_admin');

        return [
            'id' => $role->id,
            'name' => $role->name,
            'guard_name' => $role->guard_name,
            'permissions' => $role->permissions->pluck('name')->all(),
            'permission_bundles' => $assignedBundles->pluck('name')->all(),
            'assigned_permission_bundles' => $assignedBundles->map(fn (PermissionBundle $bundle): array => [
                'name' => $bundle->name,
                'label' => $bundle->label,
                'permissions' => $bundle->permissions,
                'is_system' => $bundle->is_system,
            ])->all(),
            'direct_permissions' => $role->permissions
                ->pluck('name')
                ->diff($assignedBundles->flatMap(
                    fn (PermissionBundle $bundle): array => $bundle->permissions ?? []
                ))
                ->sort()
                ->values()
                ->all(),
        ];
    }

    private function canGrantSuperAdmin(User $actor): bool
    {
        return $actor->isProtectedUser() || ($actor->verified && $actor->isSuperAdminUser());
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function requestsSuperAdmin(array $validated): bool
    {
        if (in_array('super_admin', $validated['permissions'] ?? [], true)
            || in_array('super_admin', $validated['permission_bundles'] ?? [], true)) {
            return true;
        }

        return PermissionBundle::query()
            ->whereIn('name', $validated['permission_bundles'] ?? [])
            ->whereJsonContains('permissions', 'super_admin')
            ->exists();
    }
}

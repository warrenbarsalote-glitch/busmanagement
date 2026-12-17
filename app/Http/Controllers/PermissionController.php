<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Permission;
use App\Models\PermissionBundle;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PermissionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $actor = $request->user();
        abort_unless(
            $actor->isProtectedUser()
                || $actor->isSuperAdminRole()
                || $actor->can('view_roles')
                || $actor->can('create_permission')
                || $actor->can('edit_permission')
                || $actor->can('delete_permission'),
            403
        );

        $bundles = PermissionBundle::query()
            ->where('is_system', false)
            ->where('name', '!=', 'super_admin')
            ->orderBy('name')
            ->get()
            ->map(fn (PermissionBundle $bundle): array => [
                'id' => $bundle->id,
                'name' => $bundle->name,
                'permissions' => $bundle->permissions ?? [],
            ]);

        return response()->json($bundles->values());
    }

    public function store(Request $request): JsonResponse
    {
        $actor = $request->user();
        $this->authorizePermissionChange($actor, 'create_permission');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('permission_bundles', 'name')],
            'permissions' => ['required', 'array', 'min:1'],
            'permissions.*' => [
                'string',
                Rule::exists('permissions', 'name')
                    ->where('guard_name', 'web')
                    ->whereNull('deleted_at'),
            ],
        ]);

        if (strtolower($validated['name']) === 'super_admin') {
            return response()->json(['message' => 'The super_admin permission is reserved.'], 422);
        }

        $bundle = PermissionBundle::create([
            'name' => $validated['name'],
            'label' => $validated['name'],
            'permissions' => array_values(array_unique($validated['permissions'])),
            'is_system' => false,
        ]);

        ActivityLog::record('Created', 'Permissions', 'Created permission bundle', $bundle->name);

        return response()->json([
            'message' => 'Permission created successfully.',
            'data' => $bundle,
        ], 201);
    }

    public function update(Request $request, PermissionBundle $permissionBundle): JsonResponse
    {
        $this->authorizePermissionChange($request->user(), 'edit_permission');

        if (strtolower($permissionBundle->name) === 'super_admin'
            || str_starts_with($permissionBundle->name, 'legacy_role_')) {
            return response()->json(['message' => 'This system permission bundle cannot be edited.'], 403);
        }

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('permission_bundles', 'name')->ignore($permissionBundle->id),
            ],
            'permissions' => ['required', 'array', 'min:1'],
            'permissions.*' => [
                'string',
                Rule::exists('permissions', 'name')
                    ->where('guard_name', 'web')
                    ->whereNull('deleted_at'),
            ],
        ]);

        $roles = $permissionBundle->roles()->get();

        $permissionBundle->update([
            'name' => $validated['name'],
            'label' => $validated['name'],
            'permissions' => array_values(array_unique($validated['permissions'])),
        ]);

        $roles->each(fn (Role $role) => $role->load('permissionBundles')->syncPermissionsFromBundles());

        ActivityLog::record('Updated', 'Permissions', 'Updated permission bundle', $permissionBundle->name);

        return response()->json([
            'message' => 'Permission updated successfully.',
            'data' => $permissionBundle->fresh(),
        ]);
    }

    public function destroy(Request $request, PermissionBundle $permissionBundle): JsonResponse
    {
        $this->authorizePermissionChange($request->user(), 'delete_permission');

        if (strtolower($permissionBundle->name) === 'super_admin'
            || str_starts_with($permissionBundle->name, 'legacy_role_')) {
            return response()->json(['message' => 'This system permission bundle is locked.'], 403);
        }

        $roles = $permissionBundle->roles()->get();
        $permissionBundle->deleted_by_id = $request->user()->id;
        $permissionBundle->save();
        $permissionBundle->delete();

        $roles->each(fn (Role $role) => $role->load('permissionBundles')->syncPermissionsFromBundles());

        ActivityLog::record('Deleted', 'Permissions', 'Moved permission to trash', $permissionBundle->name);

        return response()->json(['message' => 'Permission moved to trash.']);
    }

    private function authorizePermissionChange(User $actor, string $permission): void
    {
        abort_unless(
            $actor->isProtectedUser()
                || $actor->isSuperAdminUser()
                || ($actor->verified && $actor->can($permission)),
            403
        );
    }
}

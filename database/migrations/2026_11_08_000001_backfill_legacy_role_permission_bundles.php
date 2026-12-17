<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $roleTable = config('permission.table_names.roles', 'roles');
        $permissionTable = config('permission.table_names.permissions', 'permissions');
        $roleHasPermissionsTable = config('permission.table_names.role_has_permissions', 'role_has_permissions');

        DB::table($roleTable)
            ->whereNotExists(function ($query) use ($roleTable): void {
                $query->selectRaw('1')
                    ->from('permission_bundle_role')
                    ->whereColumn('permission_bundle_role.role_id', "{$roleTable}.id");
            })
            ->orderBy('id')
            ->eachById(function (object $role) use ($permissionTable, $roleHasPermissionsTable): void {
                if (strtolower($role->name) === 'super_admin') {
                    $superAdminBundleId = DB::table('permission_bundles')
                        ->where('name', 'super_admin')
                        ->value('id');

                    if ($superAdminBundleId !== null) {
                        DB::table('permission_bundle_role')->insert([
                            'permission_bundle_id' => $superAdminBundleId,
                            'role_id' => $role->id,
                        ]);

                        return;
                    }
                }

                $permissionNames = DB::table($roleHasPermissionsTable)
                    ->join($permissionTable, "{$permissionTable}.id", '=', "{$roleHasPermissionsTable}.permission_id")
                    ->where("{$roleHasPermissionsTable}.role_id", $role->id)
                    ->orderBy("{$permissionTable}.name")
                    ->pluck("{$permissionTable}.name")
                    ->all();

                if ($permissionNames === []) {
                    return;
                }

                $bundleId = DB::table('permission_bundles')->insertGetId([
                    'name' => "legacy_role_{$role->id}",
                    'label' => $role->name,
                    'permissions' => json_encode($permissionNames, JSON_THROW_ON_ERROR),
                    'is_system' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                DB::table('permission_bundle_role')->insert([
                    'permission_bundle_id' => $bundleId,
                    'role_id' => $role->id,
                ]);
            });
    }

    public function down(): void
    {
        $bundleIds = DB::table('permission_bundles')
            ->where('is_system', true)
            ->whereRaw('substr(name, 1, 12) = ?', ['legacy_role_'])
            ->pluck('id');

        DB::table('permission_bundle_role')
            ->whereIn('permission_bundle_id', $bundleIds)
            ->delete();

        DB::table('permission_bundles')->whereIn('id', $bundleIds)->delete();
    }
};

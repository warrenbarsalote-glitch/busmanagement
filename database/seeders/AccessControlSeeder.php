<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class AccessControlSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = collect([
            'admin',
            'view_users',
            'create_users',
            'edit_users',
            'delete_users',
            'view_roles',
            'create_roles',
            'view_permissions',
            'create_permissions',
            'assign_permissions',
        ])->mapWithKeys(fn (string $name): array => [
            $name => Permission::findOrCreate($name, 'web'),
        ]);

        $administrator = Role::findOrCreate('ceo', 'web');
        $administrator->givePermissionTo($permissions->values()->all());

        $superAdmin = Role::findOrCreate('Super Admin', 'web');
        $superAdmin->syncPermissions($permissions->values()->all());

        $manager = Role::findOrCreate('Manager', 'web');
        $manager->syncPermissions($permissions->only([
            'view_users',
            'edit_users',
        ])->values()->all());

        $user = Role::findOrCreate('User', 'web');
        $user->syncPermissions(['view_users']);

        $adminUser = User::query()->where('id', 3)->first();
        $adminUser?->assignRole([$administrator, $superAdmin]);
    }
}

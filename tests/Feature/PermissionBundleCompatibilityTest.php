<?php

use App\Models\Permission;
use App\Models\PermissionBundle;
use App\Models\Role;
use App\Models\User;

it('returns only user-created bundles in the permission index', function () {
    $user = User::factory()->create(['is_protected' => true]);

    Permission::firstOrCreate(['name' => 'view_users', 'guard_name' => 'web']);
    Permission::firstOrCreate(['name' => 'edit_users', 'guard_name' => 'web']);
    Permission::firstOrCreate(['name' => 'delete_users', 'guard_name' => 'web']);
    PermissionBundle::create([
        'name' => 'ticket_clerk',
        'permissions' => ['view_users'],
    ]);
    PermissionBundle::create([
        'name' => 'super_admin',
        'permissions' => ['view_users', 'edit_users', 'delete_users'],
        'is_system' => true,
    ]);
    PermissionBundle::create([
        'name' => 'legacy_role_1',
        'permissions' => ['view_users'],
        'is_system' => true,
    ]);
    $this->actingAs($user);

    $response = $this->getJson('/api/permissions');

    $response
        ->assertOk()
        ->assertJsonCount(1)
        ->assertJsonPath('0.name', 'ticket_clerk');

    $this->getJson('/api/roles')
        ->assertSuccessful()
        ->assertJsonPath('permissions.0.name', 'ticket_clerk');
});

it('returns roles, permission bundles, and individual role permission options', function () {
    $user = User::factory()->create();

    Permission::firstOrCreate(['name' => 'view_users', 'guard_name' => 'web']);
    Permission::firstOrCreate(['name' => 'edit_users', 'guard_name' => 'web']);
    $permission = Permission::firstOrCreate(['name' => 'view_roles', 'guard_name' => 'web']);
    $user->givePermissionTo($permission);
    $this->actingAs($user);

    $role = Role::create(['name' => 'super_admin', 'guard_name' => 'web']);
    $role->givePermissionTo(['view_users', 'edit_users']);

    $response = $this->getJson('/api/roles');

    $response
        ->assertOk()
        ->assertJsonPath('roles.0.name', 'super_admin')
        ->assertJsonPath('roles.0.permissions', ['view_users', 'edit_users'])
        ->assertJsonPath('roles.0.permission_bundles', [])
        ->assertJsonPath('roles.0.assigned_permission_bundles', [])
        ->assertJsonPath('roles.0.direct_permissions', ['edit_users', 'view_users'])
        ->assertJsonCount(0, 'permissions')
        ->assertJsonPath('rolePermissions.0.name', 'edit_users');
});

it('preserves direct legacy permissions while updating selected bundles', function () {
    $actor = User::factory()->create(['is_protected' => true]);
    $this->actingAs($actor);

    foreach (['view_users', 'edit_users', 'view_roles'] as $name) {
        Permission::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
    }

    $bundle = PermissionBundle::create([
        'name' => 'role_editor',
        'label' => 'Role Editor',
        'permissions' => ['view_roles'],
    ]);

    $role = Role::create(['name' => 'legacy_manager', 'guard_name' => 'web']);
    $role->givePermissionTo(['view_users', 'edit_users']);
    $role->permissionBundles()->sync([$bundle->id]);
    $role->load('permissionBundles')->syncPermissionsFromBundles(['view_users', 'edit_users']);

    $this->getJson('/api/roles')
        ->assertSuccessful()
        ->assertJsonPath('roles.0.direct_permissions', ['edit_users', 'view_users']);

    $this->putJson("/api/roles/{$role->id}", [
        'permission_bundles' => ['role_editor'],
        'permissions' => ['view_users', 'edit_users'],
    ])->assertSuccessful()
        ->assertJsonPath('role.permission_bundles', ['role_editor'])
        ->assertJsonPath('role.permissions', ['edit_users', 'view_roles', 'view_users']);
});

it('hides system role bundles from assignment while preserving their permissions', function () {
    $actor = User::factory()->create(['is_protected' => true]);
    $this->actingAs($actor);

    Permission::firstOrCreate(['name' => 'view_users', 'guard_name' => 'web']);
    $role = Role::create(['name' => 'manager', 'guard_name' => 'web']);
    $bundle = PermissionBundle::create([
        'name' => "legacy_role_{$role->id}",
        'label' => $role->name,
        'permissions' => ['view_users'],
        'is_system' => true,
    ]);
    $role->permissionBundles()->sync([$bundle->id]);
    $role->load('permissionBundles')->syncPermissionsFromBundles();

    $roleData = $this->getJson('/api/roles')
        ->assertSuccessful()
        ->assertJsonPath('roles.0.permission_bundles', [])
        ->assertJsonPath('roles.0.assigned_permission_bundles', [])
        ->assertJsonPath('roles.0.direct_permissions', ['view_users'])
        ->assertJsonCount(0, 'permissions')
        ->json('roles.0');

    $this->putJson("/api/roles/{$role->id}", [
        'permission_bundles' => [],
        'permissions' => $roleData['direct_permissions'],
    ])->assertSuccessful()
        ->assertJsonPath('role.permission_bundles', [])
        ->assertJsonPath('role.permissions', ['view_users']);
});

it('assigns permission bundles to roles and expands their permissions', function () {
    $actor = User::factory()->create(['is_protected' => true]);
    $this->actingAs($actor);

    foreach (['view_bus', 'manage_seats', 'manage_bookings', 'print_ticket'] as $name) {
        Permission::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
    }

    PermissionBundle::create([
        'name' => 'ticket_clerk',
        'label' => 'Ticket Clerk',
        'permissions' => ['view_bus', 'manage_seats', 'manage_bookings', 'print_ticket'],
    ]);

    $response = $this->postJson('/api/roles', [
        'name' => 'ticket_staff',
        'permission_bundles' => ['ticket_clerk'],
    ]);

    $response
        ->assertCreated()
        ->assertJsonPath('role.permission_bundles', ['ticket_clerk']);

    $role = Role::findOrFail($response->json('role.id'));

    expect($role->permissions->pluck('name')->all())
        ->toEqualCanonicalizing(['view_bus', 'manage_seats', 'manage_bookings', 'print_ticket']);

    $this->getJson('/api/roles')
        ->assertOk()
        ->assertJsonPath('roles.0.permission_bundles', ['ticket_clerk']);
});

it('restores a deleted role when creating a role with the same name as an existing bundle', function () {
    $actor = User::factory()->create(['is_protected' => true]);
    $this->actingAs($actor);

    Permission::firstOrCreate(['name' => 'view_assignments', 'guard_name' => 'web']);

    $bundle = PermissionBundle::create([
        'name' => 'driver',
        'permissions' => ['view_assignments'],
    ]);

    $deletedRole = Role::create(['name' => 'driver', 'guard_name' => 'web']);
    $deletedRole->delete();

    $response = $this->postJson('/api/roles', [
        'name' => 'driver',
        'permission_bundles' => [$bundle->name],
    ]);

    $response
        ->assertOk()
        ->assertJsonPath('message', 'Deleted role restored and updated successfully')
        ->assertJsonPath('role.id', $deletedRole->id)
        ->assertJsonPath('role.permission_bundles', ['driver']);

    expect($deletedRole->fresh())->not->toBeNull()
        ->and($deletedRole->fresh()->trashed())->toBeFalse()
        ->and($deletedRole->fresh()->permissions->pluck('name')->all())
        ->toBe(['view_assignments']);
});

it('replaces a role bundle assignment and resyncs permissions when a bundle changes', function () {
    $actor = User::factory()->create(['is_protected' => true]);
    $this->actingAs($actor);

    foreach (['view_bus', 'view_routes', 'manage_seats'] as $name) {
        Permission::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
    }

    $ticketBundle = PermissionBundle::create([
        'name' => 'ticket_clerk',
        'permissions' => ['view_bus', 'manage_seats'],
    ]);
    $routeBundle = PermissionBundle::create([
        'name' => 'route_viewer',
        'permissions' => ['view_routes'],
    ]);

    $role = Role::create(['name' => 'operations_staff', 'guard_name' => 'web']);
    $role->permissionBundles()->sync([$ticketBundle->id]);
    $role->load('permissionBundles')->syncPermissionsFromBundles();

    $this->putJson("/api/roles/{$role->id}", [
        'permission_bundles' => ['route_viewer'],
    ])->assertSuccessful()
        ->assertJsonPath('role.permission_bundles', ['route_viewer'])
        ->assertJsonPath('role.permissions', ['view_routes']);

    $this->putJson("/api/roles/permissions/{$routeBundle->id}", [
        'name' => 'route_viewer',
        'permissions' => ['view_bus'],
    ])->assertSuccessful();

    expect($role->fresh()->permissions->pluck('name')->all())->toBe(['view_bus']);
});

it('treats a role containing the super admin bundle permission as a super admin role', function () {
    Permission::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
    $bundle = PermissionBundle::create([
        'name' => 'elevated_access',
        'permissions' => ['super_admin'],
    ]);

    $role = Role::create(['name' => 'elevated_operator', 'guard_name' => 'web']);
    $role->permissionBundles()->sync([$bundle->id]);
    $role->load('permissionBundles')->syncPermissionsFromBundles();
    $user = User::factory()->create();
    $user->assignRole($role);

    expect($user->isSuperAdminRole())->toBeTrue();
});

it('does not allow a regular role manager to assign a bundle containing super admin', function () {
    Permission::firstOrCreate(['name' => 'create_roles', 'guard_name' => 'web']);
    Permission::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);

    $managerRole = Role::create(['name' => 'role_manager', 'guard_name' => 'web']);
    $managerRole->givePermissionTo('create_roles');
    $manager = User::factory()->create(['verified' => true]);
    $manager->assignRole($managerRole);
    $this->actingAs($manager);

    PermissionBundle::create([
        'name' => 'elevated_access',
        'permissions' => ['super_admin'],
    ]);

    $this->postJson('/api/roles', [
        'name' => 'elevated_operator',
        'permission_bundles' => ['elevated_access'],
    ])->assertForbidden();
});

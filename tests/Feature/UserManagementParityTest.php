<?php

use App\Models\ActivityLog;
use App\Models\Department;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;

it('restricts user records to users with user-management access', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $this->getJson('/api/users')->assertForbidden();

    $permission = Permission::firstOrCreate([
        'name' => 'view_users',
        'guard_name' => 'web',
    ]);
    $user->givePermissionTo($permission);
    expect($user->can('view_users'))->toBeTrue();

    $this->getJson('/api/users')->assertSuccessful();
});

it('returns a logged in users assigned role permissions for permission-based navigation', function () {
    $assignedPermissions = collect(['view_assignments', 'view_schedules'])->map(
        fn (string $name): Permission => Permission::firstOrCreate([
            'name' => $name,
            'guard_name' => 'web',
        ])
    );
    Permission::firstOrCreate(['name' => 'view_dashboard', 'guard_name' => 'web']);

    $role = Role::create(['name' => 'driver_access', 'guard_name' => 'web']);
    $role->syncPermissions($assignedPermissions);
    $user = User::factory()->create(['verified' => false]);
    $user->assignRole($role);

    $this->actingAs($user)
        ->getJson('/api/me')
        ->assertSuccessful()
        ->assertJsonPath('user.verified', false)
        ->assertJsonPath('permissions', ['view_assignments', 'view_schedules']);
});

it('creates, soft deletes, and restores users through the API', function () {
    $permissions = collect([
        'view_users',
        'create_users',
        'delete_users',
        'restore_trash',
    ])->map(fn (string $name): Permission => Permission::firstOrCreate([
        'name' => $name,
        'guard_name' => 'web',
    ]));

    $managerRole = Role::create(['name' => 'user_manager', 'guard_name' => 'web']);
    $managerRole->syncPermissions($permissions);

    $manager = User::factory()->create(['verified' => true]);
    $manager->assignRole($managerRole);
    $this->actingAs($manager);

    $userRole = Role::create(['name' => 'staff', 'guard_name' => 'web']);
    $department = Department::create(['name' => 'Operations', 'description' => '']);

    $createResponse = $this->postJson('/api/users', [
        'name' => 'Staff Member',
        'email' => 'staff@example.com',
        'password' => 'password123',
        'role' => $userRole->name,
        'department' => $department->name,
        'status' => 'Active',
    ])->assertCreated();

    $userId = $createResponse->assertJsonPath('user.role', 'staff')
        ->json('user.id');

    $this->deleteJson("/api/users/{$userId}")
        ->assertSuccessful()
        ->assertJsonPath('message', 'User moved to trash.');

    expect(User::withTrashed()->findOrFail($userId)->trashed())->toBeTrue();

    $this->postJson("/api/trash/User/{$userId}/restore")->assertSuccessful();

    expect(User::find($userId))->not->toBeNull();
});

it('moves activity logs into trash and restores them through the trash API', function () {
    $actor = User::factory()->create(['is_protected' => true]);
    $log = ActivityLog::create([
        'user_id' => $actor->id,
        'user_name' => $actor->name,
        'user_email' => $actor->email,
        'action' => 'Created',
        'module' => 'Bus Management',
        'details' => 'Created a test bus',
        'target' => 'ABC-123',
    ]);

    $this->actingAs($actor)
        ->deleteJson("/api/logs/{$log->id}")
        ->assertSuccessful();

    $this->assertSoftDeleted('activity_logs', ['id' => $log->id]);

    $this->getJson('/api/trash')
        ->assertSuccessful()
        ->assertJsonFragment(['type' => 'Activity Log']);

    $this->postJson("/api/trash/activity%20log/{$log->id}/restore")
        ->assertSuccessful();

    $this->assertDatabaseHas('activity_logs', [
        'id' => $log->id,
        'deleted_at' => null,
    ]);
});

it('moves cleared activity logs into trash with the clearing user recorded', function () {
    $actor = User::factory()->create(['is_protected' => true]);
    $log = ActivityLog::create([
        'user_id' => $actor->id,
        'user_name' => $actor->name,
        'user_email' => $actor->email,
        'action' => 'Created',
        'module' => 'Bus Management',
        'details' => 'Created another test bus',
    ]);

    $this->actingAs($actor)
        ->deleteJson('/api/logs', ['ids' => [$log->id]])
        ->assertSuccessful()
        ->assertJsonPath('deleted', 1);

    $this->assertSoftDeleted('activity_logs', [
        'id' => $log->id,
        'deleted_by_id' => $actor->id,
    ]);
});

it('does not automatically verify a user assigned the super admin role', function () {
    $superAdminRole = Role::create(['name' => 'super_admin', 'guard_name' => 'web']);
    $actor = User::factory()->create(['verified' => true]);
    $actor->assignRole($superAdminRole);
    $role = $superAdminRole;
    $this->actingAs($actor);

    $response = $this->postJson('/api/users', [
        'name' => 'Unverified Administrator',
        'email' => 'unverified-admin@example.com',
        'password' => 'password123',
        'role' => $role->name,
        'status' => 'Active',
        'verified' => true,
    ])->assertCreated()
        ->assertJsonPath('user.role', 'super_admin')
        ->assertJsonPath('user.verified', false);

    expect(User::findOrFail($response->json('user.id'))->verified)->toBeFalse();
});

it('allows only the protected user to change a users verified status', function () {
    $superAdminRole = Role::create(['name' => 'super_admin', 'guard_name' => 'web']);
    $superAdmin = User::factory()->create(['verified' => true]);
    $superAdmin->assignRole($superAdminRole);
    $target = User::factory()->create(['verified' => false]);

    $this->actingAs($superAdmin)
        ->putJson("/api/users/{$target->id}", ['verified' => true])
        ->assertForbidden();

    expect($target->fresh()->verified)->toBeFalse();

    $protectedUser = User::factory()->create(['is_protected' => true]);
    $this->actingAs($protectedUser)
        ->putJson("/api/users/{$target->id}", ['verified' => true])
        ->assertSuccessful()
        ->assertJsonPath('user.verified', true);

    expect($target->fresh()->verified)->toBeTrue();
});

it('keeps roles, permission bundles, departments, and logs in sync with the API', function () {
    $permissionNames = [
        'view_roles',
        'create_roles',
        'edit_roles',
        'delete_roles',
        'create_permission',
        'delete_permission',
        'view_departments',
        'create_departments',
        'edit_departments',
        'delete_departments',
        'view_logs',
        'clear_logs',
        'restore_trash',
    ];
    $permissions = collect($permissionNames)->map(
        fn (string $name): Permission => Permission::firstOrCreate([
            'name' => $name,
            'guard_name' => 'web',
        ])
    );

    $managerRole = Role::create(['name' => 'management_manager', 'guard_name' => 'web']);
    $managerRole->syncPermissions($permissions);
    $manager = User::factory()->create(['verified' => true]);
    $manager->assignRole($managerRole);
    $this->actingAs($manager);

    $rolePermission = Permission::firstOrCreate([
        'name' => 'view_users',
        'guard_name' => 'web',
    ]);
    $roleResponse = $this->postJson('/api/roles', [
        'name' => 'operations_staff',
        'permissions' => [$rolePermission->name],
    ])->assertCreated();
    $roleId = $roleResponse->json('role.id');

    $this->putJson("/api/roles/{$roleId}", [
        'permissions' => ['view_users', 'view_roles'],
    ])->assertSuccessful();

    $bundleResponse = $this->postJson('/api/roles/permissions', [
        'name' => 'operations_bundle',
        'permissions' => ['view_users'],
    ])->assertCreated();
    $bundleId = $bundleResponse->json('data.id');

    $departmentResponse = $this->postJson('/api/departments', [
        'name' => 'Support',
        'description' => 'Support team',
    ])->assertCreated();
    $departmentId = $departmentResponse->json('department.id');

    $this->putJson("/api/departments/{$departmentId}", [
        'name' => 'Customer Support',
        'description' => 'Updated support team',
    ])->assertSuccessful();

    $logResponse = $this->postJson('/api/logs', [
        'action' => 'Updated',
        'module' => 'User Management',
        'details' => 'Updated a test record',
        'target' => 'Operations staff',
    ])->assertCreated();
    $logId = $logResponse->json('log.id');
    $this->getJson('/api/logs')->assertSuccessful();
    $this->deleteJson("/api/logs/{$logId}")->assertSuccessful();

    $this->deleteJson("/api/departments/{$departmentId}")->assertSuccessful();
    $this->postJson("/api/trash/Department/{$departmentId}/restore")->assertSuccessful();
    $this->deleteJson("/api/roles/{$roleId}")->assertSuccessful();
    $this->postJson("/api/trash/Role/{$roleId}/restore")->assertSuccessful();
    $this->deleteJson("/api/roles/permissions/{$bundleId}")->assertSuccessful();
});

<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\PermissionBundle;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

class RoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        /* ============================================================
         * 1. Flat Spatie permissions (matches your vanilla list)
         * ============================================================ */
        $permissions = [
            // Main Dashboard
            'main_view_dashboard', 'main_view_dashboard_stats',
            'user_view_dashboard', 'user_view_dashboard_stats',
            'bus_view_dashboard', 'bus_view_dashboard_stats',

            // Dashboard
            'view_dashboard', 'view_dashboard_stats',

            // Users
            'view_users', 'create_users', 'edit_users', 'delete_users',
            'edit_status', 'edit_password', 'view_id',
            'view_user_status', 'view_user_permissions', 'reset_password',

            // Roles & Permissions
            'view_roles', 'create_roles', 'edit_roles', 'delete_roles',
            'create_permission', 'edit_permission', 'delete_permission',

            // Departments
            'view_departments', 'create_departments', 'edit_departments', 'delete_departments',

            // Logs
            'view_logs', 'filter_logs', 'clear_logs', 'export_logs', 'delete_log',

            // Profile
            'view_profile', 'edit_profile', 'edit_status_profile',
            'edit_role_profile', 'delete_profile',

            // Trash
            'view_trash', 'restore_trash', 'delete_trash', 'empty_trash',

            // Settings
            'manage_settings',

            // Bus — view
            'view_bus', 'view_buses', 'view_drivers', 'view_assignments',
            'view_routes', 'view_schedules', 'view_seatmap',
            'view_reservations', 'view_passengers', 'view_reports',

            // Bus — manage
            'manage_bus', 'manage_routes', 'manage_schedules',
            'manage_seats', 'manage_bookings', 'view_bus_reports',
            'manage_drivers', 'manage_assignments', 'manage_tickets',
            'manage_clear_data',

            // Bus — actions
            'create_bus', 'edit_bus', 'delete_bus',
            'create_route', 'edit_route', 'delete_route',
            'create_schedule', 'edit_schedule', 'delete_schedule',
            'create_booking', 'cancel_booking', 'delete_booking',
            'print_ticket', 'clear_date_data',
            'assign_driver', 'assign_conductor', 'manage_crew',
            'ticket_clerk',
            'view_booking_reports', 'view_revenue_reports', 'export_reports',
        ];

        foreach ($permissions as $name) {
            Permission::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
        }

        /* ============================================================
         * 2. Roles
         * ============================================================ */
        $superAdmin = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $superAdmin->syncPermissions(Permission::all());

        $admin = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $admin->syncPermissions(Permission::whereNotIn('name', [
            'delete_users', 'delete_roles', 'delete_permission',
            'delete_departments', 'clear_logs', 'empty_trash',
        ])->get());

        $manager = Role::firstOrCreate(['name' => 'manager', 'guard_name' => 'web']);
        $managerPermissions = [
            'view_users', 'view_departments',
            'view_buses', 'manage_bus', 'create_bus', 'edit_bus',
            'view_routes', 'manage_routes', 'create_route', 'edit_route',
            'view_schedules', 'manage_schedules', 'create_schedule', 'edit_schedule',
            'view_reservations', 'manage_bookings', 'create_booking', 'cancel_booking',
            'view_seatmap', 'manage_seats', 'view_passengers', 'view_reports',
            'view_assignments', 'manage_assignments',
            'view_drivers', 'manage_drivers', 'manage_crew',
        ];
        $manager->syncPermissions($managerPermissions);

        $driver = Role::firstOrCreate(['name' => 'driver', 'guard_name' => 'web']);
        $driverPermissions = ['view_schedules', 'view_assignments'];
        $driver->syncPermissions($driverPermissions);

        $conductor = Role::firstOrCreate(['name' => 'conductor', 'guard_name' => 'web']);
        $conductorPermissions = ['view_schedules', 'view_assignments'];
        $conductor->syncPermissions($conductorPermissions);

        $staff = Role::firstOrCreate(['name' => 'staff', 'guard_name' => 'web']);
        $staffPermissions = [
            'view_bus', 'view_reservations', 'manage_bookings',
            'create_booking', 'print_ticket', 'view_seatmap', 'manage_seats',
        ];
        $staff->syncPermissions($staffPermissions);

        /* ============================================================
         * 3. Default department
         * ============================================================ */
        Department::firstOrCreate(
            ['name' => 'Administration'],
            ['description' => 'System administrators']
        );

        /* ============================================================
         * 4. Admin user (protected, verified, super_admin)
         * ============================================================ */
        $adminUser = User::withTrashed()->firstOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'Admin',
                'password' => Hash::make('admin123'),
                'active' => true,
                'status' => 'Active',
                'verified' => true,
                'is_protected' => true,
                'department' => 'Administration',
            ]
        );

        if ($adminUser->trashed()) {
            $adminUser->restore();
        }

        // Keep the seeded admin in the correct state
        $adminUser->update([
            'is_protected' => true,
            'verified' => true,
            'active' => true,
            'status' => 'Active',
        ]);

        $adminUser->syncRoles([$superAdmin]);

        /* ============================================================
         * 5. Permission bundles (custom on top of Spatie)
         *    → ticket_clerk, admin_bundle, super_admin
         * ============================================================ */
        $allPermNames = Permission::pluck('name')->toArray();

        $superAdminBundle = PermissionBundle::updateOrCreate(['name' => 'super_admin'], [
            'label' => 'Super Admin (all permissions)',
            'permissions' => array_merge($allPermNames, ['super_admin']),
            'is_system' => true,
        ]);

        PermissionBundle::updateOrCreate(['name' => 'ticket_clerk'], [
            'label' => 'Ticket Clerk',
            'permissions' => ['view_bus', 'manage_seats', 'manage_bookings', 'print_ticket'],
            'is_system' => false,
        ]);

        PermissionBundle::updateOrCreate(['name' => 'admin_bundle'], [
            'label' => 'Full Admin (no destructive)',
            'permissions' => array_values(array_diff($allPermNames, [
                'delete_users', 'delete_roles', 'delete_permission',
                'delete_departments', 'clear_logs', 'empty_trash',
            ])),
            'is_system' => false,
        ]);

        $superAdmin->permissionBundles()->sync([$superAdminBundle->id]);
        $superAdmin->load('permissionBundles')->syncPermissionsFromBundles();
        $this->syncRoleBundle($admin, $admin->permissions->pluck('name')->all());
        $this->syncRoleBundle($manager, $managerPermissions);
        $this->syncRoleBundle($driver, $driverPermissions);
        $this->syncRoleBundle($conductor, $conductorPermissions);
        $this->syncRoleBundle($staff, $staffPermissions);
    }

    /**
     * @param  array<int, string>  $permissionNames
     */
    private function syncRoleBundle(Role $role, array $permissionNames): void
    {
        $bundle = PermissionBundle::updateOrCreate(
            ['name' => "legacy_role_{$role->id}"],
            [
                'label' => $role->name,
                'permissions' => $permissionNames,
                'is_system' => true,
            ]
        );

        $role->permissionBundles()->sync([$bundle->id]);
        $role->load('permissionBundles')->syncPermissionsFromBundles();
    }
}

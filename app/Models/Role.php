<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Permission\Models\Role as SpatieRole;

class Role extends SpatieRole
{
    use SoftDeletes;

    protected $guarded = [];

    protected $fillable = ['name', 'guard_name'];

    /**
     * @return BelongsToMany<PermissionBundle, $this>
     */
    public function permissionBundles(): BelongsToMany
    {
        return $this->belongsToMany(PermissionBundle::class);
    }

    /**
     * @param  array<int, string>  $additionalPermissions
     */
    public function syncPermissionsFromBundles(array $additionalPermissions = []): void
    {
        $permissionNames = $this->permissionBundles
            ->flatMap(fn (PermissionBundle $bundle): array => $bundle->permissions ?? [])
            ->merge($additionalPermissions)
            ->unique()
            ->values();

        $validPermissionNames = Permission::query()
            ->where('guard_name', $this->guard_name)
            ->whereIn('name', $permissionNames)
            ->pluck('name')
            ->all();

        $this->syncPermissions($validPermissionNames);
    }

    public function isSuperAdminRole(): bool
    {
        return strtolower($this->name) === 'super_admin'
            || $this->permissions()->where('name', 'super_admin')->exists()
            || $this->permissionBundles()
                ->where(function ($query): void {
                    $query->where('name', 'super_admin')
                        ->orWhereJsonContains('permissions', 'super_admin');
                })
                ->exists();
    }
}

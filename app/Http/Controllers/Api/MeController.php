<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PermissionBundle;
use Illuminate\Http\Request;

class MeController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $roles       = $user->getRoleNames();
        $permissions = $user->getAllPermissions()->pluck('name')->toArray();

        $bundles = PermissionBundle::whereIn('name', $roles->toArray())
            ->get()
            ->map(fn ($b) => [
                'name'        => $b->name,
                'label'       => $b->label,
                'permissions' => $b->permissions,
                'is_system'   => $b->is_system,
            ])->values()->toArray();

        return response()->json([
            'user' => [
                'id'           => $user->id,
                'name'         => $user->name,
                'email'        => $user->email,
                'department'   => $user->department,
                'status'       => $user->status,
                'active'       => (bool) $user->active,
                'verified'     => (bool) $user->verified,
                'is_protected' => (bool) $user->is_protected,
                'role'         => $roles->first(),
                'roles'        => $roles,
            ],
            'permissions'    => $permissions,
            'bundles'        => $bundles,
            'is_protected'   => $user->isProtectedUser(),
            'is_verified'    => $user->isVerifiedUser(),
            'is_super_admin' => $user->isSuperAdminUser(),
        ]);
    }
}
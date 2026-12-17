<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\PermissionController;
use App\Models\PermissionBundle;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PermissionBundleController extends PermissionController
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
            ->map(function ($bundle) {
                return [
                    'id' => $bundle->id,
                    'name' => $bundle->name,
                    'permissions' => $bundle->permissions,
                ];
            });

        return response()->json($bundles);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Department;
use App\Models\PermissionBundle;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Spatie\Permission\PermissionRegistrar;

class TrashController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        abort_unless($request->user()->isProtectedUser() || $request->user()->can('view_trash'), 403);

        $items = collect()
            ->concat($this->items(User::class, 'User'))
            ->concat($this->items(Role::class, 'Role'))
            ->concat($this->items(PermissionBundle::class, 'Permission'))
            ->concat($this->items(Department::class, 'Department'))
            ->concat($this->items(ActivityLog::class, 'Activity Log'))
            ->sortByDesc('deletedAt')
            ->values();

        $deletedByIds = $items->pluck('deletedBy.id')->filter()->unique();
        $deletedByUsers = User::withTrashed()->whereIn('id', $deletedByIds)->get()->keyBy('id');

        return response()->json($items->map(function (array $item) use ($deletedByUsers): array {
            $deletedBy = $item['deletedBy'];
            if ($deletedBy['id'] !== null) {
                $deletedByUser = $deletedByUsers->get($deletedBy['id']);
                $deletedBy = $deletedByUser
                    ? ['id' => $deletedByUser->id, 'name' => $deletedByUser->name, 'email' => $deletedByUser->email]
                    : ['id' => null, 'name' => 'System', 'email' => ''];
            }

            return [...$item, 'deletedBy' => $deletedBy];
        }));
    }

    public function restore(Request $request, string $type, int $id): JsonResponse
    {
        abort_unless($request->user()->isProtectedUser() || $request->user()->can('restore_trash'), 403);

        [$class, $label] = $this->model($type);
        $item = $class::withTrashed()->findOrFail($id);
        $item->restore();

        if ($item instanceof Role) {
            app(PermissionRegistrar::class)->forgetCachedPermissions();
        } elseif ($item instanceof PermissionBundle) {
            foreach ($item->roles()->get() as $role) {
                $role->load('permissionBundles')->syncPermissionsFromBundles();
            }
        }

        ActivityLog::record('Restored', 'Trash', "Restored {$label}", $this->itemName($item));

        return response()->json(['message' => "{$label} restored."]);
    }

    public function forceDelete(Request $request, string $type, int $id): JsonResponse
    {
        abort_unless($request->user()->isProtectedUser() || $request->user()->can('delete_trash'), 403);

        [$class, $label] = $this->model($type);
        $item = $class::withTrashed()->findOrFail($id);
        $name = $this->itemName($item);
        $roles = $item instanceof PermissionBundle ? $item->roles()->get() : collect();
        $item->forceDelete();

        foreach ($roles as $role) {
            $role->load('permissionBundles')->syncPermissionsFromBundles();
        }

        ActivityLog::record('Deleted', 'Trash', "Permanently deleted {$label}", $name);

        return response()->json(['message' => "{$label} permanently deleted."]);
    }

    public function empty(Request $request): JsonResponse
    {
        abort_unless($request->user()->isProtectedUser() || $request->user()->can('empty_trash'), 403);

        foreach ([User::class, Role::class, PermissionBundle::class, Department::class, ActivityLog::class] as $class) {
            $class::onlyTrashed()->get()->each->forceDelete();
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        return response()->json(['message' => 'Trash emptied.']);
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    private function items(string $class, string $type)
    {
        return $class::onlyTrashed()->get()->map(fn (Model $item): array => [
            'id' => $item->getKey(),
            'type' => $type,
            'data' => $item->toArray(),
            'deletedBy' => [
                'id' => $item->deleted_by_id,
                'name' => 'System',
                'email' => '',
            ],
            'deletedAt' => $item->deleted_at?->toISOString(),
            'source' => 'server',
        ]);
    }

    private function itemName(Model $item): string
    {
        return (string) ($item->getAttribute('name')
            ?? $item->getAttribute('target')
            ?? $item->getAttribute('details')
            ?? '—');
    }

    /**
     * @return array{class-string<Model>, string}
     */
    private function model(string $type): array
    {
        return match (strtolower($type)) {
            'user' => [User::class, 'User'],
            'role' => [Role::class, 'Role'],
            'permission' => [PermissionBundle::class, 'Permission'],
            'department' => [Department::class, 'Department'],
            'activity log' => [ActivityLog::class, 'Activity Log'],
            default => abort(404),
        };
    }
}

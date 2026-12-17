<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_unless(
            $user->isProtectedUser()
                || $user->isSuperAdminRole()
                || $user->can('view_logs')
                || $user->can('filter_logs')
                || $user->can('clear_logs')
                || $user->can('delete_log'),
            403
        );

        $query = ActivityLog::query()->latest();

        if ($request->filled('search')) {
            $search = $request->string('search')->toString();
            $query->where(function (Builder $query) use ($search): void {
                $query->where('user_name', 'like', "%{$search}%")
                    ->orWhere('details', 'like', "%{$search}%")
                    ->orWhere('target', 'like', "%{$search}%");
            });
        }

        foreach (['action', 'module'] as $field) {
            if ($request->filled($field)) {
                $query->where($field, $request->input($field));
            }
        }

        if ($request->filled('user')) {
            $query->where('user_name', $request->input('user'));
        }

        $this->applyTimeRange($query, $request->input('timeRange', 'alltime'));

        return response()->json(
            $query->limit(500)->get()->map(fn (ActivityLog $log): array => $this->payload($log))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'action' => ['required', 'string', 'max:255'],
            'module' => ['required', 'string', 'max:255'],
            'details' => ['nullable', 'string'],
            'target' => ['nullable', 'string', 'max:255'],
        ]);

        $user = $request->user();
        $log = ActivityLog::create([
            ...$validated,
            'user_id' => $user->getKey(),
            'user_name' => $user->name,
            'user_email' => $user->email,
        ]);

        return response()->json([
            'message' => 'Activity logged.',
            'log' => $this->payload($log),
        ], 201);
    }

    public function destroy(Request $request, ActivityLog $activityLog): JsonResponse
    {
        abort_unless($request->user()->isProtectedUser() || $request->user()->can('clear_logs'), 403);

        $activityLog->deleted_by_id = $request->user()->getKey();
        $activityLog->delete();

        return response()->json(['message' => 'Activity log cleared.']);
    }

    public function clear(Request $request): JsonResponse
    {
        abort_unless($request->user()->isProtectedUser() || $request->user()->can('clear_logs'), 403);

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct', 'exists:activity_logs,id'],
        ]);

        $logs = ActivityLog::query()->whereIn('id', $validated['ids'])->get();
        $deleted = $logs->count();

        $logs->each(function (ActivityLog $log) use ($request): void {
            $log->deleted_by_id = $request->user()->getKey();
            $log->save();
            $log->delete();
        });

        return response()->json([
            'message' => 'Activity logs cleared.',
            'deleted' => $deleted,
        ]);
    }

    private function applyTimeRange(Builder $query, string $range): void
    {
        $cutoff = match ($range) {
            'recent' => Carbon::today(),
            'pastday' => Carbon::now()->subDay(),
            'last3days' => Carbon::now()->subDays(3),
            'lastweek' => Carbon::now()->subWeek(),
            'lastmonth' => Carbon::now()->subMonth(),
            default => null,
        };

        if ($cutoff !== null) {
            $query->where('created_at', '>=', $cutoff);
        }
    }

    private function payload(ActivityLog $log): array
    {
        return [
            'id' => $log->id,
            'userId' => $log->user_id,
            'userName' => $log->user_name,
            'userEmail' => $log->user_email,
            'action' => $log->action,
            'module' => $log->module,
            'details' => $log->details,
            'target' => $log->target,
            'timestamp' => $log->created_at?->toISOString(),
        ];
    }
}

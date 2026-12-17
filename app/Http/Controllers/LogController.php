<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use Illuminate\Http\Request;

class LogController extends Controller
{
    public function index()
    {
        // Fetch the logs (latest first) and map them to the vanilla JS format
        $logs = ActivityLog::orderBy('created_at', 'desc')
            ->take(500)
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'userId' => $log->user_id,
                    'userName' => $log->user_name ?? 'System',
                    'action' => $log->action,
                    'module' => $log->module,
                    'details' => $log->details,
                    'target' => $log->target,
                    'timestamp' => $log->created_at->toIso8601String(),
                ];
            });

        return response()->json($logs);
    }
}
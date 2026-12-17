<?php

if (! function_exists('logActivity')) {
    function logActivity(array $entry): void
    {
        $user = auth()->user();

        \App\Models\ActivityLog::create([
            'user_id' => $user?->id,
            'user_name' => $user?->name ?? 'System',
            'user_email' => $user?->email ?? '',
            'action' => $entry['action'] ?? 'Update',
            'module' => $entry['module'] ?? 'System',
            'details' => $entry['details'] ?? '',
            'target' => $entry['target'] ?? '',
        ]);
    }
}

if (! function_exists('hasPermission')) {
    function hasPermission(string $key): bool
    {
        $user = auth()->user();

        if (! $user) {
            return false;
        }

        if ($user->isProtectedUser() || $user->isSuperAdminRole()) {
            return true;
        }

        return $user->can($key);
    }
}

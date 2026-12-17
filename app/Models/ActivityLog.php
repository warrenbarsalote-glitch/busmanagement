<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ActivityLog extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id', 'user_name', 'user_email',
        'action', 'module', 'details', 'target', 'deleted_by_id',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public static function record(string $action, string $module, ?string $details = null, ?string $target = null): self
    {
        $u = auth()->user();

        return static::create([
            'user_id' => $u?->id,
            'user_name' => $u?->name ?? 'System',
            'user_email' => $u?->email ?? '',
            'action' => $action,
            'module' => $module,
            'details' => $details,
            'target' => $target,
        ]);
    }
}

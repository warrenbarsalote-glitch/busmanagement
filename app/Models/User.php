<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasFactory, HasRoles, Notifiable, SoftDeletes;

    protected $fillable = [
        'name', 'email', 'password',
        'active', 'status', 'verified', 'is_protected',
        'department',
        'two_factor_secret', 'two_factor_recovery_codes', 'two_factor_confirmed_at',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'two_factor_confirmed_at' => 'datetime',
        'active' => 'boolean',
        'verified' => 'boolean',
        'is_protected' => 'boolean',
        'password' => 'hashed',
    ];

    /* ---------- Vanilla-equivalent helpers ---------- */

    public function isProtectedUser(): bool
    {
        return $this->is_protected
            || $this->email === 'admin@gmail.com'
            || $this->name === 'Admin';
    }

    public function isVerifiedUser(): bool
    {
        return (bool) $this->verified;
    }

    public function isSuperAdminUser(): bool
    {
        return $this->isVerifiedUser() && $this->isSuperAdminRole();
    }

    public function isSuperAdminRole(): bool
    {
        return $this->roles->contains(
            fn (Role $role): bool => $role->isSuperAdminRole()
        );
    }
}

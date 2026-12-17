<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class BusDriver extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'bus_drivers';

    protected $fillable = ['userId', 'name', 'email', 'role'];

    public function user()
    {
        return $this->belongsTo(User::class, 'userId');
    }
}
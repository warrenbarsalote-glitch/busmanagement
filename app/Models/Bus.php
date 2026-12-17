<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Bus extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = ['plate', 'model', 'type', 'status'];

    public function schedules()
    {
        return $this->hasMany(BusSchedule::class, 'busId');
    }
}
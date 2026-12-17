<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class BusRoute extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'bus_routes';

    protected $fillable = ['origin', 'destination', 'distance', 'duration'];

    public function schedules()
    {
        return $this->hasMany(BusSchedule::class, 'routeId');
    }
}
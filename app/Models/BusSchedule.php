<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class BusSchedule extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'bus_schedules';

    protected $fillable = [
        'busId', 'date', 'departureTime', 'destination', 'origin',
        'driverId', 'conductorId', 'fare',
    ];

    protected $casts = [
        'fare' => 'decimal:2',
    ];

    public function bus()
    {
        return $this->belongsTo(Bus::class, 'busId');
    }

    public function driver()
    {
        return $this->belongsTo(BusDriver::class, 'driverId');
    }

    public function conductor()
    {
        return $this->belongsTo(BusDriver::class, 'conductorId');
    }

    public function seats()
    {
        return $this->hasMany(BusSeat::class, 'scheduleId');
    }

    public function reservations()
    {
        return $this->hasMany(BusReservation::class, 'scheduleId');
    }
}
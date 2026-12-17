<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BusSeat extends Model
{
    protected $table = 'bus_seats';

    protected $fillable = [
        'scheduleId', 'busId', 'date', 'departureTime',
        'destination', 'origin', 'seat', 'status', 'reservedBy',
    ];

    public function schedule()
    {
        return $this->belongsTo(BusSchedule::class, 'scheduleId');
    }
}

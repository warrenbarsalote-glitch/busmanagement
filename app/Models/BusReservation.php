<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class BusReservation extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'bus_reservations';

    protected $fillable = [
        'scheduleId', 'seat', 'customerName', 'customerMobile',
        'draftOff', 'amount', 'status', 'bookedAt',
    ];

    protected $casts = [
        'amount'   => 'decimal:2',
        'bookedAt' => 'datetime',
    ];

    public function schedule()
    {
        return $this->belongsTo(BusSchedule::class, 'scheduleId');
    }
}
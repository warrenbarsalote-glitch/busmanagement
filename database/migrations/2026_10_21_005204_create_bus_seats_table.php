<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
   public function up(): void {
    Schema::create('bus_seats', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('scheduleId');
        $table->unsignedBigInteger('busId');
        $table->string('date');
        $table->string('departureTime');
        $table->string('destination');
        $table->string('origin');
        $table->string('seat');
        $table->string('status')->default('unbooked');
        $table->string('reservedBy')->nullable();
        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('bus_seats');
    }
};

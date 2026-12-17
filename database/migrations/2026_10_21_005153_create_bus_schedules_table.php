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
    Schema::create('bus_schedules', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('busId');
        $table->string('date');
        $table->string('departureTime');
        $table->string('destination');
        $table->string('origin');
        $table->unsignedBigInteger('driverId')->nullable();
        $table->unsignedBigInteger('conductorId')->nullable();
        $table->decimal('fare', 8, 2);
        $table->timestamps();
        $table->softDeletes();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('bus_schedules');
    }
};

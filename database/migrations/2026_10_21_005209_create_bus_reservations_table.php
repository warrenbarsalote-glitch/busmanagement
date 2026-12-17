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
    Schema::create('bus_reservations', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('scheduleId');
        $table->string('seat');
        $table->string('customerName');
        $table->string('customerMobile');
        $table->string('draftOff')->nullable();
        $table->decimal('amount', 8, 2);
        $table->string('status');
        $table->timestamp('bookedAt')->nullable();
        $table->timestamps();
        $table->softDeletes();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('bus_reservations');
    }
};

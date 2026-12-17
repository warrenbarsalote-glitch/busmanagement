<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('activity_logs') && ! Schema::hasColumn('activity_logs', 'deleted_at')) {
            Schema::table('activity_logs', function (Blueprint $table): void {
                $table->softDeletes();
            });
        }

        if (Schema::hasTable('activity_logs') && ! Schema::hasColumn('activity_logs', 'deleted_by_id')) {
            Schema::table('activity_logs', function (Blueprint $table): void {
                $table->foreignId('deleted_by_id')->nullable()->constrained('users')->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('activity_logs') && Schema::hasColumn('activity_logs', 'deleted_by_id')) {
            Schema::table('activity_logs', function (Blueprint $table): void {
                $table->dropConstrainedForeignId('deleted_by_id');
            });
        }

        if (Schema::hasTable('activity_logs') && Schema::hasColumn('activity_logs', 'deleted_at')) {
            Schema::table('activity_logs', function (Blueprint $table): void {
                $table->dropSoftDeletes();
            });
        }
    }
};

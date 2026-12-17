<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('roles') && !Schema::hasColumn('roles', 'deleted_at')) {
            Schema::table('roles', fn (Blueprint $t) => $t->softDeletes());
        }
        if (Schema::hasTable('permissions') && !Schema::hasColumn('permissions', 'deleted_at')) {
            Schema::table('permissions', fn (Blueprint $t) => $t->softDeletes());
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('roles', 'deleted_at')) {
            Schema::table('roles', fn (Blueprint $t) => $t->dropSoftDeletes());
        }
        if (Schema::hasColumn('permissions', 'deleted_at')) {
            Schema::table('permissions', fn (Blueprint $t) => $t->dropSoftDeletes());
        }
    }
};
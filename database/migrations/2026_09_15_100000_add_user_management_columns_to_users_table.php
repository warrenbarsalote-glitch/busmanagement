<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            if (! Schema::hasColumn('users', 'department')) {
                $table->string('department')->nullable()->after('email');
            }

            if (! Schema::hasColumn('users', 'status')) {
                $table->enum('status', ['Active', 'Inactive'])->default('Active')->after('department');
            }

            if (! Schema::hasColumn('users', 'verified')) {
                $table->boolean('verified')->default(false)->after('status');
            }

            if (! Schema::hasColumn('users', 'is_protected')) {
                $table->boolean('is_protected')->default(false)->after('verified');
            }

            if (! Schema::hasColumn('users', 'deleted_at')) {
                $table->softDeletes();
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $columns = ['department', 'status', 'verified', 'is_protected', 'deleted_at'];

            foreach ($columns as $column) {
                if (Schema::hasColumn('users', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
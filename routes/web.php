
<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PermissionController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/login');

Route::get('/login', [AuthController::class, 'showLoginForm'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->name('login.attempt');

Route::middleware(['auth', 'active'])->group(function () {
    Route::get('/dashboard', fn () => view('app'))->name('dashboard');
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    Route::post('/permissions', [PermissionController::class, 'store']);
    Route::put('/permissions/{permissionBundle}', [PermissionController::class, 'update']);
    Route::delete('/permissions/{permissionBundle}', [PermissionController::class, 'destroy']);
});
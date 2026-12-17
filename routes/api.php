<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\MeController;
use App\Http\Controllers\Api\PermissionBundleController;
use App\Http\Controllers\Api\PermissionController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\TrashController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth'])->group(function (): void {
    Route::get('/me', MeController::class);

    Route::apiResource('users', UserController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::apiResource('roles', RoleController::class)->only(['index', 'store', 'update', 'destroy']);

    // "Add Permission" Modal
    Route::get('/permissions', [PermissionController::class, 'index']); 
    Route::post('/permissions', [PermissionBundleController::class, 'store']);
    Route::put('/permissions/{permissionBundle}', [PermissionBundleController::class, 'update']);
    Route::delete('/permissions/{permissionBundle}', [PermissionBundleController::class, 'destroy']);

    // "Add Role" Modal 
    Route::get('/roles/permissions', [PermissionBundleController::class, 'index']);
    Route::post('/roles/permissions', [PermissionBundleController::class, 'store']);
    Route::put('/roles/permissions/{permissionBundle}', [PermissionBundleController::class, 'update']);
    Route::delete('/roles/permissions/{permissionBundle}', [PermissionBundleController::class, 'destroy']);

    Route::apiResource('departments', DepartmentController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::get('/logs', [ActivityLogController::class, 'index']);
    Route::post('/logs', [ActivityLogController::class, 'store']);
    Route::delete('/logs', [ActivityLogController::class, 'clear']);
    Route::delete('/logs/{activityLog}', [ActivityLogController::class, 'destroy']);

    Route::get('/trash', [TrashController::class, 'index']);
    Route::post('/trash/{type}/{id}/restore', [TrashController::class, 'restore']);
    Route::delete('/trash/{type}/{id}', [TrashController::class, 'forceDelete']);
    Route::delete('/trash', [TrashController::class, 'empty']);
});
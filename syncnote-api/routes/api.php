<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AI\NoteAIController;
use App\Http\Controllers\NoteShareController;
use App\Http\Controllers\PublicNoteShareController;


use App\Services\GeminiService;



// AUTH
Route::prefix('v1/auth')->group(function(){
    Route::post('/register',[AuthController::class,'register']);
    Route::post('/login',[AuthController::class,'login']);
    Route::post('/logout',[AuthController::class,'logout'])->middleware('auth:sanctum');
    Route::post('/token',[AuthController::class,'tokenLogin']);
});



// NOTES
Route::prefix('v1')->middleware('auth:sanctum')->group(function(){
    Route::get('/notes',[NoteController::class,'index']);
    Route::get('/notes/{id}',[NoteController::class,'show']);
    Route::post('/notes',[NoteController::class,'store']);
    Route::put('/notes/{id}',[NoteController::class,'update']);
    Route::delete('/notes/{id}',[NoteController::class,'destroy']);

    // AI
    Route::post('/notes/{id}/summarize',[NoteAIController::class,'summarize']);
    Route::post('/notes/{id}/ask',[NoteAIController::class,'ask']);


    // Share
    Route::get('/notes/{noteId}/shares',[NoteShareController::class,'index']);
    Route::post('/notes/{id}/shares',[NoteShareController::class,'store']);
    Route::delete('/notes/{noteId}/shares/{shareId}',[NoteShareController::class,'destroy']);

});

Route::prefix('v1')->group(function(){
    Route::get('/shared/{token}',[PublicNoteShareController::class,'show']);

});


Route::get('/debug-session', function () {
    $cachedConfig = require app()->getCachedConfigPath();

    return response()->json([
        'config_value' => config('session.same_site'),

        'repository_value' => app('config')->get('session.same_site'),

        'cached_file_value' => $cachedConfig['session']['same_site'] ?? null,

        'session_config_loaded' => app('config')->has('session'),

        'all_session_config' => app('config')->get('session'),

        'opcache_enabled' => function_exists('opcache_get_status')
    ? (opcache_get_status(false)['opcache_enabled'] ?? false)
    : false,

'opcache_validate_timestamps' => ini_get('opcache.validate_timestamps'),

'opcache_revalidate_freq' => ini_get('opcache.revalidate_freq'),
'config_repository_object' => spl_object_id(app('config')),
'request_id' => uniqid('debug_', true),

    ]);
});
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');







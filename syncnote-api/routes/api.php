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
    $sessionConfig = require config_path('session.php');
    $cachedConfig = require app()->getCachedConfigPath();

    return response()->json([
        'environment_value' => env('SESSION_SAME_SITE'),
        'config_value' => config('session.same_site'),
        'fresh_file_value' => $sessionConfig['same_site'],
        'cached_file_value' => $cachedConfig['session']['same_site'] ?? null,
        'config_cached' => app()->configurationIsCached(),
    ]);
});
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');







<?php

namespace App\Http\Controllers;

use App\Models\NoteShare;
use Illuminate\Http\Request;

class PublicNoteShareController extends Controller
{
    //
    public function show(string $token)
{
    $tokenHash = hash('sha256', $token);

    $share = NoteShare::where('token_hash', $tokenHash)
        ->whereNull('revoked_at')
        ->first();

    if (!$share) {
        abort(404, 'Share link not found or expired.');
    }

    if ($share->expires_at && now()->greaterThanOrEqualTo($share->expires_at)) {
        abort(404, 'Share link not found or expired.');
    }

    return response()->json([
        'note' => [
            'id' => $share->note->id,
            'title' => $share->note->title,
            'content' => $share->note->content,
        ],
        'permission' => $share->permission,
    ]);
}
    
}

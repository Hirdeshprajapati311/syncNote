<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class NoteShareController extends Controller
{
    public function index(Request $request, int $noteId){
        $note = $request->user()->notes()->findOrFail($noteId);

        $shares = $note->shares()->latest()->get();
        return response()->json([
            'shares'=>$shares->map(function($share){
                return [
                    'id'=>$share->id,
                    'permission'=>$share->permission,
                    'expires_at'=>$share->expires_at,
                    'revoked_at'=>$share->revoked_at,
                    'created_at'=>$share->created_at,
                    'is_active'=>is_null($share->revoked_at) && (is_null($share->expires_at) || $share->expires_at->isFuture()),
                ];
            }),
        ]);

    }
    public function store(Request $request, int $id){
        $note = $request->user()->notes()->findOrFail($id);

        $token = bin2hex(random_bytes(32));

        $share = $note->shares()->create([
            'token_hash'=>hash('sha256',$token),
            'permission'=>'viewer',
        ]);

        return response()->json([
            'message'=>'Share link created successfully',
            'share'=>[
                'id'=>$share->id,
                'permission'=>$share->permission,
            ],
            'token'=>$token,
        ],201);
    }

    public function destroy(Request $request, int $noteId, int $shareId){
        $note = $request->user()->notes()->findOrFail($noteId);
        $share = $note->shares()->findOrFail($shareId);
        $share->update([
            'revoked_at'=>now(),
        ]);
        return response()->json([
            'message'=>"Share link revoked successfully"
        ]);
    }
}

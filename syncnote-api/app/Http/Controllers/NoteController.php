<?php

namespace App\Http\Controllers;
use App\Models\Note;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class NoteController extends Controller
{
    //
    public function index(){
        $user = auth()->user();

        $notes = Cache::remember("notes.user.{$user->id}",
        60,
        fn()=>$user->notes()->get()->toArray());
        

        // $notes = $user->notes()->get()->toArray();
        return response()->json([
            'notes'=>$notes
        ]);
    }

    public function show(Request $request, string $id){
        $note = $request->user()->notes()->findOrFail($id);
        return response()->json(['note'=>$note]);
    }

    public function update(Request $request, string $id){
        $validated = $request->validate([
            'title'=>'sometimes|required|string|max:255',
            'content'=>'sometimes|required|string',
            'is_favorite' => 'sometimes|boolean',
        ]);
        $note = $request->user()->notes()->findOrFail($id);

        $note->update($validated);

        Cache::forget("notes.user.{$note->user_id}");

        return response()->json([
            "message"=>'Note updated successfully',
            'note'=>$note,
        ]);
    }

    public function store(Request $request){
        $validated = $request->validate([
            'title'=>'required|string|max:255',
            'content'=>'required|string'
        ]);
        $note = $request->user()->notes()->create($validated);
        Cache::forget("notes.user.{$note->user_id}");
        return response()->json([
            "message"=>'Note create successfully',
            "note"=>$note
        ],201);
    }

    public function destroy(string $id)
{
    $note = request()->user()->notes()->findOrFail($id);

    $userId = $note->user_id;


    $note->delete();

    Cache::forget("notes.user.{$userId}");

    return response()->json([
        'message' => 'Note deleted successfully',
    ]);
}
}

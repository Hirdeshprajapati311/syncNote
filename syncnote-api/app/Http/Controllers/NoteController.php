<?php

namespace App\Http\Controllers;
use App\Models\Note;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    //
    public function index(){
        $notes = auth()->user()->notes;
        return response()->json([
            'notes'=>$notes
        ]);
    }

    public function show(string $id){
        return $id->note;
    }

    public function update(Request $request, string $id){
        $validated = $request->validate([
            'title'=>'sometimes|required|string|max:255',
            'content'=>'sometimes|required|string',
            'is_favorite' => 'sometimes|boolean',
        ]);
        $note = $request->user()->notes()->findOrFail($id);

        $note->update($validated);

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
        return response()->json([
            "message"=>'Note create successfully',
            "note"=>$note
        ],201);
    }

    public function destroy(string $id)
{
    $note = request()->user()->notes()->findOrFail($id);

    $note->delete();

    return response()->json([
        'message' => 'Note deleted successfully',
    ]);
}
}

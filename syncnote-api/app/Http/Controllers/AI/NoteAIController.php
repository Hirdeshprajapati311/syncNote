<?php

namespace App\Http\Controllers\AI;

use RuntimeException;
use Illuminate\Http\Client\ConnectionException;
use App\Http\Controllers\Controller;
use App\Services\GeminiService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;


class NoteAIController extends Controller{
  public function summarize(
    Request $request,
    GeminiService $gemini,
    string $id
  ){
    $note = $request->user()->notes()->findOrFail($id);

    $summaryIsStale = !$note->summary || !$note->summary_for_updated_at || !$note->summary_for_updated_at->equalTo($note->updated_at) || !$note->summary_generated_at || $note->summary_generated_at->lt(now()->subDays(7));

    if($summaryIsStale){
      $noteVersion = $note->updated_at;

      try{
      $summary = $gemini->summarize($note->content);
      }catch(RuntimeException | ConnectionException $exception){
        logger()->error('Note summarization failed',['note_id'=>$note->id, "error"=>$exception->getMessage(),]);
        return response()->json([
          'message'=>'Unable to generate summary right now. Please try again later.'
        ],503);
      }

      $updated = DB::table('notes')->where('id',$note->id)->where('updated_at',$noteVersion)->update([
        'summary'=>$summary,
        'summary_for_updated_at'=>$noteVersion,
        'summary_generated_at'=>now(),
      ]);

      if($updated === 0){
        return response()->json([
          'message'=>'The note changed while generating the summary. Please try again.'
        ],409);
      }
      return response()->json([
        'summary'=>$summary,
        'cached'=>false
      ]);
    }

    return response()->json([
      'summary'=>$note->summary,
      'cached'=>true,
    ]);
  }




  public function ask(Request $request, GeminiService $gemini,string $id){
    $validated = $request->validate([
      'prompt'=>['required','string','max:2000'],
      'history'=>['sometimes','array','max:20'],
      'history.*.role' => [
        'required',
        'in:user,assistant'
      ],
      'history.*.content'=>[
        'required',
        'string',
        'max:4000',
      ],
    ]);

    
  $note = $request->user()->notes()->findOrFail($id);

  try{
    $answer = $gemini->ask($note->content,$validated['prompt'],$validated['history'] ?? []);
  }catch(RuntimeException | ConnectionException $exception){
    logger()->error('Note AI question failed',[
      'note_id'=>$note->id,
      'error'=>$exception->getMessage(),
    ]);
    return response()->json([
      'message'=>'Unable to answer your question right now. Please try again later.',
    ],503);
  }
  return response()->json([
    'answer'=>$answer,
  ]);
  }

}

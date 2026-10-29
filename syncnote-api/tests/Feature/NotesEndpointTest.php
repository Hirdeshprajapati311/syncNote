<?php
namespace Tests\Feature;

use App\Models\Note;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NotesEndpointTest extends TestCase{
  use RefreshDatabase;

  public function test_authenticated_user_can_fetch_their_notes():void{

  $user = new User();

  $user->name = 'Benchmark User';
  $user->email = 'benchmark@example.com';
  $user->password = bcrypt('password');
  $user->save();
    

    $note = new Note([
      'title'=>'Benchmark note',
      'content'=>'Testing the notes endpoint',
    ]);
    $user->notes()->save($note);

    $this->actingAs($user);
    $response = $this->getJson('/api/v1/notes');

    $response->assertOk()->assertJsonCount(1,'notes')->assertJsonPath('notes.0.title','Benchmark note');
  }
}



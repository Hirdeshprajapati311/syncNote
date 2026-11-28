<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NoteShare extends Model
{
    protected $fillable = [
        'note_id',
        'token_hash',
        'permission',
        'expires_at',
        'revoked_at',
    ];

    protected function casts():array{
        return [
            'expires_at'=>'datetime',
            'revoked_at'=>'datetime',
        ];
    }

    public function note():BelongsTo{
        return $this->belongsTo(Note::class);
    }
}

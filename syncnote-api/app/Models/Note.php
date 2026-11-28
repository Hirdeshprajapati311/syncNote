<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Note extends Model
{
    protected $fillable=[
        'user_id',
        'title',
        'content',
        'is_favorite',
        'summary',
        'summary_for_updated_at',
    ];

    public function user():BelongsTo{
        return $this->belongsTo(User::class);
    }

    public function shares():HasMany{
        return $this->hasMany(NoteShare::class);
    }

    protected function casts():array{
        return [
            'is_favorite'=>'boolean',
            'summary_for_updated_at'=>'datetime',
            'summary_generated_at'=>'datetime'
        ];
    }

    

}

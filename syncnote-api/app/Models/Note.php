<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\BelongsTo;

class Note extends Model
{
    protected $fillable=[
        'user_id',
        'title',
        'content',
        'is_favorite'
    ];

    public function user():BelongsTo{
        return $this->belongsTo(User::class);
    }

    protected function casts():array{
        return [
            'is_favorite'=>'boolean',
        ];
    }

}

<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Synthetic only; real consumers use their existing Team model. */
final class Team extends Model
{
    public $timestamps = false;
}

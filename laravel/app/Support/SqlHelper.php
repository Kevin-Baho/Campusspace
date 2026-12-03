<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class SqlHelper
{
    /**
     * Pencarian substring case-insensitive yang aman di PostgreSQL, MySQL, dan SQLite.
     */
    public static function applyLike(Builder $query, array $columns, string $term): Builder
    {
        $escaped = addcslashes($term, '\\%_');
        $pattern = "%{$escaped}%";
        $driver = DB::connection()->getDriverName();

        return $query->where(function (Builder $sub) use ($columns, $pattern, $driver) {
            foreach ($columns as $i => $col) {
                $method = $i === 0 ? 'where' : 'orWhere';
                if ($driver === 'pgsql') {
                    $sub->{$method}($col, 'ilike', $pattern);
                } else {
                    $sub->{$method}($col, 'like', $pattern);
                }
            }
        });
    }
}

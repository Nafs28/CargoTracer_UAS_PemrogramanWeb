<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GpsPing extends Model
{
    use HasFactory;

    protected $fillable = [
        'shipment_id',
        'device_id',
        'device_name',
        'latitude',
        'longitude',
        'speed_kmh',
        'heading',
        'accuracy_m',
        'battery_level',
        'recorded_at',
    ];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
        'speed_kmh' => 'float',
        'heading' => 'float',
        'accuracy_m' => 'float',
        'battery_level' => 'integer',
        'recorded_at' => 'datetime',
    ];

    public function shipment(): BelongsTo
    {
        return $this->belongsTo(Shipment::class);
    }
}

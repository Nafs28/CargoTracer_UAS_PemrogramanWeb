<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GpsPing;
use App\Models\Shipment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GpsController extends Controller
{
    /**
     * Ingest GPS coordinates from an authenticated web/mobile tracker (Sanctum).
     */
    public function ping(Request $request): JsonResponse
    {
        $ping = $this->recordPing($request);

        return response()->json([
            'success' => true,
            'message' => 'Koordinat GPS berhasil direkam.',
            'data' => $ping->load('shipment:id,shipment_number,current_status'),
        ], 201);
    }

    /**
     * Ingest GPS coordinates from a physical IoT/GPS hardware device using X-Device-Key.
     */
    public function ingest(Request $request): JsonResponse
    {
        $providedKey = $request->header('X-Device-Key') ?? $request->input('device_key');
        $expectedKey = config('cargotrace.gps_device_key');

        if (! $providedKey || ! hash_equals((string) $expectedKey, (string) $providedKey)) {
            return response()->json([
                'success' => false,
                'message' => 'Device key tidak valid.',
            ], 401);
        }

        $ping = $this->recordPing($request);

        return response()->json([
            'success' => true,
            'message' => 'Telemetri perangkat fisik berhasil diterima.',
            'data' => $ping->load('shipment:id,shipment_number,current_status'),
        ], 201);
    }

    /**
     * Return the latest live position and recent trail for each active GPS device.
     */
    public function live(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = GpsPing::with('shipment:id,shipment_number,current_status,customer_id')
            ->latest('recorded_at')
            ->latest('id');

        if ($user && $user->isCustomer()) {
            $query->whereHas('shipment', fn ($q) => $q->where('customer_id', $user->id));
        }

        $pings = $query->limit(300)->get();

        $devices = $pings->groupBy('device_id')->map(function ($devicePings) {
            $latest = $devicePings->first();
            $trail = $devicePings->take(30)->reverse()->values()->map(fn ($p) => [
                $p->latitude,
                $p->longitude,
            ]);

            return [
                'device_id' => $latest->device_id,
                'device_name' => $latest->device_name ?: $latest->device_id,
                'shipment_id' => $latest->shipment_id,
                'shipment_number' => $latest->shipment?->shipment_number,
                'shipment_status' => $latest->shipment?->current_status,
                'latitude' => $latest->latitude,
                'longitude' => $latest->longitude,
                'speed_kmh' => $latest->speed_kmh,
                'heading' => $latest->heading,
                'accuracy_m' => $latest->accuracy_m,
                'battery_level' => $latest->battery_level,
                'recorded_at' => $latest->recorded_at?->toIso8601String(),
                'trail' => $trail,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'data' => $devices,
        ]);
    }

    /**
     * Return recent coordinate history for a specific physical GPS device.
     */
    public function history(Request $request, string $deviceId): JsonResponse
    {
        $user = $request->user();

        $query = GpsPing::with('shipment:id,shipment_number,customer_id')
            ->where('device_id', $deviceId)
            ->latest('recorded_at')
            ->latest('id');

        if ($user && $user->isCustomer()) {
            $query->whereHas('shipment', fn ($q) => $q->where('customer_id', $user->id));
        }

        return response()->json([
            'success' => true,
            'data' => $query->limit(50)->get(),
        ]);
    }

    /**
     * Validate and persist a GPS ping from either web or hardware ingestion.
     */
    protected function recordPing(Request $request): GpsPing
    {
        $validated = $request->validate([
            'device_id' => ['required', 'string', 'max:64'],
            'device_name' => ['nullable', 'string', 'max:120'],
            'shipment_id' => ['nullable', 'integer', 'exists:shipments,id'],
            'shipment_number' => ['nullable', 'string', 'exists:shipments,shipment_number'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'speed_kmh' => ['nullable', 'numeric', 'min:0', 'max:2000'],
            'heading' => ['nullable', 'numeric', 'between:0,360'],
            'accuracy_m' => ['nullable', 'numeric', 'min:0', 'max:100000'],
            'battery_level' => ['nullable', 'integer', 'between:0,100'],
        ]);

        $shipmentId = $validated['shipment_id'] ?? null;
        if (! $shipmentId && ! empty($validated['shipment_number'])) {
            $shipmentId = Shipment::where('shipment_number', $validated['shipment_number'])->value('id');
        }

        return GpsPing::create([
            'shipment_id' => $shipmentId,
            'device_id' => $validated['device_id'],
            'device_name' => $validated['device_name'] ?? null,
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'speed_kmh' => $validated['speed_kmh'] ?? null,
            'heading' => $validated['heading'] ?? null,
            'accuracy_m' => $validated['accuracy_m'] ?? null,
            'battery_level' => $validated['battery_level'] ?? null,
            'recorded_at' => now(),
        ]);
    }
}

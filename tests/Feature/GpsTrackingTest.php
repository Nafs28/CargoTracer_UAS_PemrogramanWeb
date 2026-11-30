<?php

namespace Tests\Feature;

use App\Models\Carrier;
use App\Models\Location;
use App\Models\Shipment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GpsTrackingTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_device_can_send_gps_ping_and_fetch_live_trail(): void
    {
        $operator = User::factory()->create(['role' => 'operator']);

        $this->actingAs($operator)->postJson('/api/gps/ping', [
            'device_id' => 'GPS-HP-01',
            'device_name' => 'HP Kurir',
            'latitude' => -6.1018,
            'longitude' => 106.8833,
            'speed_kmh' => 24.5,
            'accuracy_m' => 12.0,
        ])->assertStatus(201)
            ->assertJsonPath('data.device_id', 'GPS-HP-01');

        $this->actingAs($operator)->postJson('/api/gps/ping', [
            'device_id' => 'GPS-HP-01',
            'device_name' => 'HP Kurir',
            'latitude' => -6.1050,
            'longitude' => 106.8900,
            'speed_kmh' => 30.0,
            'accuracy_m' => 10.0,
        ])->assertStatus(201);

        $live = $this->actingAs($operator)->getJson('/api/gps/live')
            ->assertStatus(200);

        $live->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.device_id', 'GPS-HP-01')
            ->assertJsonPath('data.0.latitude', -6.105)
            ->assertJsonCount(2, 'data.0.trail');

        $this->actingAs($operator)->getJson('/api/gps/devices/GPS-HP-01/history')
            ->assertStatus(200)
            ->assertJsonCount(2, 'data');
    }

    public function test_hardware_iot_device_ingestion_requires_valid_device_key(): void
    {
        $this->postJson('/api/gps/ingest', [
            'device_id' => 'ESP32-01',
            'latitude' => 1.2644,
            'longitude' => 103.8220,
        ], ['X-Device-Key' => 'wrong-key'])->assertStatus(401);

        $this->postJson('/api/gps/ingest', [
            'device_id' => 'ESP32-01',
            'device_name' => 'Tracker Kapal A1',
            'latitude' => 1.2644,
            'longitude' => 103.8220,
            'speed_kmh' => 18.2,
            'battery_level' => 92,
        ], ['X-Device-Key' => config('cargotrace.gps_device_key')])
            ->assertStatus(201)
            ->assertJsonPath('data.battery_level', 92);
    }

    public function test_customer_only_sees_gps_pings_for_own_shipments(): void
    {
        $customerA = User::factory()->create(['role' => 'customer']);
        $customerB = User::factory()->create(['role' => 'customer']);
        $carrier = Carrier::create(['name' => 'Maersk', 'code' => 'MAEU']);
        $origin = Location::create(['name' => 'Jakarta', 'code' => 'IDJKT', 'type' => 'port', 'country' => 'ID', 'latitude' => -6.1, 'longitude' => 106.8]);
        $dest = Location::create(['name' => 'Singapore', 'code' => 'SGSIN', 'type' => 'port', 'country' => 'SG', 'latitude' => 1.26, 'longitude' => 103.82]);

        $shipmentA = Shipment::create([
            'shipment_number' => 'CT-GPS-001',
            'customer_id' => $customerA->id,
            'carrier_id' => $carrier->id,
            'origin_id' => $origin->id,
            'destination_id' => $dest->id,
            'current_status' => 'IN_TRANSIT',
        ]);

        $shipmentB = Shipment::create([
            'shipment_number' => 'CT-GPS-002',
            'customer_id' => $customerB->id,
            'carrier_id' => $carrier->id,
            'origin_id' => $origin->id,
            'destination_id' => $dest->id,
            'current_status' => 'IN_TRANSIT',
        ]);

        $this->postJson('/api/gps/ingest', [
            'device_id' => 'DEV-A',
            'shipment_number' => 'CT-GPS-001',
            'latitude' => -6.1,
            'longitude' => 106.8,
        ], ['X-Device-Key' => config('cargotrace.gps_device_key')])->assertStatus(201);

        $this->postJson('/api/gps/ingest', [
            'device_id' => 'DEV-B',
            'shipment_number' => 'CT-GPS-002',
            'latitude' => 1.26,
            'longitude' => 103.82,
        ], ['X-Device-Key' => config('cargotrace.gps_device_key')])->assertStatus(201);

        $this->actingAs($customerA)->getJson('/api/gps/live')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.device_id', 'DEV-A');
    }
}

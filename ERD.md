# Entity Relationship Diagram (ERD) — CargoTrace

Dokumen ini menggambarkan skema relasi database **CargoTrace** (10 tabel inti) sesuai migrasi Laravel dan database MySQL `cargotrace`.

![ERD CargoTrace](erd-cargotrace.png)

> File gambar tersedia dalam format resolusi tinggi: [erd-cargotrace.png](erd-cargotrace.png) dan vektor [erd-cargotrace.svg](erd-cargotrace.svg).

---

## Diagram ERD (Mermaid)

```mermaid
erDiagram
    users ||--o{ shipments : "places (customer_id)"
    carriers ||--o{ shipments : "transports (carrier_id)"
    locations ||--o{ shipments : "origin (origin_id)"
    locations ||--o{ shipments : "destination (destination_id)"
    shipments ||--o{ shipment_items : "contains (shipment_id)"
    shipments ||--o{ tracking_events : "logs (shipment_id)"
    locations ||--o{ tracking_events : "located_at (location_id)"
    users ||--o{ tracking_events : "created_by (created_by)"
    shipments ||--o{ shipment_exceptions : "has (shipment_id)"
    users ||--o{ shipment_exceptions : "reports (reported_by)"
    shipments ||--o{ gps_pings : "tracks (shipment_id)"
    users ||--o{ notifications : "receives (user_id)"
    shipments ||--o{ notifications : "triggers (shipment_id)"
    users ||--o{ audit_logs : "performs (user_id)"

    users {
        bigint id PK
        varchar name
        varchar email UK
        timestamp email_verified_at
        varchar password
        enum role "admin, operator, customer"
        varchar phone
        varchar remember_token
        timestamp created_at
        timestamp updated_at
    }

    carriers {
        bigint id PK
        varchar name
        varchar code UK
        varchar contact_email
        varchar contact_phone
        text address
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    locations {
        bigint id PK
        varchar name
        varchar code UK
        enum type "port, warehouse, hub, customs, airport, depot"
        text address
        varchar city
        varchar country
        decimal latitude
        decimal longitude
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    shipments {
        bigint id PK
        varchar shipment_number UK
        bigint customer_id FK
        bigint carrier_id FK
        bigint origin_id FK
        bigint destination_id FK
        enum current_status "CREATED, BOOKED, PICKED_UP, IN_TRANSIT, DELIVERED, CANCELLED"
        varchar cargo_type
        decimal weight
        decimal volume
        text description
        datetime expected_departure
        datetime expected_arrival
        datetime estimated_arrival
        boolean is_delayed
        decimal delay_hours
        enum delay_severity "LOW, MEDIUM, HIGH"
        text delay_reason
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }

    shipment_items {
        bigint id PK
        bigint shipment_id FK
        varchar item_name
        int quantity
        decimal weight
        text description
        timestamp created_at
        timestamp updated_at
    }

    tracking_events {
        bigint id PK
        bigint shipment_id FK
        bigint location_id FK
        varchar status_type
        datetime event_time
        decimal latitude
        decimal longitude
        text description
        bigint created_by FK
        timestamp created_at
        timestamp updated_at
    }

    shipment_exceptions {
        bigint id PK
        bigint shipment_id FK
        enum exception_type "CUSTOMS_HOLD, WEATHER_DELAY, PORT_CONGESTION, DAMAGED, MISROUTED, DOCUMENTATION_ISSUE"
        enum severity "LOW, MEDIUM, HIGH"
        enum status "OPEN, INVESTIGATING, RESOLVED"
        text notes
        bigint reported_by FK
        datetime resolved_at
        timestamp created_at
        timestamp updated_at
    }

    notifications {
        bigint id PK
        bigint user_id FK
        bigint shipment_id FK
        varchar title
        text message
        varchar type
        boolean is_read
        timestamp created_at
        timestamp updated_at
    }

    audit_logs {
        bigint id PK
        bigint user_id FK
        varchar action
        varchar auditable_type
        bigint auditable_id
        json old_values
        json new_values
        varchar ip_address
        timestamp created_at
        timestamp updated_at
    }

    gps_pings {
        bigint id PK
        bigint shipment_id FK
        varchar device_id
        varchar device_name
        decimal latitude
        decimal longitude
        decimal speed_kmh
        decimal heading
        decimal accuracy_m
        tinyint battery_level
        timestamp recorded_at
        timestamp created_at
        timestamp updated_at
    }
```

---

## Ringkasan Relasi Antar Tabel

| Relasi | Kardinalitas | Foreign Key | Keterangan |
| :--- | :---: | :--- | :--- |
| `users` → `shipments` | `1 : N` | `shipments.customer_id` | Satu pelanggan dapat memiliki banyak order kargo |
| `carriers` → `shipments` | `1 : N` | `shipments.carrier_id` | Satu armada mengangkut banyak kargo |
| `locations` → `shipments` | `1 : N` | `shipments.origin_id`, `destination_id` | Pelabuhan/hub asal dan tujuan pengiriman |
| `shipments` → `shipment_items` | `1 : N` | `shipment_items.shipment_id` | Daftar item manifest di dalam satu kargo |
| `shipments` → `tracking_events` | `1 : N` | `tracking_events.shipment_id` | Riwayat kronologis (append-only) pelacakan kargo |
| `locations` → `tracking_events` | `1 : N` | `tracking_events.location_id` | Lokasi hub/pelabuhan saat milestone dicatat (nullable) |
| `users` → `tracking_events` | `1 : N` | `tracking_events.created_by` | Operator/Admin yang mencatat milestone |
| `shipments` → `shipment_exceptions` | `1 : N` | `shipment_exceptions.shipment_id` | Insiden/kendala yang terjadi pada kargo |
| `users` → `shipment_exceptions` | `1 : N` | `shipment_exceptions.reported_by` | Pelapor kendala (nullable) |
| `shipments` → `gps_pings` | `1 : N` | `gps_pings.shipment_id` | Telemetri GPS real-time perangkat fisik/web (nullable) |
| `users` → `notifications` | `1 : N` | `notifications.user_id` | Penerima notifikasi in-app |
| `shipments` → `notifications` | `1 : N` | `notifications.shipment_id` | Kargo pemicu notifikasi (nullable) |
| `users` → `audit_logs` | `1 : N` | `audit_logs.user_id` | Aktor yang melakukan mutasi (polymorphic via `auditable_type` + `auditable_id`) |

> **Catatan:** Selain 10 tabel inti di atas, Laravel juga membuat tabel sistem (`personal_access_tokens`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `sessions`, `password_reset_tokens`, `migrations`).

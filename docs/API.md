# API REST - Sandbox Foundry

## Authentification

Toutes les requêtes nécessitent un header `Authorization: Bearer <token>` sauf `/health` et `/metrics`.

## Endpoints

### Health Check

```http
GET /health
```

Réponse: `200 OK` avec corps `"OK"`

### Enveloppes d'exécution

#### Créer une enveloppe

```http
POST /api/v1/envelopes
Content-Type: application/json

{
  "command": ["python", "-c", "print('hello')"],
  "timeout_ms": 5000,
  "memory_limit_mb": 128,
  "cpu_limit_percent": 50,
  "network_enabled": false,
  "seccomp_profile": "default"
}
```

Réponse: `201 Created`
```json
{
  "id": "env-a1b2c3d4",
  "status": "creating",
  "config": { ... },
  "created_at": 1716728000000
}
```

#### Lister les enveloppes

```http
GET /api/v1/envelopes
```

Réponse: `200 OK`
```json
[
  {
    "id": "env-a1b2c3d4",
    "status": "running",
    "config": { ... },
    "created_at": 1716728000000,
    "resource_usage": {
      "memory_rss_kb": 12345,
      "cpu_time_us": 50000
    }
  }
]
```

#### Exécuter du code

```http
POST /api/v1/execute
Content-Type: application/json

{
  "language": "python",
  "code": "print('isolated')",
  "timeout_ms": 3000,
  "memory_limit_mb": 64
}
```

Réponse: `200 OK`
```json
{
  "status": "completed",
  "output": "isolated",
  "envelope_id": "env-a1b2c3d4",
  "execution_time_ms": 15
}
```

### WebSocket temps réel

```websocket
GET /ws
```

Messages reçus:
```json
{
  "type": "envelope_status",
  "payload": {
    "id": "env-a1b2c3d4",
    "status": "running",
    "cpu_percent": 12.5,
    "memory_mb": 45.2
  }
}
```

Types de messages:
- `envelope_status` : Mise à jour d'une enveloppe
- `security_event` : Violation de politique
- `resource_metric` : Métrique ressource temps réel

### Métriques Prometheus

```http
GET /metrics
```

Format Prometheus exposition:
```
sandbox_envelopes_created_total 42
sandbox_active_envelopes 5
sandbox_execution_seconds_bucket{le="0.1"} 23
sandbox_policy_violations_total{type="seccomp"} 3
```
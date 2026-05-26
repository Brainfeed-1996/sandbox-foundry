# Guide de Déploiement - Sandbox Foundry

## Prérequis

- Docker >= 24.0
- Docker Compose >= 2.20
- Linux avec cgroups v2 activé
- Kernel Linux >= 5.13 (pour Landlock)

## Déploiement local

```bash
# Démarrage complet
docker-compose up -d

# Services disponibles
make dev  # Alias docker-compose up
```

Services démarrés :
| Service | Port | Description |
|---------|------|-------------|
| frontend | 3000 | Interface React |
| sandboxd | 8080 | API Rust |
| prometheus | 9090 | Métriques |
| grafana | 3001 | Dashboard observabilité |

## Configuration

### variables d'environnement

Créer `.env` :
```bash
RUST_LOG=info
JWT_SECRET=your-secret-key-here
DATABASE_URL=postgresql://...
OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4317
```

### Docker Production

```bash
# Build production
docker-compose -f docker-compose.prod.yml build

# Deploy avec scaling
docker-compose -f docker-compose.prod.yml up -d --scale sandboxd=3
```

## Helm Chart (Kubernetes)

```bash
# Installation via Helm
helm install sandbox-foundry ./helm/sandbox-foundry \
  --set image.tag=v0.1.0 \
  --set jwt.secret=your-secret
```

## TLS et HTTPS

L'image production inclut :
- Certificats via Let's Encrypt
- Redirection HTTP vers HTTPS
- HSTS headers

## Sauvegarde

```bash
# Backup Prometheus data
docker exec prometheus tar -czf - /prometheus > prometheus-backup.tar.gz

# Backup Grafana dashboards
docker exec grafana grafana-cli admin save-all-dashboards
```

## Monitoring

Alertes configurées :
- `SandboxDown` : sandboxd/health check failed
- `HighResourceUsage` : CPU/mémoire > 80%
- `PolicyViolations` : > 10 violations/minute
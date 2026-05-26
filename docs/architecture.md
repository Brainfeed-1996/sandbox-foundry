# Architecture Technique - Sandbox Foundry

## Vue d'ensemble

Sandbox Foundry implémente une architecture **cloud-native** à 3 niveaux avec isolation complète des processus.

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React 19)                      │
│  - Dashboard temps réel                                          │
│  - Playground Monaco Editor                                        │
│  - WebSocket live updates                                        │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                        BACKEND API (Go/Gin)                        │
│  - REST API /health, /api/v1/*                                  │
│  - WebSocket hub pour diffusion temps réel                       │
│  - Orchestration des enveloppes                                  │
│  - OpenTelemetry instrumentation                                 │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    RUNTIME ISOLATION (Rust)                      │
│  - Namespaces: PID, NET, MNT, USER, IPC, CGROUP                 │
│  - cgroups v2: mémoire (memory.max), CPU (cpu.max)              │
│  - seccomp-bpf: filtrage syscalls restrictive                   │
│  - Landlock LSM: contrôle accès filesystem                      │
│  - eBPF: probes pour télémétrie                               │
└─────────────────────────────────────────────────────────────────┘
```

## Composants clés

### 1. Runtime d'isolation (Rust)

Le runtime Rust fournit les primitives d'isolation bas-niveau :

- **Namespace isolation** : Chaque sandbox tourne dans son propre namespace PID, réseau isolé, montage filesystem
- **Resource governance** : cgroups v2 avec limites strictes mémoire/CPU
- **System call filtering** : seccomp profils restrictifs (interdit mount, ptrace, keyctl)
- **Execution envelopes** : Lifecycle complet avec création/destruction propre

### 2. API Orchestration (Go)

L'API Go orchestre les runtime :

- **REST endpoints** : POST /envelopes, GET /metrics, DELETE /envelopes/{id}
- **WebSocket streaming** : Updates temps réel pour le dashboard
- **gRPC client** : Communication avec le runtime Rust

### 3. Frontend React

Interface cyber-sécurité avec design système :

- **Glassmorphism** : Fonds translucides avec effet néon
- **Temps réel** : WebSocket pour flux d'événements
- **Accessibility** : WCAG 2.1 AA compliant

## Flow de données

```
1. User → Frontend (Playground) → Code submission
2. Frontend → API (POST /execute) → Job queue
3. API → Runtime Rust (gRPC) → Spawn isolated process
4. Runtime → cgroups/seccomp → Process execution
5. Runtime → OpenTelemetry → Metrics traces
6. API → Frontend (WebSocket) → Live updates
```

## Contraintes de performance

| Métrique | Cible |
|----------|-------|
| Latence API | <100ms P99 |
| Overhead isolation | <5% CPU |
| Memory overhead | <50MB/base sandbox |
| Startup time | <30s docker-compose |

## Schéma des politiques

```
Policy DSL: "cpu:50%, memory:128MB, network:none, syscalls:deny=[mount,ptrace]"

Compilation:
┌─────────────────┐
│  DSL Parser     │
└────────┬────────┘
         ▼
┌─────────────────┐
│ AST Policy      │
└────────┬────────┘
         ▼
┌─────────────────┐
│  Seccomp BPF    │→─ Filtrage syscalls
└────────┬────────┘
         ▼
┌─────────────────┐
│   cgroups v2    │→─ Limites ressources
└─────────────────┘
```
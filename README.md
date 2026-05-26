# Sandbox Foundry

**Plateforme d'exécution isolée et de runtime contraint par politiques pour charges de travail non fiables.**

[![CI/CD](https://github.com/sandbox-foundry/sandbox-foundry/workflows/CI/badge.svg)](https://github.com/sandbox-foundry/sandbox-foundry/actions)
[![Coverage](https://img.shields.io/badge/coverage-0%25-red)](https://github.com/sandbox-foundry/sandbox-foundry)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.1.0-orange)](https://github.com/sandbox-foundry/sandbox-foundry/releases)

---

## 🎯 Pourquoi ce projet est crucial

Sandbox Foundry résout un problème **coûteux** dans les systèmes modernes : l'exécution de code non fiable (CI/CD tiers, plugins, notebooks collaboratifs, microservices multi-tenant) tout en maintenant une **isolation de niveau FAANG** avec :

- **Namespaces Linux** (PID, NET, MNT, USER, IPC)
- **cgroups v2** pour le contrôle des ressources
- **seccomp-bpf** pour filtrer les syscalls
- **Landlock LSM** pour l'isolation du filesystem
- **Observabilité distribuée** via OpenTelemetry

---

## ✨ Fonctionnalités principales

| Fonctionnalité | Description |
|---------------|-----------|
| **Execution Envelope** | Créer/détruire des enveloppes d'exécution avec politiques configurables |
| **Policy Engine DSL** | Langage déclaratif pour définir les contraintes de sécurité |
| **Runtime Telemetry** | Métriques temps réel, audit trail complet, tracing distribué |
| **Containment Workflows** | Gestion graceful des OOM, timeouts, syscalls interdits |
| **Dashboard visuel** | Interface cyber-sécurité avec graphiques temps réel |

---

## 🚀 Démarrage rapide

```bash
# Cloner le repo
git clone https://github.com/sandbox-foundry/sandbox-foundry
cd sandbox-foundry

# Lancer tout l'environnement
make dev
# ou
docker-compose up -d
```

Accès aux services :
- **Frontend** : http://localhost:3000
- **API REST** : http://localhost:8080
- **Prometheus** : http://localhost:9090

---

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Frontend      │     │   Backend API    │     │   Runtime Rust   │
│  React 19 +     │◄───►│   Go + Gin       │◄───►│  Namespaces +    │
│  Tailwind       │     │   WebSocket      │     │  cgroups +       │
└─────────────────┘     └─────────────────┘     │  seccomp         │
                                                  └─────────────────┘
                                                           ▲
                                                           │
                                                  ┌────────┴────────┐
                                                  │  OpenTelemetry  │
                                                  │  Prometheus     │
                                                  │  Grafana        │
                                                  └─────────────────┘
```

---

## 📊 Démonstration

![Playground Demo](./docs/demo.gif)

Le Playground permet d'exécuter du code Python/JavaScript/Rust dans une sandbox complète avec visualisation des métriques en temps réel.

---

## 📚 Documentation

- [ARCHITECTURE.md](./docs/ARCHITECTURE.md) - Architecture détaillée
- [API.md](./docs/API.md) - Documentation API REST
- [DEPLOYMENT.md](./docs/DEPLOYMENT.md) - Guide de déploiement
- [SECURITY.md](./docs/SECURITY.md) - Politiques de sécurité
- [CONTRIBUTING.md](./docs/CONTRIBUTING.md) - Guide de contribution

---

## 🔒 Sécurité

- Principe du moindre privilège appliqué par défaut
- Aucun secret hardcodé - utilisation de variables d'environnement
- Scan SAST automatisé via GitHub Actions
- Audit de dépendances avec `cargo-audit` et `govulncheck`
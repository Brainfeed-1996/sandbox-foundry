# Politiques de Sécurité - Sandbox Foundry

## Principe du moindre privilège

Chaque sandbox démarre avec les permissions minimales nécessaires :

- **User namespace** : UID/GID mappés à non-privilégié
- **Capabilities vides** : Aucun capability POSIX par défaut
- **seccomp strict** : Liste blanche des syscalls autorisés

## Isolation des ressources

### Memory
```rust
// Limite cgroup mémoire
memory.max = 128 * 1024 * 1024 // 128MB
memory.swap.max = 0 // Pas de swap
```

### CPU
```rust
// Limite CPU cgroup
cpu.max = "50000 100000" // 50% d'un CPU
```

### Network
```rust
// Network namespace isolé par défaut
// Aucun accès réseau sauf si explicitement autorisé
```

### Filesystem
```rust
// Landlock LSM pour restrictions
// Chroot/pivot_root pour isolation
// Montage readonly sauf exceptions
```

## Profil seccomp par défaut

Syscalls interdits :
- `mount`, `umount`, `pivot_root` - Pas de changement de filesystem
- `ptrace` - Pas de debugging
- `keyctl`, `add_key` - Pas d'accès aux clés kernel
- `clone` avec flags d'isolation - Pas de conteneurs imbriqués

## Auditing

Chaque action est journalisée :
- Création/destruction d'enveloppe
- Violations de politique
- Dépassement de ressources
- Sortie du processus

Format audit trail JSON :
```json
{
  "timestamp": "2024-01-01T12:00:00Z",
  "envelope_id": "env-a1b2c3",
  "event_type": "seccomp_violation",
  "syscall": "mount",
  "details": "Tentative d'appel système bloqué"
}
```

## Variables d'environnement

```bash
# Configuration requise
SANDBOXD_LOG_LEVEL=info
SANDBOXD_MAX_ENVELOPES=100
SANDBOXD_AUDIT_LOG=/var/log/sandbox/audit.log

# Pas de secrets hardcodés
# JWT_SECRET must be set via environment
# DATABASE_URL must be set via environment
```

## CI/CD Security

- Scan SAST avec `cargo-audit` (Rust)
- Scan vulnérabilités avec `govulncheck` (Go)
- Scan npm audit (frontend)
- Dependabot automatique

## Run-time Security

- Seccomp-bpf pour filtrage
- cgroups pour DoS prevention
- Namespace isolation complète
- Landlock LSM (Linux 5.13+) pour filesystem
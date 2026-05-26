# Guide de Contribution - Sandbox Foundry

## Développement local

### Prérequis

```bash
# Outils requis
rustup >= 1.75
go >= 1.22
node >= 20
docker >= 24.0
```

### Setup

```bash
# Cloner et installer
git clone https://github.com/sandbox-foundry/sandbox-foundry
cd sandbox-foundry

# Rust
cd backend/rust
cargo build

# Go  
cd backend/go
go mod download
go build ./...

# Frontend
cd frontend
npm install
npm run dev
```

## Architecture des tests

### Backend Rust
```bash
# Tests unitaires
cargo test --lib

# Tests d'intégration
cargo test --test integration

# Coverage
cargo tarpaulin --out Xml
```

### Backend Go
```bash
# Tests
go test ./... -coverprofile=coverage.out

# Benchmarks
go test -bench=. -benchmem ./...
```

### Frontend E2E
```bash
# Playwright tests
npm run test:e2e

# Avec UI
npm run test:e2e:ui
```

## Convention de commit

Format: `<type>(<scope>): <description>`

Types :
- `feat` : Nouvelle fonctionnalité
- `fix` : Correction de bug
- `security` : Correctif sécurité
- `perf` : Amélioration performance
- `refactor` : Refactoring code

Exemple :
```
feat(runtime): ajouter support Landlock LSM
fix(api): corriger timeout des enveloppes
security(seccomp): bloquer syscall keyctl
```

## Pull Request

1. Forkez la branche `main`
2. Créez une branche feature : `git checkout -b feat/ma-fonction`
3. Committez avec les conventions
4. Ajoutez des tests (>80% coverage)
5. Ouvrez la PR avec description détaillée

## Code Review Checklist

- [ ] Pas de `unwrap()` sans justification
- [ ] Tests unitaires et E2E ajoutés
- [ ] Documentation mise à jour
- [ ] Linting passe (`npm run lint`, `cargo fmt --check`)
- [ ] Security scan à jour
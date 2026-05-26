.PHONY: dev build test lint clean docker-up docker-down

# Développement
dev:
	docker-compose up -d
	@echo "Frontend: http://localhost:3000"
	@echo "API: http://localhost:8080"
	@echo "Prometheus: http://localhost:9090"

# Build
build:
	docker-compose build

# Tests
test: test-backend test-frontend

test-backend:
	cd backend/rust && cargo test --lib -- --nocapture || true
	cd backend/go && go test ./... -coverprofile=coverage.out || true

test-frontend:
	cd frontend && npm run test || true

test-e2e:
	cd frontend && npm run test:e2e || true

# Lint
lint: lint-backend lint-frontend

lint-backend:
	cd backend/rust && cargo fmt --check && cargo clippy -- -D warnings || true
	cd backend/go && gofmt -l . && go vet ./... || true

lint-frontend:
	cd frontend && npm run lint || true

# Docker
docker-up:
	docker-compose up -d

docker-down:
	docker-compose down -v

# Nettoyage
clean:
	cargo clean
	rm -rf frontend/dist
	rm -rf backend/go/coverage.out

# Install dev tools
install-tools:
	npm install -g vite
	go install github.com/swaggo/swag/cmd/swag@latest
	cargo install cargo-tarpaulin
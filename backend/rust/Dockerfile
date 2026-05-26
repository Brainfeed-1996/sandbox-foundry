# Build runtime Rust
FROM rust:1.82-alpine AS builder

RUN apk add --no-cache musl-dev linux-headers

WORKDIR /app
COPY backend/rust/Cargo.toml backend/rust/Cargo.lock* ./
RUN mkdir src && echo "fn main() {}" > src/main.rs
RUN cargo fetch

COPY backend/rust/src ./src
RUN cargo build --release

# Runtime image
FROM alpine:3.20

# Namespaces/cgroups support requires full capabilities
RUN apk add --no-cache libc6-compat procps

COPY --from=builder /app/target/release/sandboxd /usr/local/bin/sandboxd

EXPOSE 8080
CMD ["sandboxd"]
# Build
FROM golang:1.22-alpine AS builder

WORKDIR /app
COPY backend/go/go.mod backend/go/go.sum* ./
RUN go mod download

COPY backend/go/cmd ./cmd
COPY backend/go/internal ./internal
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o api ./cmd/api

# Runtime
FROM alpine:3.20

RUN apk --no-cache add ca-certificates

COPY --from=builder /app/api /usr/local/bin/api

EXPOSE 8080
CMD ["api"]
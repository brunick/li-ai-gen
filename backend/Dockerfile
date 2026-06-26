# syntax=docker/dockerfile:1.7

# ---- Build stage ----
FROM golang:1.26-alpine AS builder

WORKDIR /src

# Cache deps first (only go.mod present, no external deps yet).
COPY go.mod ./
RUN go mod download

COPY cmd ./cmd
COPY go.mod ./

# Static build so the final image needs no libc.
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/server ./cmd/api

# ---- Runtime stage ----
FROM alpine:3.21

# ca-certificates in case OLLAMA_BASE_URL points to https at some point.
RUN apk add --no-cache ca-certificates tzdata \
    && update-ca-certificates

# Non-root user.
RUN addgroup -S app && adduser -S app -G app
USER app

WORKDIR /app
COPY --from=builder /out/server /app/server

ENV PORT=8080
EXPOSE 8080

ENTRYPOINT ["/app/server"]
FROM golang:1.23-alpine AS builder

WORKDIR /src
COPY go.mod ./
COPY cmd ./cmd
COPY internal ./internal
COPY database ./database

RUN apk add --no-cache ca-certificates

RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o /out/api ./cmd/api && \
    CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o /out/orchestrator ./cmd/orchestrator && \
    CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o /out/mail-worker ./cmd/mail-worker && \
    CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o /out/smtp-inbound ./cmd/smtp-inbound && \
    CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o /out/smtp-submission ./cmd/smtp-submission && \
    CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o /out/imap ./cmd/imap && \
    CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o /out/autoconfig ./cmd/autoconfig && \
    CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o /out/migrate ./cmd/migrate

FROM alpine:3.20

WORKDIR /app
RUN apk add --no-cache ca-certificates bash

COPY --from=builder /out/* /usr/local/bin/
COPY database /app/database
COPY docker/entrypoint.sh /entrypoint.sh

RUN chmod +x /entrypoint.sh

ENV MIDEMAIL_SERVICE=api
ENTRYPOINT ["/entrypoint.sh"]

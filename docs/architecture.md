# Architecture

## High-level design

- **Edge protocols**
  - SMTP inbound (`cmd/smtp-inbound`)
  - SMTP submission (`cmd/smtp-submission`)
  - IMAP (`cmd/imap`)
  - Autoconfig/autodiscover (`cmd/autoconfig`)
- **Control plane**
  - API (`cmd/api`)
  - Orchestrator (`cmd/orchestrator`)
- **Data plane**
  - Unified worker (`cmd/mail-worker`)
  - Redis streams (queue)
  - Postgres (durable metadata/state)
  - Object storage (raw MIME/media)

## Flow overview

1. SMTP/IMAP/API actions produce jobs/events.
2. Jobs are queued to Redis streams.
3. Orchestrator handles retries, outbox dispatch, and control loops.
4. Mail worker consumes send/receive/imap streams.
5. Postgres tracks entities and delivery state.
6. Object storage keeps large payloads and media.

## Key service responsibilities

- `cmd/api`
  - auth, org/member/invite, push APIs, export/import APIs
- `cmd/orchestrator`
  - queue orchestration and retry routing
- `cmd/mail-worker`
  - async execution for send/receive/imap jobs
- `cmd/smtp-*`
  - protocol handling and queue enqueue
- `cmd/imap`
  - mailbox protocol serving over IMAP

## Scaling model

- Scale edge gateways independently from workers.
- Scale orchestrators horizontally (control loops leader-gated where needed).
- Keep workers stateless and horizontally scalable.

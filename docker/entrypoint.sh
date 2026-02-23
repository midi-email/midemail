#!/usr/bin/env sh
set -eu

service="${MIDEMAIL_SERVICE:-api}"

case "$service" in
  api)
    exec /usr/local/bin/api
    ;;
  orchestrator)
    exec /usr/local/bin/orchestrator
    ;;
  mail-worker)
    exec /usr/local/bin/mail-worker
    ;;
  smtp-inbound)
    exec /usr/local/bin/smtp-inbound
    ;;
  smtp-submission)
    exec /usr/local/bin/smtp-submission
    ;;
  imap)
    exec /usr/local/bin/imap
    ;;
  autoconfig)
    exec /usr/local/bin/autoconfig
    ;;
  migrate)
    # Pass migration subcommands via MIDEMAIL_MIGRATE_ARGS, e.g. "up"
    args="${MIDEMAIL_MIGRATE_ARGS:-status}"
    # shellcheck disable=SC2086
    exec /usr/local/bin/migrate $args
    ;;
  *)
    echo "unknown MIDEMAIL_SERVICE: $service"
    echo "valid: api, orchestrator, mail-worker, smtp-inbound, smtp-submission, imap, autoconfig, migrate"
    exit 1
    ;;
esac

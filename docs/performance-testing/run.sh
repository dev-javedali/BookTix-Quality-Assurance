#!/usr/bin/env bash
set -euo pipefail
test "${BOOKTIX_QA_DISPOSABLE:-}" = true
test "${BOOKTIX_API_BASE:-}" = http://127.0.0.1:8080
test "${POSTGRES_DB:-}" = booktix_api_qa
: "${JMETER_HOME:?JMeter install required}"
mkdir -p performance-evidence
export PGPASSWORD="$POSTGRES_PASSWORD"
date="$(psql -XqAt -h localhost -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT to_char(starts_at AT TIME ZONE 'Asia/Karachi','YYYY-MM-DD') FROM screening WHERE screening_id=900001")"
test -n "$date"
for spec in smoke:1:3:1 baseline:10:5:3 peak:30:5:5; do
  IFS=: read -r profile users loops ramp <<<"$spec"
  "$JMETER_HOME/bin/jmeter" -n -t docs/performance-testing/booktix-load.jmx -Jusers="$users" -Jloops="$loops" -Jramp="$ramp" -Jqa.date="$date" -l "performance-evidence/$profile.jtl" -j "performance-evidence/$profile.log" -e -o "performance-evidence/$profile-html"
done
python docs/performance-testing/summarize.py performance-evidence

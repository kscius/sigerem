#!/bin/sh
# Marca migraciones como aplicadas en una BD creada previamente con `prisma db push`.
set -e
cd "$(dirname "$0")/../apps/api"
for m in 20260101_initial 20260102_indexes 20260103_audit_append_only; do
  echo "Resolving $m ..."
  npx prisma migrate resolve --applied "$m"
done
echo "Baseline complete. Run: npx prisma migrate deploy"

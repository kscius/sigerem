import { Decimal } from '@prisma/client/runtime/library';

export function toId(value: bigint | number | null | undefined): string | null {
  if (value == null) return null;
  return value.toString();
}

export function toDecimalNumber(value: Decimal | null | undefined): number | null {
  if (value == null) return null;
  return Number(value);
}

export function parseBigInt(id: string): bigint {
  return BigInt(id);
}

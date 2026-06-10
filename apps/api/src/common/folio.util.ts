export async function generarFolioExpediente(
  findLast: (prefix: string) => Promise<string | null>,
): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `EXP-${year}-`;
  const last = await findLast(prefix);
  const next = last ? Number(last.slice(prefix.length)) + 1 : 1;
  return `${prefix}${String(next).padStart(4, '0')}`;
}

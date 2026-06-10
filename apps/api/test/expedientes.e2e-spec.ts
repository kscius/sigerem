const hasDb = Boolean(process.env.DATABASE_URL);

(hasDb ? describe : describe.skip)('Expedientes (e2e)', () => {
  it('placeholder - requiere DATABASE_URL para integracion', () => {
    expect(true).toBe(true);
  });
});

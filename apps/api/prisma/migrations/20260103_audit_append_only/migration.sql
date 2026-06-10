-- Append-only guard for historial_auditoria (no UPDATE/DELETE)
CREATE OR REPLACE FUNCTION historial_auditoria_append_only()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'historial_auditoria es append-only: % no permitido', TG_OP;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_historial_auditoria_no_update ON historial_auditoria;
CREATE TRIGGER trg_historial_auditoria_no_update
  BEFORE UPDATE OR DELETE ON historial_auditoria
  FOR EACH ROW EXECUTE FUNCTION historial_auditoria_append_only();

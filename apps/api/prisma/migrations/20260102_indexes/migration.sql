-- Extension for trigram search on programa.nombre
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS programa_nombre_trgm_idx ON programa USING GIN (nombre gin_trgm_ops);

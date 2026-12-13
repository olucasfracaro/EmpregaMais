CREATE TABLE public.integracao_estado (
    id varchar(32) PRIMARY KEY,
    dados jsonb NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT integracao_estado_id_principal CHECK (id = 'principal')
);

ALTER TABLE public.integracao_estado ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.integracao_estado FROM anon, authenticated;

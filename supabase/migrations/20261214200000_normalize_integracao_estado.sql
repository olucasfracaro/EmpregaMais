ALTER TABLE public.integracao_estado
    DROP CONSTRAINT IF EXISTS integracao_estado_id_principal;

ALTER TABLE public.integracao_estado
    ALTER COLUMN id TYPE varchar(64);

ALTER TABLE public.integracao_estado
    ADD COLUMN IF NOT EXISTS nome text,
    ADD COLUMN IF NOT EXISTS cargo text,
    ADD COLUMN IF NOT EXISTS inicio date,
    ADD COLUMN IF NOT EXISTS dados_opcionais jsonb NOT NULL DEFAULT '{}'::jsonb;

DO $migration$
DECLARE
    estado_dados jsonb;
    estado_atualizado timestamptz;
    possui_dados_legados boolean;
BEGIN
    SELECT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'integracao_estado'
          AND column_name = 'dados'
    ) INTO possui_dados_legados;

    IF possui_dados_legados THEN
        EXECUTE 'SELECT dados::jsonb, updated_at FROM public.integracao_estado WHERE id = $1'
            INTO estado_dados, estado_atualizado
            USING 'principal';
        ALTER TABLE public.integracao_estado DROP COLUMN dados;
    END IF;

    IF estado_dados IS NULL THEN
        estado_dados := '{}'::jsonb;
    ELSIF jsonb_typeof(estado_dados) = 'string' THEN
        estado_dados := (estado_dados #>> '{}')::jsonb;
    END IF;

    IF jsonb_typeof(estado_dados) IS DISTINCT FROM 'object' THEN
        RAISE EXCEPTION 'integracao_estado.dados deve conter um objeto JSON';
    END IF;

    INSERT INTO public.integracao_estado
        (id, nome, cargo, inicio, dados_opcionais, updated_at)
    SELECT
        colaborador->>'id',
        colaborador->>'nome',
        colaborador->>'cargo',
        (colaborador->>'inicio')::date,
        jsonb_build_object(
            'done', COALESCE((estado_dados->'done')->(colaborador->>'id'), '{}'::jsonb),
            'st', COALESCE((estado_dados->'st')->(colaborador->>'id'), '{}'::jsonb),
            'recs', COALESCE((estado_dados->'recs')->(colaborador->>'id'), '[]'::jsonb),
            'evals', COALESCE((estado_dados->'evals')->(colaborador->>'id'), '{}'::jsonb),
            'checks', COALESCE((estado_dados->'checks')->(colaborador->>'id'), '[]'::jsonb)
        ),
        COALESCE(estado_atualizado, now())
    FROM jsonb_array_elements(COALESCE(estado_dados->'emps', '[]'::jsonb)) AS colaboradores(colaborador)
    ON CONFLICT (id) DO UPDATE
    SET nome = EXCLUDED.nome,
        cargo = EXCLUDED.cargo,
        inicio = EXCLUDED.inicio,
        dados_opcionais = EXCLUDED.dados_opcionais,
        updated_at = EXCLUDED.updated_at;

    DELETE FROM public.integracao_estado WHERE id = 'principal';
END
$migration$;

ALTER TABLE public.integracao_estado
    ALTER COLUMN nome SET NOT NULL,
    ALTER COLUMN cargo SET NOT NULL,
    ALTER COLUMN inicio SET NOT NULL;

ALTER TABLE public.integracao_estado ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.integracao_estado FROM anon, authenticated;

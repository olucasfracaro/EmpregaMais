#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
umask 077

ENV_FILE="$ROOT_DIR/.env"
MISSING=()

die() {
    printf 'Erro: %s\n' "$*" >&2
    exit 1
}

read_env_value() {
    python3 - "$ENV_FILE" "$1" <<'PY'
import json
import pathlib
import sys

path, key = sys.argv[1:]
prefix = key + "="
for line in pathlib.Path(path).read_text(encoding="utf-8").splitlines():
    if not line.startswith(prefix):
        continue
    raw = line[len(prefix):]
    if raw.startswith('"'):
        value = json.loads(raw).replace("$$", "$")
    elif raw.startswith("'") and raw.endswith("'"):
        value = raw[1:-1].replace("\\'", "'")
    else:
        value = raw
    sys.stdout.write(value)
    break
PY
}

write_env_value() {
    printf '%s\0%s\0%s' "$ENV_FILE" "$1" "$2" | python3 -c '
import json
import os
import pathlib
import sys
import tempfile

path, key, value = sys.stdin.buffer.read().split(b"\0", 2)
path, key, value = path.decode(), key.decode(), value.decode()
env_path = pathlib.Path(path)
prefix = key + "="
lines = env_path.read_text(encoding="utf-8").splitlines() if env_path.exists() else []
lines = [line for line in lines if not line.startswith(prefix)]
encoded = json.dumps(value, ensure_ascii=False).replace("$", "$$")
lines.append(f"{key}={encoded}")
fd, temp_path = tempfile.mkstemp(prefix=".env.tmp.", dir=str(env_path.parent))
try:
    os.fchmod(fd, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as temp_file:
        temp_file.write("\n".join(lines) + "\n")
    os.replace(temp_path, env_path)
    os.chmod(env_path, 0o600)
except BaseException:
    try:
        os.unlink(temp_path)
    except FileNotFoundError:
        pass
    raise
'
}

is_placeholder() {
    case "$1" in
        *your-project*|*replace-with*|*sua-empresa*)
            return 0
            ;;
        *)
            return 1
            ;;
    esac
}

ask() {
    local name="$1" label="$2" default="${3:-}" secret="${4:-}"
    local current response

    current="$(read_env_value "$name")"
    if [[ -n "$current" ]] && ! is_placeholder "$current"; then
        return
    fi

    if [[ "$secret" == "secret" ]]; then
        IFS= read -r -s -p "$label: " response
        printf '\n'
    else
        IFS= read -r -p "$label${default:+ [$default]}: " response
    fi
    response="${response:-$default}"
    [[ -n "$response" ]] || die "$name é obrigatório."
    write_env_value "$name" "$response"
}

require_command() {
    command -v "$1" >/dev/null 2>&1 || MISSING+=("$1")
}

require_command docker
require_command supabase
require_command curl
require_command node
require_command python3
require_command openssl
if ((${#MISSING[@]})); then
    die "Instale os comandos necessários: ${MISSING[*]}."
fi

read -r -a COMPOSE_CMD <<< "${COMPOSE:-docker compose}"
("${COMPOSE_CMD[@]}" version >/dev/null 2>&1) || die "Docker Compose não está disponível."

if [[ ! -f "$ENV_FILE" ]]; then
    cp "$ROOT_DIR/.env.example" "$ENV_FILE"
fi
chmod 600 "$ENV_FILE"

ask SUPABASE_PROJECT_REF "Project Ref do novo projeto Supabase"
ask SUPABASE_URL "Project URL do Supabase"
ask SUPABASE_ANON_KEY "Chave pública anon/publishable do Supabase" "" secret
ask SUPABASE_DB_HOST "Host do Session Pooler"
ask SUPABASE_DB_PORT "Porta do PostgreSQL" "5432"
ask SUPABASE_DB_NAME "Database" "postgres"
ask SUPABASE_DB_USERNAME "Usuário do Session Pooler" "postgres.$(read_env_value SUPABASE_PROJECT_REF)"
ask SUPABASE_DB_PASSWORD "Senha do PostgreSQL" "" secret
ask FRONTEND_URL "URL principal do frontend"
ask CORS_ALLOWED_ORIGINS "Origens CORS permitidas" "$(read_env_value FRONTEND_URL),http://localhost:[*]"
ask API_BASE_URL "URL da API usada pelo frontend" "http://localhost:8080"
ask API_PORT "Porta local publicada pela API" "8080"
ask SWAGGER_USERNAME "Usuário do Swagger" "admin"

if is_placeholder "$(read_env_value SWAGGER_PASSWORD)" || [[ -z "$(read_env_value SWAGGER_PASSWORD)" ]]; then
    write_env_value SWAGGER_PASSWORD "$(openssl rand -hex 24)"
    printf 'Senha forte do Swagger gerada e salva no .env.\n'
fi

if [[ -z "$(read_env_value OPENAI_API_KEY)" ]]; then
    IFS= read -r -s -p "OPENAI_API_KEY (opcional; Enter para ignorar): " response
    printf '\n'
    write_env_value OPENAI_API_KEY "$response"
fi
ask OPENAI_MODEL "Modelo OpenAI" "gpt-6-luna"

[[ "$(read_env_value SUPABASE_DB_PORT)" =~ ^[0-9]+$ ]] || die "SUPABASE_DB_PORT deve ser numérica."
[[ "$(read_env_value API_PORT)" =~ ^[0-9]+$ ]] || die "API_PORT deve ser numérica."

PROJECT_REF="$(read_env_value SUPABASE_PROJECT_REF)"
SUPABASE_URL_VALUE="$(read_env_value SUPABASE_URL)"
python3 - "$SUPABASE_URL_VALUE" "$PROJECT_REF" <<'PY'
import sys
from urllib.parse import urlparse

url, project_ref = sys.argv[1:]
parsed = urlparse(url)
if parsed.scheme != "https" or not parsed.hostname:
    raise SystemExit("SUPABASE_URL deve ser uma URL HTTPS válida.")
if parsed.hostname.endswith(".supabase.co") and parsed.hostname.split(".", 1)[0] != project_ref:
    raise SystemExit("O Project Ref não corresponde à SUPABASE_URL.")
PY
JWKS="$(curl --fail --silent --show-error --max-time 15 \
    "${SUPABASE_URL_VALUE%/}/auth/v1/.well-known/jwks.json")" \
    || die "Não foi possível consultar o endpoint JWKS do projeto Supabase."
if ! printf '%s' "$JWKS" |
    python3 -c 'import json,sys; keys=json.load(sys.stdin).get("keys", []); sys.exit(0 if any(key.get("alg") == "ES256" for key in keys) else 1)'; then
    die "O projeto não publica uma chave JWT ES256. Configure uma chave assimétrica ES256 no Supabase Auth."
fi

if [[ -f "$ROOT_DIR/supabase/.temp/project-ref" ]]; then
    LINKED_REF="$(<"$ROOT_DIR/supabase/.temp/project-ref")"
    if [[ -n "$LINKED_REF" && "$LINKED_REF" != "$PROJECT_REF" ]]; then
        printf 'Esta cópia já está vinculada a outro projeto Supabase.\n'
        IFS= read -r -p "Digite o novo Project Ref para confirmar a troca: " confirmation
        [[ "$confirmation" == "$PROJECT_REF" ]] || die "Vínculo não alterado."
    fi
fi

if ! supabase projects list >/dev/null 2>&1; then
    supabase login
fi
supabase link --project-ref "$PROJECT_REF"

printf '\nAs migrações criam tabelas e policies e pressupõem um projeto novo e vazio.\n'
IFS= read -r -p "Digite 'sim' para revisar o plano de migração: " confirmation
[[ "$confirmation" == "sim" ]] || die "Configuração do banco cancelada."

supabase db push --remote --dry-run
IFS= read -r -p "Digite exatamente '$PROJECT_REF' para aplicar as migrações: " confirmation
[[ "$confirmation" == "$PROJECT_REF" ]] || die "Aplicação das migrações cancelada."
supabase db push --remote

SUPABASE_URL="$(read_env_value SUPABASE_URL)" \
SUPABASE_ANON_KEY="$(read_env_value SUPABASE_ANON_KEY)" \
API_BASE_URL="$(read_env_value API_BASE_URL)" \
    node "$ROOT_DIR/scripts/vercel-build.cjs"

("${COMPOSE_CMD[@]}" up --build -d)

API_PORT="$(read_env_value API_PORT)"
for _ in {1..30}; do
    if curl --fail --silent "http://127.0.0.1:${API_PORT}/health" >/dev/null; then
        printf 'API saudável em http://localhost:%s\n' "$API_PORT"
        exit 0
    fi
    sleep 2
done

die "A API não ficou saudável. Consulte os logs com: ${COMPOSE_CMD[*]} logs --tail=100 spring-api"

# Instância da empresa

Este procedimento cria um projeto Supabase independente. Use um projeto novo e vazio: a primeira migração cria as tabelas-base e não deve ser aplicada sobre um banco que já tenha tabelas com esses nomes.

## 1. Criar e configurar o projeto Supabase

1. Crie um projeto na organização da empresa e escolha a região adequada. Guarde o Project Ref, a senha do banco e a URL do projeto no cofre de segredos da empresa.
2. Em **Project Settings → API**, copie a Project URL e a chave pública `anon`/publishable. Não use a chave `service_role` no frontend, no Vercel nem no arquivo `.env` desta aplicação.
3. Em **Project Settings → Database**, obtenha o host do Session Pooler, porta `5432`, database `postgres`, usuário `postgres.<project-ref>` e senha do banco. A API Java usa JDBC e precisa de conectividade de rede até esse host.
4. Em **Authentication → URL Configuration**, defina o Site URL para o domínio final do frontend e inclua os endereços de login/retorno necessários, inclusive o domínio de preview da Vercel se ele for usado.
5. Em **Authentication → Sign In / Providers**, habilite somente os métodos de login que a empresa pretende usar.
6. Configure a assinatura JWT do projeto para `ES256`. A API valida esse algoritmo e não aceitará tokens assinados com outra configuração.

## 2. Aplicar o schema, as políticas e o bucket

Para configuração guiada, instale Docker Compose, Supabase CLI, Node.js, Python 3, `curl` e OpenSSL, então execute `make setup`. O script preenche `.env`, restringe suas permissões, valida a chave JWT ES256, associa o CLI ao projeto, mostra um plano de migração e exige confirmação explícita antes de aplicar qualquer SQL remoto. Depois, gera a configuração do frontend, constrói e inicia os serviços.

Também é possível executar os passos manualmente. O repositório contém `supabase/config.jsonc` e as migrações versionadas. Instale o Supabase CLI, autentique-se e associe a cópia local ao projeto novo:

```sh
supabase login
supabase link --project-ref <PROJECT_REF>
supabase db push --remote --dry-run
supabase db push --remote
```

Revise a lista do `--dry-run` antes de aplicar. O `db push` cria as migrações na ordem dos timestamps; não edite o histórico manualmente nem use `db reset` em um projeto com dados.

As migrações criam:

| Tabela | Finalidade e relações |
| --- | --- |
| `public.candidato` | Candidatos e caminho do currículo no bucket; e-mail único. |
| `public.analise_curriculo` | Resultado JSONB, status, modelo e datas da análise; `candidato_id` referencia `candidato` com `ON DELETE CASCADE`. |
| `public.solicitante` | Dados de contato de quem solicita um orçamento; índice único por e-mail sem diferenciar maiúsculas/minúsculas. |
| `public.orcamento` | Dados da solicitação comercial; `solicitante_id` referencia `solicitante` com `ON DELETE CASCADE`. |
| `public.integracao_estado` | Uma linha por colaborador, com ID numérico, nome, cargo e data de início em colunas; `dados_opcionais` guarda status, feedbacks, avaliações e checklist. |

As tabelas de orçamento e solicitante recebem `updated_at` por trigger. As tabelas da aplicação têm RLS habilitado. As migrações `20261214200000_normalize_integracao_estado.sql` e `20261214235900_integracao_numeric_id.sql` convertem o JSONB legado, inclusive quando o objeto está armazenado como string JSON, em linhas por colaborador e IDs numéricos gerados pelo banco. O acesso aos dados passa pela API Spring, que conecta ao PostgreSQL; as migrações revogam o acesso direto às tabelas e sequências para `anon` e `authenticated`. Não crie policies de leitura/escrita direta para essas tabelas sem revisar também a autorização da API.

O bucket `curriculos` é privado, aceita somente PDF e limita cada arquivo a 5 MiB. As policies de `storage.objects` são:

| Operação | Quem | Condição |
| --- | --- | --- |
| `INSERT` | `anon` e `authenticated` | Somente objetos cujo `bucket_id` seja `curriculos`; necessário para o formulário público de candidatura. |
| `SELECT` | `authenticated` com role `admin`, `rh` ou `monitor` em `app_metadata.role` | Somente objetos do bucket `curriculos`. |
| `DELETE` | `authenticated` com role `admin` ou `rh` em `app_metadata.role` | Somente objetos do bucket `curriculos`. |
| `UPDATE` | Ninguém | Não há policy de atualização. |

O frontend gera URLs assinadas com validade de cinco minutos. O serviço de análise também baixa o PDF usando o token da sessão que iniciou a análise; portanto, a chave pública Supabase e o token do usuário precisam estar configurados. Não torne o bucket público.

## 3. Criar a configuração da aplicação

Na raiz do repositório:

```sh
cp .env.example .env
chmod 600 .env
```

Preencha os valores com os dados do projeto recém-criado:

- `SUPABASE_URL` e `SUPABASE_ANON_KEY`: Project URL e chave pública do projeto; a chave pública não substitui nem deve ser trocada pela `service_role`.
- `SUPABASE_DB_HOST`, `SUPABASE_DB_PORT`, `SUPABASE_DB_NAME`, `SUPABASE_DB_USERNAME` e `SUPABASE_DB_PASSWORD`: conexão do Session Pooler.
- `SWAGGER_USERNAME` e `SWAGGER_PASSWORD`: credenciais próprias, fortes e diferentes das credenciais do Supabase.
- `FRONTEND_URL` e `CORS_ALLOWED_ORIGINS`: domínio da empresa, sem liberar origens que não sejam necessárias. Se `CORS_ALLOWED_ORIGINS` não for informado, a configuração usa somente `FRONTEND_URL`.
- `OPENAI_API_KEY`: opcional; sem ela, a API Python usa a análise local do texto.

Mantenha `.env` fora do Git e restrinja o acesso ao arquivo no host. Nunca coloque a senha do PostgreSQL ou uma chave `service_role` em variáveis do frontend.

## 4. Criar o primeiro administrador

Crie o usuário pelo fluxo de cadastro/login da aplicação ou pelo painel de Authentication. Depois, no SQL Editor do próprio projeto, atribua a role em `app_metadata`:

```sql
UPDATE auth.users
SET raw_app_meta_data =
    COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
WHERE lower(email) = lower('admin@empresa.com')
RETURNING id, email;
```

Confirme que a consulta retornou exatamente o usuário pretendido. A pessoa deve sair e entrar novamente para receber um JWT com a nova role. As roles reconhecidas são `admin`, `rh`, `monitor` e `comercial`. Não grave roles em `user_metadata`: esse campo pode ser alterado pelo próprio usuário e não é fonte de autorização.

## 5. Publicar

Para a API em Docker, execute:

```sh
docker compose up --build -d
docker compose ps
curl --fail http://localhost:8080/health
```

Na Vercel, configure estas variáveis no projeto antes do build:

```text
VERCEL_API_URL=https://<api-publica-da-empresa>
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<chave-publica-do-projeto>
```

O build falha intencionalmente se alguma delas estiver ausente; isso evita publicar o frontend apontando para outra instância. Configure `FRONTEND_URL` e `CORS_ALLOWED_ORIGINS` na API para aceitar o domínio final. Publique a API atrás de HTTPS e mantenha a API Python acessível somente pela rede interna do Compose.

Se o frontend também for servido pelo Spring em Docker, gere `frontend/config.js` antes de construir a imagem:

```sh
API_BASE_URL=http://localhost:8080 \
SUPABASE_URL=https://<project-ref>.supabase.co \
SUPABASE_ANON_KEY=<chave-publica-do-projeto> \
npm run vercel-build
docker compose up --build -d
```

Para produção, use em `API_BASE_URL` a URL HTTPS pública da API. O arquivo gerado contém somente a URL do projeto e a chave pública Supabase; não o substitua por uma chave `service_role`.

## Revisão de migrações existentes

Se a empresa já tiver dados ou tabelas, não aplique a migração-base diretamente. Faça backup e planeje uma migração de adoção que compare o schema atual, as policies e o conteúdo do bucket com os arquivos deste repositório antes de registrar qualquer migration como aplicada.

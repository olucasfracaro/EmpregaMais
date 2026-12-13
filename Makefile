# Use: make up COMPOSE="sudo docker compose" se não estiver no grupo docker
COMPOSE ?= docker compose

.PHONY: run-local run-vercel build up down restart logs logs-python ps clean dev dev-python setup

# Sobe tudo apontando o front para o próprio servidor (http://localhost:8080)
run-local:
	FRONTEND_URL=http://localhost:8080 $(COMPOSE) up -d --build

# Sobe tudo usando o FRONTEND_URL do .env (ou o padrão da Vercel)
run-vercel:
	$(COMPOSE) up -d --build

build:
	$(COMPOSE) build

up:
	$(COMPOSE) up -d

down:
	$(COMPOSE) down

restart:
	$(COMPOSE) restart spring-api

logs:
	$(COMPOSE) logs -f --tail=100 spring-api

logs-python:
	$(COMPOSE) logs -f --tail=100 python-api

ps:
	$(COMPOSE) ps

clean:
	$(COMPOSE) down --rmi local --volumes

dev-python:
	$(COMPOSE) -f docker-compose.yml -f docker-compose.dev.yml up -d --build python-api

setup:
	bash scripts/setup.sh

# Fluxo antigo, sem Docker (útil para desenvolver com recarga rápida)
dev: dev-python
	@cd api && \
	APP_PYTHON_API_URL=http://localhost:8000 \
	FRONTEND_URL=http://localhost:8080 \
	SPRING_WEB_RESOURCES_STATIC_LOCATIONS=file:../frontend/,classpath:/static/ \
	SPRING_WEB_RESOURCES_CACHE_PERIOD=0 \
	./mvnw compile spring-boot:run \
	  -Dspring-boot.run.jvmArguments="-Djava.net.preferIPv4Stack=true" \
	  -Dspring-boot.run.arguments="--local"

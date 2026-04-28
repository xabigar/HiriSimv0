# SimHiri - Makefile
# Komando azkarrak Docker operazioetarako

.PHONY: help setup up down restart logs build clean test

# Lehenetsiak
COMPOSE := docker compose
ENV_FILE := .env

help: ## Erakutsi laguntza hau
	@echo "SimHiri - Docker Komandoak"
	@echo "=========================="
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

setup: ## Setup hasiera (.env sortu)
	@if [ ! -f $(ENV_FILE) ]; then \
		echo "📝 .env fitxategia sortzen..."; \
		cp .env.example $(ENV_FILE); \
		echo "✓ .env sortuta. Editatu eta bete balioak!"; \
	else \
		echo "✓ .env badago jada"; \
	fi

up: setup ## Abiarazi zerbitzu guztiak
	@echo "🚀 Zerbitzuak abiarazten..."
	$(COMPOSE) up -d
	@echo ""
	@echo "✓ Zerbitzuak abiarazita:"
	@echo "  Frontend:    http://localhost:3000"
	@echo "  Backend API: http://localhost:5000"
	@echo "  AI Service:  http://localhost:5001"

build: ## Berreraikuntza cache gabe
	@echo "🔨 Docker irudiak eraikitzen..."
	$(COMPOSE) build --no-cache

down: ## Gelditu zerbitzuak
	@echo "⏹️  Zerbitzuak gelditzen..."
	$(COMPOSE) down

restart: ## Berrabiarazi zerbitzu guztiak
	@echo "🔄 Zerbitzuak berrabiartzen..."
	$(COMPOSE) restart

logs: ## Ikusi log guztiak (CTRL+C irteteko)
	$(COMPOSE) logs -f

logs-backend: ## Ikusi backend log-ak
	$(COMPOSE) logs -f backend

logs-frontend: ## Ikusi frontend log-ak
	$(COMPOSE) logs -f frontend

logs-ai: ## Ikusi AI service log-ak
	$(COMPOSE) logs -f ai-service

ps: ## Ikusi zerbitzuen egoera
	$(COMPOSE) ps

clean: ## Garbitu guztia (DATUAK GALDU EGINGO DIRA!)
	@echo "⚠️  ABISUA: Datuak galdu egingo dira!"
	@read -p "Ziur zaude? [y/N] " -n 1 -r; \
	echo ""; \
	if [ "$$REPLY" = "y" ] || [ "$$REPLY" = "Y" ]; then \
		echo "🧹 Garbitzen..."; \
		$(COMPOSE) down -v; \
		docker system prune -f; \
		echo "✓ Garbiketa osatuta"; \
	else \
		echo "Eragiketa uzten."; \
	fi

backend-shell: ## Backend shell sartu
	$(COMPOSE) exec backend bash

frontend-shell: ## Frontend shell sartu
	$(COMPOSE) exec frontend sh

mongo-shell: ## MongoDB shell sartu
	$(COMPOSE) exec mongo mongosh simhiri

test-backend: ## Backend testak exekutatu
	$(COMPOSE) exec backend pytest

test-frontend: ## Frontend build egiaztapena
	$(COMPOSE) exec frontend npm run build

backup: ## MongoDB backup sortu
	@echo "💾 Backup sortzen..."
	@mkdir -p backups
	$(COMPOSE) exec -T mongo mongodump --archive --db simhiri > backups/simhiri_$$(date +%Y%m%d_%H%M%S).archive
	@echo "✓ Backup sortuta: backups/"

restore: ## MongoDB restore (BACKUP_FILE=file.archive erabili)
	@if [ -z "$(BACKUP_FILE)" ]; then \
		echo "❌ Errorea: BACKUP_FILE ezarri behar da"; \
		echo "Erabili: make restore BACKUP_FILE=backups/simhiri_20260401.archive"; \
		exit 1; \
	fi
	@echo "🔄 Restore egiten..."
	$(COMPOSE) exec -T mongo mongorestore --archive --db simhiri < $(BACKUP_FILE)
	@echo "✓ Restore osatuta"

dev: ## Garapen modua abiarazi (hot-reload)
	@if [ ! -f docker-compose.override.yml ]; then \
		echo "📝 docker-compose.override.yml sortzen..."; \
		cp docker-compose.override.yml.example docker-compose.override.yml; \
	fi
	@echo "🔧 Garapen modua abiarazten..."
	$(COMPOSE) up

prod: ## Produkzio modua abiarazi
	@if [ -f docker-compose.override.yml ]; then \
		echo "⚠️  Kontuz: docker-compose.override.yml existitzen da (garapenerako)"; \
		echo "Produkziorako, ezabatu edo aldatu izena."; \
	fi
	@echo "🚀 Produkzio modua abiarazten..."
	$(COMPOSE) -f docker-compose.yml up -d --build

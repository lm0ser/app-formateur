#!/bin/bash
set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}"
echo "╔═══════════════════════════════════════════════════════╗"
echo "║  🎓 GESTION FORMATEURS - Installation                 ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Vérifications
command -v docker >/dev/null 2>&1 || { echo -e "${RED}Docker requis${NC}"; exit 1; }
echo -e "${GREEN}✓ Docker trouvé${NC}"

if docker compose version >/dev/null 2>&1; then
    COMPOSE="docker compose"
else
    COMPOSE="docker-compose"
fi
echo -e "${GREEN}✓ Docker Compose trouvé${NC}"

# Configuration
if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${GREEN}✓ Fichier .env créé${NC}"
fi

# Build et démarrage
echo -e "\n${BLUE}Construction des images...${NC}"
$COMPOSE build

echo -e "\n${BLUE}Démarrage des services...${NC}"
$COMPOSE up -d

echo -e "\n${BLUE}Attente de la base de données...${NC}"
sleep 15

echo -e "\n${GREEN}"
echo "╔═══════════════════════════════════════════════════════╗"
echo "║  ✅ Installation terminée !                           ║"
echo "╠═══════════════════════════════════════════════════════╣"
echo "║  🌐 Application: http://localhost                     ║"
echo "║  🔌 API: http://localhost:3001/api                    ║"
echo "╠═══════════════════════════════════════════════════════╣"
echo "║  📧 Email: admin@universite.fr                        ║"
echo "║  🔑 Mot de passe: Admin123!                           ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo -e "${NC}"

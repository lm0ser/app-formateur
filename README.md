# 🎓 Gestion des Formateurs - Université

Application de gestion des formateurs pour un centre de formation universitaire.

## Fonctionnalités

- ✅ Gestion complète des formateurs (CRUD)
- ✅ Types de contrats (CDI, CDD, CDDU, Vacataire, Auto-entrepreneur)
- ✅ Gestion des heures (allouées, utilisées, maximum)
- ✅ Taux horaire personnalisable
- ✅ Multi-filières par formateur
- ✅ Compétences avec niveaux
- ✅ Upload de documents PDF
- ✅ Statistiques et dashboard
- ✅ Import/Export CSV
- ✅ Authentification (locale + LDAP)
- ✅ Interface moderne responsive

## Installation

```bash
./install.sh
```

## Accès

- **Application**: http://localhost
- **API**: http://localhost:3001/api

## Identifiants

- Email: `admin@universite.fr`
- Mot de passe: `Admin123!`

## Commandes utiles

```bash
# Voir les logs
docker-compose logs -f

# Arrêter
docker-compose down

# Redémarrer
docker-compose restart
```

## Stack technique

- Backend: Node.js, Express, Sequelize, MariaDB
- Frontend: React, TailwindCSS, React Query
- Infrastructure: Docker, Nginx

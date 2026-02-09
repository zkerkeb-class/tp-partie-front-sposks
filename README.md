https://youtu.be/A9MC2FILi68
🐱‍👤 Pokédex – TP Fullstack Pokémon
📌 Contexte

Ce projet a été réalisé dans le cadre d’un TP fullstack visant à mettre en œuvre une application web complète avec :

un backend Node.js / Express / MongoDB

un frontend React

une communication API REST

un CRUD fonctionnel

une fonctionnalité bonus

L’application reproduit le fonctionnement d’un Pokédex, avec une attention particulière portée à la structure, à l’UX et à la cohérence technique.

🧱 Architecture du projet
Backend

Node.js

Express

MongoDB (via Mongoose)

Base locale : pokedex

Collection : pokemons

Images servies statiquement (/assets, /types)

Frontend

React + Vite

react-router-dom

CSS personnalisé (inspiration Pokédex)

🔧 Fonctionnalités Backend
CRUD Pokémon

GET /api/pokemons?page=&limit=
→ Récupération paginée des Pokémon

GET /api/pokemons/:id
→ Détails d’un Pokémon

GET /api/pokemons/search?q=
→ Recherche par nom

POST /api/pokemons
→ Création d’un Pokémon personnalisé

PATCH /api/pokemons/:id
→ Modification des informations

DELETE /api/pokemons/:id
→ Suppression d’un Pokémon

Les Pokémon sont persistés en base MongoDB.

🎨 Fonctionnalités Frontend
Page Liste (Pokédex)

Affichage des Pokémon sous forme de cartes

Pagination (20 par page)

Recherche dynamique par nom

Icônes de types

Navigation vers la page détail

Page Détail Pokémon

Affichage complet des informations

Icônes de types

Modification du nom

Suppression avec confirmation

Page dédiée en plein écran

Page Création Pokémon

Création d’un Pokémon personnalisé

Choix :

nom français / anglais

types (maximum 2)

statistiques (HP, Attack, Defense, etc.)

image via URL (ou aperçu local)

Aperçu en temps réel du Pokémon

Données sauvegardées en base

⚔️ Fonctionnalité Bonus – Mode Versus

Une fonctionnalité bonus a été implémentée :

Sélection de deux Pokémon

Calcul de puissance basé sur les statistiques

Comparaison automatique

Détermination du gagnant

Interface dédiée type arène Pokémon

Cette fonctionnalité exploite les données existantes et apporte une interaction supplémentaire cohérente avec l’univers Pokémon.

🎯 Choix techniques

Pagination côté backend pour de meilleures performances

Stockage des images par URL (bonne pratique, évite le base64)

React Router avec gestion des layouts pour une UX maîtrisée

Séparation claire front / back

CSS personnalisé pour une interface proche d’un vrai Pokédex

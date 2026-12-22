# FFBA Player Lab (version avec comptes)

- `index.html` : l'application (reprise de la maquette de l'agence + connexion, codes d'invitation, questions au coach).
- `exercices.js` : la bibliothèque étendue (129 exercices en plus des 62 de `index.html`), facile à modifier ligne par ligne.
- `joueur.js` : l'espace joueur simplifié (Aujourd'hui, Carnet, Progrès, Coach, Plus) et la façon d'y ajouter un volet.
- `video.js` : l'analyse vidéo d'une action (le joueur dépose une vidéo privée, un coach de l'Académie analyse et valide) ; `video-atelier.js` : le lecteur avec ralenti et dessins. Base : `supabase/2026-12-22-videos.sql`.
- `apercu/` : l'aperçu de l'analyse vidéo avec des données fictives (`python3 apercu/construire.py DOSSIER`), non utilisé par l'appli.
- `calendriers.js` : l'onglet « Pros » (calendriers officiels, diffuseurs, résumés). Dates et diffuseurs à revoir chaque été.
- `config.js` : adresse et clé publique du projet Supabase, à remplir.
- `supabase/schema.sql` : la base de données et ses règles de sécurité, à coller une fois dans Supabase.
- `vendor/supabase.js` : bibliothèque Supabase (version 2.119.2), servie avec le site.
- `img/` : les photos.

Rôles : un coach voit tous les joueurs, leurs données, progressions, résultats d'exercices et questions.
Un académicien ne voit que son espace. Les comptes se créent uniquement avec un code d'invitation (onglet « Accès » de l'espace coach).

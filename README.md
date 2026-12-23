# FFBA Player Lab (version avec comptes)

- `index.html` : l'application (reprise de la maquette de l'agence + connexion, codes d'invitation, questions au coach).
- `exercices.js` : la bibliothèque étendue (129 exercices en plus des 62 de `index.html`), facile à modifier ligne par ligne.
  Les dosages des 12-13 ans et les exercices réservés à partir de 14 ans sont dans `PL_JEUNES`, en bas du fichier.
- `dessins.js` : les poses et les deux dessins explicatifs de chaque fiche (tableau `PL_DESSINS` : légende, scène, légende, scène). Le mode d'emploi des scènes est en haut du fichier.
- `joueurs.js` et `img/joueurs/` : les images des joueurs, calculées par `outils/joueurs/` (mode d'emploi dans son `LISEZMOI.md`). Après une nouvelle pose ou une nouvelle scène, relancer ce calcul.
- `maj.js` : prévient quand une nouvelle version est en ligne et que la page est restée ouverte.
- `joueur.js` : l'espace joueur simplifié (Aujourd'hui, Carnet, Bibliothèque, Coach, Plus) et la façon d'y ajouter un volet.
- `video.js` : l'analyse vidéo d'une action (le joueur dépose une vidéo privée, un coach de l'Académie analyse et valide) ; `video-atelier.js` : le lecteur avec ralenti et dessins. Base : `supabase/2026-12-22-videos.sql`.
- `apercu/` : l'aperçu de l'analyse vidéo avec des données fictives (`python3 apercu/construire.py DOSSIER`), non utilisé par l'appli.
- `calendriers.js` : l'onglet « Pros » (calendriers officiels, diffuseurs, résumés). Dates et diffuseurs à revoir chaque été.
- `config.js` : adresse et clé publique du projet Supabase, à remplir.
- `supabase/schema.sql` : la base de données et ses règles de sécurité, à coller une fois dans Supabase.
- `prive.js` : ce que le joueur garde pour lui (carnet Inner Game, préparation mentale). Rien de privé ne doit aller dans la fiche `joueurs`, que les coachs reçoivent.
- `mental.js` : la préparation mentale (exercices courts, page d'aide). Ce que le joueur y écrit va dans la table `prive`.
- `fred.js` : le mot de Fred, un par jour, et sa relecture dans l'espace coach. Les textes sont dans la table `mots_fred` (`supabase/2026-12-23-mots-fred.sql`) : jamais dans le dépôt, qui est public, et jamais visibles des joueurs avant l'accord de Fred.
- `fred.html` : la page où Fred répond aux textes, sans compte, avec un lien privé (`fred.html#CODE`). Base : `supabase/2026-12-23-avis-fred.sql`, qui explique comment couper l'accès. Ne jamais écrire le code dans le dépôt.
- `supabase/2026-12-22-prive.sql` : crée la table `prive`, à lancer avant de mettre `prive.js` en ligne.
- `vendor/supabase.js` : bibliothèque Supabase (version 2.119.2), servie avec le site.
- `img/` : les photos.

Rôles : un coach voit tous les joueurs, leurs données, progressions, résultats d'exercices et questions.
Un académicien ne voit que son espace. Les comptes se créent uniquement avec un code d'invitation (onglet « Accès » de l'espace coach).

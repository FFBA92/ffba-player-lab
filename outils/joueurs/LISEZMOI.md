# Les joueurs des dessins

Les joueurs des fiches sont des images calculées une fois pour toutes (`img/joueurs/`), à partir des poses et des scènes de `dessins.js`.
L'appli n'a besoin que de ces images et de `joueurs.js` : rien ici n'est chargé par les joueurs.

À relancer quand une pose, une scène ou un look change :

1. Corps en volume (à faire une fois) : `pip download anny==0.6.2 --no-deps`, décompresser le paquet, puis
   `pip install numpy` et `python3 outils/joueurs/corps.py DOSSIER/anny/data/mpfb2`.
2. `npm install three playwright` dans un dossier à part, puis `THREE=…/node_modules/three/build node outils/joueurs/generer.js`.
   Un filtre ne recalcule qu'une partie : `node outils/joueurs/generer.js 'tir|passe'`.

Le corps, les mains et le squelette viennent de MakeHuman / MPFB2 (données CC0 1.0, libres de droits). Tenue, chaussures, coiffures et ballon sont faits ici.

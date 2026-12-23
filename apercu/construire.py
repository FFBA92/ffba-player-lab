"""Fabrique l'aperçu à partir de l'appli : python3 apercu/construire.py DOSSIER"""
import pathlib, shutil, sys
ici = pathlib.Path(__file__).resolve().parent
appli, sortie = ici.parent, pathlib.Path(sys.argv[1])
sortie.mkdir(parents=True, exist_ok=True)
h = (appli / 'index.html').read_text()
def rempl(a, b):
    global h
    assert h.count(a) == 1, a
    h = h.replace(a, b)
rempl('<script src="vendor/supabase.js"></script>\n<script src="config.js"></script>', '<script src="demo.js"></script>')
rempl('<title>FFBA Player Lab</title>', '''<title>Aperçu analyse vidéo, Player Lab</title>
<meta name="claude:search" content="Aperçu cliquable de l'analyse vidéo d'une action de basket : le joueur envoie une action et pose une question, le coach remplit une grille, dessine sur l'image et valide sa réponse. Données fictives.">''')
rempl('<script src="video.js"></script>', '<script src="film.js"></script>\n<script src="video.js"></script>\n<script>DEMO.pret()</script>')
rempl('</style>\n</head>', '''#demo{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;background:var(--or);color:var(--noir);padding:8px 12px;font:600 14px var(--c);position:relative;z-index:40}
#demo button{min-height:44px;padding:8px 14px;border-radius:999px;border:1.5px solid var(--noir)}#demo button[aria-pressed=true]{background:var(--noir);color:#fff}
@media(min-width:1000px){body.j #demo{margin-left:236px}}
</style>\n</head>''')
(sortie / 'index.html').write_text(h)
for f in ('film.js', 'demo.js'): shutil.copy(ici / f, sortie / f)
for f in ('video.js', 'video-atelier.js', 'exercices.js', 'calendriers.js', 'joueur.js', 'prive.js', 'mental.js', 'fred.js'): shutil.copy(appli / f, sortie / f)
shutil.copytree(appli / 'img', sortie / 'img', dirs_exist_ok=True)

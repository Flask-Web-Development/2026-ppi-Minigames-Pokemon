from app.extensions import db
from app.models import Minigame


MINIGAMES = [
    {
        "id_minigame": 1,
        "nome_minigame": "ObliCatch",
        "descricao": "Minigame de lançamento oblíquo."
    },
    {
        "id_minigame": 2,
        "nome_minigame": "PotenVolt",
        "descricao": "Minigame de energia mecânica."
    },
    {
        "id_minigame": 3,
        "nome_minigame": "MagneGates",
        "descricao": "Minigame de portas lógicas."
    }
]


def cadastrar_minigames():
    for dados in MINIGAMES:
        minigame = db.session.get(
            Minigame,
            dados["id_minigame"]
        )

        if minigame is None:
            db.session.add(Minigame(**dados))

    db.session.commit()


from app.extensions import db
from datetime import datetime, timezone


class ProgressoUsuario(db.Model):
    __tablename__ = "progresso_usuario"

    id_progresso = db.Column(db.Integer, primary_key=True)

    id_usuario = db.Column(
        db.Integer,
        db.ForeignKey("usuario.id_usuario"),
        nullable=False
    )

    id_minigame = db.Column(
        db.Integer,
        db.ForeignKey("minigame.id_minigame"),
        nullable=False
    )

    fase_atual = db.Column(db.Integer, nullable=False, default=1)

    fases_concluidas = db.Column(
        db.JSON,
        nullable=False,
        default=list
    )

    ultima_atualizacao = db.Column(
        db.DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )

    __table_args__ = (
        db.UniqueConstraint(
            "id_usuario",
            "id_minigame",
            name="uq_progresso_usuario_minigame"
        ),
    )

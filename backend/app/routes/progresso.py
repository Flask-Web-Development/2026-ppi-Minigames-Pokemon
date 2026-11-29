
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.usuario import Usuario
from app.models.minigame import Minigame
from app.models.progresso import ProgressoUsuario
from flask_jwt_extended import jwt_required, get_jwt_identity

progresso = Blueprint(
    'progresso',
    __name__,
    url_prefix='/progresso'
)


@progresso.route('/<int:id_minigame>', methods=['GET'])
@jwt_required()
def consultar_progresso(id_minigame):
    id_usuario = int(get_jwt_identity())

    usuario = db.session.get(Usuario, id_usuario)

    if not usuario:
        return jsonify({"erro": "Usuário não encontrado"}), 404

    minigame = db.session.get(Minigame, id_minigame)

    if not minigame:
        return jsonify({"erro": "Minigame não encontrado"}), 404

    registro = ProgressoUsuario.query.filter_by(
        id_usuario=id_usuario,
        id_minigame=id_minigame
    ).first()

    if not registro:
        return jsonify({
            "id_minigame": id_minigame,
            "fase_atual": 1,
            "fases_concluidas": []
        }), 200

    return jsonify({
        "id_minigame": registro.id_minigame,
        "fase_atual": registro.fase_atual,
        "fases_concluidas": registro.fases_concluidas,
        "ultima_atualizacao": registro.ultima_atualizacao.isoformat()
    }), 200


@progresso.route('/<int:id_minigame>', methods=['PUT'])
@jwt_required()
def atualizar_progresso(id_minigame):
    id_usuario = int(get_jwt_identity())

    usuario = db.session.get(Usuario, id_usuario)

    if not usuario:
        return jsonify({"erro": "Usuário não encontrado"}), 404

    minigame = db.session.get(Minigame, id_minigame)

    if not minigame:
        return jsonify({"erro": "Minigame não encontrado"}), 404

    dados = request.get_json(silent=True)

    if not isinstance(dados, dict):
        return jsonify({"erro": "Dados não fornecidos"}), 400

    fase_concluida = dados.get('fase_concluida')

    if (
        isinstance(fase_concluida, bool)
        or not isinstance(fase_concluida, int)
        or fase_concluida < 1
    ):
        return jsonify({"erro": "Número de fase inválido"}), 400

    registro = ProgressoUsuario.query.filter_by(
        id_usuario=id_usuario,
        id_minigame=id_minigame
    ).first()

    if registro is None:
        if fase_concluida != 1:
            return jsonify({
                "erro": "Você precisa concluir as fases em ordem."
            }), 409

        registro = ProgressoUsuario(
            id_usuario=id_usuario,
            id_minigame=id_minigame,
            fase_atual=1,
            fases_concluidas=[]
        )

        db.session.add(registro)

    elif fase_concluida > registro.fase_atual:
        return jsonify({
            "erro": "Você precisa concluir as fases em ordem."
        }), 409

    fases = list(registro.fases_concluidas or [])

    if fase_concluida not in fases:
        fases.append(fase_concluida)
        fases.sort()

    registro.fases_concluidas = fases

    if fase_concluida == registro.fase_atual:
        registro.fase_atual += 1

    db.session.commit()

    return jsonify({
        "mensagem": "Progresso atualizado com sucesso",
        "progresso": {
            "id_minigame": registro.id_minigame,
            "fase_atual": registro.fase_atual,
            "fases_concluidas": registro.fases_concluidas,
            "ultima_atualizacao": registro.ultima_atualizacao.isoformat()
        }
    }), 200

from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.postagem import Postagem
from app.models.usuario import Usuario
from app.models.minigame import Minigame
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.resposta import Resposta

from sqlalchemy import desc, func

comentarios = Blueprint('comentarios', __name__, url_prefix='/comentarios')


@comentarios.route('/minigame/<int:id_minigame>', methods=['GET'])
def listar_postagens(id_minigame):
    minigame = db.session.get(Minigame, id_minigame)

    if not minigame:
        return jsonify({"erro": "Minigame não encontrado"}), 404

    postagens = (
        db.session.query(Postagem, Usuario.nome)
        .join(Usuario, Postagem.id_autor == Usuario.id_usuario)
        .filter(Postagem.id_minigame == id_minigame)
        .order_by(desc(Postagem.data))
        .all()
    )

    ids_postagens = [postagem.id_postagem for postagem, _ in postagens]
    totais_respostas = {}

    if ids_postagens:
        totais_respostas = dict(
            db.session.query(Resposta.id_postagem, func.count(Resposta.id_resposta))
            .filter(Resposta.id_postagem.in_(ids_postagens))
            .group_by(Resposta.id_postagem)
            .all()
        )

    resultado = []

    for postagem, nome_autor in postagens:
        resultado.append({
            "id_postagem": postagem.id_postagem,
            "conteudo": postagem.conteudo,
            "data": postagem.data.isoformat(),
            "id_autor": postagem.id_autor,
            "nome_autor": nome_autor,
            "id_minigame": postagem.id_minigame,
            "total_respostas": totais_respostas.get(postagem.id_postagem, 0)
        })

    return jsonify(resultado), 200


@comentarios.route('/', methods=['POST'])
@jwt_required()
def criar_postagem():
    dados = request.get_json()

    if not dados:
        return jsonify({"erro": "Dados não fornecidos"}), 400

    conteudo = dados.get('conteudo')
    id_minigame = dados.get('id_minigame')

    if not isinstance(conteudo, str) or not conteudo.strip():
        return jsonify({"erro": "O conteúdo da postagem é obrigatório"}), 400

    if len(conteudo) > 1000:
        return jsonify({"erro": "A postagem deve ter no máximo 1000 caracteres"}), 400

    if isinstance(id_minigame, bool) or not isinstance(id_minigame, int):
        return jsonify({"erro": "Identificador de minigame inválido"}), 400

    minigame = db.session.get(Minigame, id_minigame)

    if not minigame:
        return jsonify({"erro": "Minigame não encontrado"}), 404

    id_autor = int(get_jwt_identity())

    usuario = db.session.get(Usuario, id_autor)

    if not usuario:
        return jsonify({"erro": "Usuário não encontrado"}), 404

    postagem = Postagem(
        conteudo=conteudo.strip(),
        id_autor=id_autor,
        id_minigame=id_minigame
    )

    db.session.add(postagem)
    db.session.commit()

    return jsonify({
        "mensagem": "Postagem criada com sucesso",
        "postagem": {
            "id_postagem": postagem.id_postagem,
            "conteudo": postagem.conteudo,
            "data": postagem.data.isoformat(),
            "id_autor": postagem.id_autor,
            "nome_autor": usuario.nome,
            "id_minigame": postagem.id_minigame,
            "total_respostas": 0
        }
    }), 201


@comentarios.route('/<int:id_postagem>/respostas', methods=['GET'])
def listar_respostas(id_postagem):
    postagem = db.session.get(Postagem, id_postagem)

    if not postagem:
        return jsonify({"erro": "Postagem não encontrada"}), 404

    respostas = (
        db.session.query(Resposta, Usuario.nome)
        .join(Usuario, Resposta.id_autor == Usuario.id_usuario)
        .filter(Resposta.id_postagem == id_postagem)
        .order_by(Resposta.data.asc())
        .all()
    )

    resultado = []

    for resposta, nome_autor in respostas:
        resultado.append({
            "id_resposta": resposta.id_resposta,
            "conteudo": resposta.conteudo,
            "data": resposta.data.isoformat(),
            "id_postagem": resposta.id_postagem,
            "id_autor": resposta.id_autor,
            "nome_autor": nome_autor
        })

    return jsonify(resultado), 200


@comentarios.route('/<int:id_postagem>/respostas', methods=['POST'])
@jwt_required()
def criar_resposta(id_postagem):
    dados = request.get_json()

    if not dados:
        return jsonify({"erro": "Dados não fornecidos"}), 400

    conteudo = dados.get('conteudo')

    if not isinstance(conteudo, str) or not conteudo.strip():
        return jsonify({"erro": "O conteúdo da resposta é obrigatório"}), 400

    if len(conteudo) > 1000:
        return jsonify({"erro": "A resposta deve ter no máximo 1000 caracteres"}), 400

    postagem = db.session.get(Postagem, id_postagem)

    if not postagem:
        return jsonify({"erro": "Postagem não encontrada"}), 404

    id_autor = int(get_jwt_identity())

    usuario = db.session.get(Usuario, id_autor)

    if not usuario:
        return jsonify({"erro": "Usuário não encontrado"}), 404

    resposta = Resposta(
        conteudo=conteudo.strip(),
        id_postagem=id_postagem,
        id_autor=id_autor
    )

    db.session.add(resposta)
    db.session.commit()

    return jsonify({
        "mensagem": "Resposta criada com sucesso",
        "resposta": {
            "id_resposta": resposta.id_resposta,
            "conteudo": resposta.conteudo,
            "data": resposta.data.isoformat(),
            "id_postagem": resposta.id_postagem,
            "id_autor": resposta.id_autor,
            "nome_autor": usuario.nome
        }
    }), 201


@comentarios.route('/respostas/<int:id_resposta>', methods=['DELETE'])
@jwt_required()
def excluir_resposta(id_resposta):
    id_autor = int(get_jwt_identity())

    resposta = db.session.get(Resposta, id_resposta)

    if not resposta:
        return jsonify({"erro": "Resposta não encontrada"}), 404

    usuario = db.session.get(Usuario, id_autor)

    if not usuario:
        return jsonify({"erro": "Usuário não encontrado"}), 404

    if resposta.id_autor != id_autor and usuario.cargo != 'adm':
        return jsonify({
            "erro": "Você não tem permissão para excluir esta resposta"
        }), 403

    db.session.delete(resposta)
    db.session.commit()

    return jsonify({
        "mensagem": "Resposta excluída com sucesso"
    }), 200


@comentarios.route('/<int:id_postagem>', methods=['DELETE'])
@jwt_required()
def excluir_postagem(id_postagem):
    id_autor = int(get_jwt_identity())

    postagem = db.session.get(Postagem, id_postagem)

    if not postagem:
        return jsonify({"erro": "Postagem não encontrada"}), 404

    usuario = db.session.get(Usuario, id_autor)

    if not usuario:
        return jsonify({"erro": "Usuário não encontrado"}), 404

    if postagem.id_autor != id_autor and usuario.cargo != 'adm':
        return jsonify({
            "erro": "Você não tem permissão para excluir esta postagem"
        }), 403

    Resposta.query.filter_by(id_postagem=id_postagem).delete()

    db.session.delete(postagem)
    db.session.commit()

    return jsonify({
        "mensagem": "Postagem excluída com sucesso"
    }), 200

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import API_URL from "../config/api"

function Comments({ minigameId }) {
    const [comentarios, setComentarios] = useState([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState("")

    const [token, setToken] = useState(null)
    const [usuario, setUsuario] = useState(null)

    const [novoComentario, setNovoComentario] = useState("")
    const [publicando, setPublicando] = useState(false)
    const [deletandoId, setDeletandoId] = useState(null)

    const [respostasAbertas, setRespostasAbertas] = useState({})
    const [respostas, setRespostas] = useState({})
    const [respostaAtual, setRespostaAtual] = useState({})
    const [publicandoResposta, setPublicandoResposta] = useState(false)

    useEffect(() => {
        function atualizarAutenticacao() {
            setToken(localStorage.getItem("access_token"))
        }

        atualizarAutenticacao()

        window.addEventListener("auth-changed", atualizarAutenticacao)

        return () => {
            window.removeEventListener("auth-changed", atualizarAutenticacao)
        }
    }, [])

    useEffect(() => {
        async function carregarUsuario() {
            if (!token) {
                setUsuario(null)
                return
            }

            try {
                const response = await fetch(`${API_URL}/auth/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })

                if (!response.ok) {
                    setUsuario(null)
                    return
                }

                const dados = await response.json()
                setUsuario(dados)

            } catch (error) {
                console.error("Erro ao carregar usuário:", error)
                setUsuario(null)
            }
        }

        carregarUsuario()
    }, [token])

    async function carregarComentarios() {
        try {
            setCarregando(true)
            setErro("")

            const response = await fetch(
                `${API_URL}/comentarios/minigame/${minigameId}`
            )

            if (!response.ok) {
                throw new Error("Não foi possível carregar os comentários.")
            }

            const dados = await response.json()
            setComentarios(dados)

        } catch (error) {
            setErro(error.message)
        } finally {
            setCarregando(false)
        }
    }

    useEffect(() => {
        carregarComentarios()
    }, [minigameId])

    function ajustarAltura(event) {
        const textarea = event.target
        textarea.style.height = "auto"
        textarea.style.height = `${textarea.scrollHeight}px`
    }

    async function publicarComentario(event) {
        event.preventDefault()

        if (!novoComentario.trim() || !token) return

        try {
            setPublicando(true)
            setErro("")

            const response = await fetch(`${API_URL}/comentarios/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    conteudo: novoComentario,
                    id_minigame: minigameId
                })
            })

            const dados = await response.json()

            if (!response.ok) {
                throw new Error(
                    dados.erro || "Não foi possível publicar o comentário."
                )
            }

            setNovoComentario("")
            await carregarComentarios()

        } catch (error) {
            setErro(error.message)
        } finally {
            setPublicando(false)
        }
    }

    async function excluirComentario(idPostagem) {
        const confirmar = window.confirm(
            "Tem certeza de que deseja excluir este comentário?"
        )

        if (!confirmar) return

        try {
            setDeletandoId(idPostagem)
            setErro("")

            const response = await fetch(
                `${API_URL}/comentarios/${idPostagem}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const dados = await response.json()

            if (!response.ok) {
                throw new Error(
                    dados.erro || "Não foi possível excluir o comentário."
                )
            }

            setComentarios(atual =>
                atual.filter(
                    comentario => comentario.id_postagem !== idPostagem
                )
            )

            setRespostas(atual => {
                const novasRespostas = { ...atual }
                delete novasRespostas[idPostagem]
                return novasRespostas
            })

            setRespostasAbertas(atual => {
                const novasAberturas = { ...atual }
                delete novasAberturas[idPostagem]
                return novasAberturas
            })

        } catch (error) {
            setErro(error.message)
        } finally {
            setDeletandoId(null)
        }
    }

    async function carregarRespostas(idPostagem) {
        try {
            const response = await fetch(
                `${API_URL}/comentarios/${idPostagem}/respostas`
            )

            if (!response.ok) {
                throw new Error("Não foi possível carregar as respostas.")
            }

            const dados = await response.json()

            setRespostas(atual => ({
                ...atual,
                [idPostagem]: dados
            }))

        } catch (error) {
            setErro(error.message)
        }
    }

    async function alternarRespostas(idPostagem) {
        const abertas = respostasAbertas[idPostagem]

        setRespostasAbertas(atual => ({
            ...atual,
            [idPostagem]: !abertas
        }))

        if (!abertas && respostas[idPostagem] === undefined) {
            await carregarRespostas(idPostagem)
        }
    }

    async function publicarResposta(event, idPostagem) {
        event.preventDefault()

        const conteudo = respostaAtual[idPostagem]

        if (!conteudo?.trim() || !token) return

        try {
            setPublicandoResposta(true)
            setErro("")

            const response = await fetch(
                `${API_URL}/comentarios/${idPostagem}/respostas`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        conteudo
                    })
                }
            )

            const dados = await response.json()

            if (!response.ok) {
                throw new Error(
                    dados.erro || "Não foi possível publicar a resposta."
                )
            }

            setRespostaAtual(atual => ({
                ...atual,
                [idPostagem]: ""
            }))

            await carregarRespostas(idPostagem)
            await carregarComentarios()

        } catch (error) {
            setErro(error.message)
        } finally {
            setPublicandoResposta(false)
        }
    }

    function formatarData(data) {
        return new Date(data).toLocaleString("pt-BR", {
            dateStyle: "short",
            timeStyle: "short"
        })
    }

    return (
        <section className="mt-6 w-full rounded-lg bg-[#17264B] p-4 text-white sm:p-6">
            <h2 className="mb-5 text-xl font-bold">
                Comentários
            </h2>

            {token ? (
                <form onSubmit={publicarComentario} className="mb-6">
                    <textarea
                        value={novoComentario}
                        onChange={event => setNovoComentario(event.target.value)}
                        onInput={ajustarAltura}
                        placeholder="Compartilhe sua opinião ou dúvida sobre o minigame..."
                        maxLength={1000}
                        required
                        rows={3}
                        className="w-full min-h-[80px] resize-none overflow-hidden rounded-lg border border-[#465779] bg-[#0F1730] p-3 text-sm text-white outline-none transition-colors placeholder:text-gray-400 focus:border-[#4779E8]"
                    />

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-gray-400">
                            {novoComentario.length}/1000 caracteres
                        </span>

                        <button
                            type="submit"
                            disabled={publicando || !novoComentario.trim()}
                            className="rounded-lg bg-[#315FC0] px-5 py-2 text-sm font-semibold transition-colors hover:bg-[#4779E8] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {publicando ? "Publicando..." : "Publicar comentário"}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="mb-6 rounded-lg border border-[#465779] bg-[#0F1730] p-4 text-center">
                    <p className="text-sm text-gray-300">
                        Faça login para poder comentar e responder às publicações.
                    </p>

                    <Link
                        to="/login"
                        className="mt-3 inline-block rounded-lg bg-[#315FC0] px-5 py-2 text-sm font-semibold transition-colors hover:bg-[#4779E8]"
                    >
                        Fazer login
                    </Link>
                </div>
            )}

            {erro && (
                <p className="mb-4 text-sm text-red-400">
                    {erro}
                </p>
            )}

            {carregando ? (
                <p className="text-sm text-gray-300">
                    Carregando comentários...
                </p>
            ) : comentarios.length === 0 ? (
                <p className="text-sm text-gray-300">
                    Ainda não existem comentários neste minigame. Seja o primeiro!
                </p>
            ) : (
                <div className="flex flex-col gap-4">
                    {comentarios.map(comentario => {
                        const podeExcluir =
                            usuario &&
                            (
                                usuario.id === comentario.id_autor ||
                                usuario.cargo === "adm"
                            )

                        return (
                            <article
                                key={comentario.id_postagem}
                                className="rounded-lg bg-[#29395D] p-4"
                            >
                                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-semibold">
                                        {comentario.nome_autor}
                                    </span>

                                    <span className="text-xs text-gray-300">
                                        {formatarData(comentario.data)}
                                    </span>
                                </div>

                                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                                    {comentario.conteudo}
                                </p>

                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#465779] pt-3">
                                    <button
                                        onClick={() => alternarRespostas(comentario.id_postagem)}
                                        className="text-sm font-semibold text-blue-300 transition-colors hover:text-blue-200"
                                    >
                                        {respostasAbertas[comentario.id_postagem]
                                            ? "Ocultar respostas"
                                            : "Ver respostas"}
                                    </button>

                                    {podeExcluir && (
                                        <button
                                            onClick={() => excluirComentario(comentario.id_postagem)}
                                            disabled={deletandoId === comentario.id_postagem}
                                            className="text-sm font-semibold text-red-300 transition-colors hover:text-red-200 disabled:opacity-50"
                                        >
                                            {deletandoId === comentario.id_postagem
                                                ? "Excluindo..."
                                                : "Excluir comentário"}
                                        </button>
                                    )}
                                </div>

                                {respostasAbertas[comentario.id_postagem] && (
                                    <div className="mt-3 flex flex-col gap-3">
                                        {respostas[comentario.id_postagem] === undefined ? (
                                            <p className="text-xs text-gray-300">
                                                Carregando respostas...
                                            </p>
                                        ) : respostas[comentario.id_postagem].length === 0 ? (
                                            <p className="text-xs text-gray-300">
                                                Ainda não existem respostas.
                                            </p>
                                        ) : (
                                            respostas[comentario.id_postagem].map(resposta => (
                                                <div
                                                    key={resposta.id_resposta}
                                                    className="rounded-md bg-[#17264B] p-3"
                                                >
                                                    <div className="mb-2 flex flex-wrap justify-between gap-2">
                                                        <span className="text-sm font-semibold">
                                                            {resposta.nome_autor}
                                                        </span>

                                                        <span className="text-xs text-gray-400">
                                                            {formatarData(resposta.data)}
                                                        </span>
                                                    </div>

                                                    <p className="whitespace-pre-wrap break-words text-sm">
                                                        {resposta.conteudo}
                                                    </p>
                                                </div>
                                            ))
                                        )}

                                        {token && (
                                            <form
                                                onSubmit={event =>
                                                    publicarResposta(event, comentario.id_postagem)
                                                }
                                                className="mt-2"
                                            >
                                                <textarea
                                                    value={respostaAtual[comentario.id_postagem] || ""}
                                                    onChange={event =>
                                                        setRespostaAtual(atual => ({
                                                            ...atual,
                                                            [comentario.id_postagem]: event.target.value
                                                        }))
                                                    }
                                                    onInput={ajustarAltura}
                                                    placeholder="Escreva uma resposta..."
                                                    maxLength={1000}
                                                    required
                                                    rows={2}
                                                    className="w-full min-h-[60px] resize-none overflow-hidden rounded-lg border border-[#465779] bg-[#0F1730] p-3 text-sm text-white outline-none placeholder:text-gray-400 focus:border-[#4779E8]"
                                                />

                                                <p className="mt-1 text-xs text-gray-400">
                                                    {(respostaAtual[comentario.id_postagem] || "").length}/1000 caracteres
                                                </p>

                                                <button
                                                    type="submit"
                                                    disabled={
                                                        publicandoResposta ||
                                                        !respostaAtual[comentario.id_postagem]?.trim()
                                                    }
                                                    className="mt-2 rounded-lg bg-[#315FC0] px-4 py-2 text-sm font-semibold transition-colors hover:bg-[#4779E8] disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {publicandoResposta ? "Enviando..." : "Responder"}
                                                </button>
                                            </form>
                                        )}

                                        {!token && (
                                            <p className="text-xs text-gray-300">
                                                <Link to="/login" className="text-blue-300 hover:underline">
                                                    Faça login
                                                </Link>
                                                {" "}para responder.
                                            </p>
                                        )}
                                    </div>
                                )}
                            </article>
                        )
                    })}
                </div>
            )}
        </section>
    )
}

export default Comments

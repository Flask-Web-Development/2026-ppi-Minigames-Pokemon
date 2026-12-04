import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import API_URL from "../config/api"

const LIMITE = 1000

async function lerJson(response) {
    try {
        return await response.json()
    } catch {
        return {}
    }
}

function formatarData(data) {
    const momento = new Date(data)
    const hora = momento.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    })

    if (momento.toDateString() === new Date().toDateString()) return hora

    return `${momento.toLocaleDateString("pt-BR")} ${hora}`
}

function MenuOpcoes({ aberto, onAlternar, onExcluir, excluindo, rotulo }) {
    return (
        <div className="relative shrink-0">
            <button
                type="button"
                aria-label={rotulo}
                aria-expanded={aberto}
                onClick={(event) => {
                    event.stopPropagation()
                    onAlternar()
                }}
                className="flex h-7 w-7 items-center justify-center rounded-full text-lg leading-none text-[#18244B] hover:bg-[#18244B]/10">
                ⋯
            </button>

            {aberto && (
                <div className="absolute right-0 top-8 z-10 min-w-[120px] rounded-md bg-white py-1 shadow-lg ring-1 ring-black/10">
                    <button
                        type="button"
                        disabled={excluindo}
                        onClick={(event) => {
                            event.stopPropagation()
                            onExcluir()
                        }}
                        className="block w-full px-3 py-2 text-left text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
                        {excluindo ? "Excluindo..." : "Excluir"}
                    </button>
                </div>
            )}
        </div>
    )
}

function CampoTexto({ valor, onAlterar, placeholder, rotulo, onFocar, linhas = 1, alto = false }) {
    return (
        <textarea
            value={valor}
            aria-label={rotulo}
            placeholder={placeholder}
            maxLength={LIMITE}
            rows={linhas}
            onFocus={onFocar}
            onChange={(event) => onAlterar(event.target.value)}
            onInput={(event) => {
                event.target.style.height = "auto"
                event.target.style.height = `${event.target.scrollHeight}px`
            }}
            className={`block w-full resize-none overflow-hidden border-0 border-b-2 border-[#18244B]/60 bg-transparent px-0 py-1 text-sm text-[#18244B] outline-none placeholder:text-xs placeholder:text-[#18244B]/70 focus:border-[#731717] ${alto ? "max-sm:min-h-[2.75rem]" : ""}`}
        />
    )
}

function Acoes({ contador, publicando, rotuloPublicar, rotuloPublicando, desabilitado, onCancelar }) {
    return (
        <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
            <span className="mr-auto text-xs text-[#18244B]/70">{contador}/{LIMITE}</span>

            <button
                type="button"
                onClick={onCancelar}
                className="rounded-full px-4 py-1.5 text-xs font-semibold text-[#18244B] hover:bg-[#18244B]/10">
                Cancelar
            </button>

            <button
                type="submit"
                disabled={publicando || desabilitado}
                className="rounded-full bg-[#731717] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#8F1D1D] disabled:cursor-not-allowed disabled:opacity-40">
                {publicando ? rotuloPublicando : rotuloPublicar}
            </button>
        </div>
    )
}

function Comments({ minigameId }) {
    const [comentarios, setComentarios] = useState([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState("")

    const [token, setToken] = useState(null)
    const [usuario, setUsuario] = useState(null)

    const [novoComentario, setNovoComentario] = useState("")
    const [editandoNovo, setEditandoNovo] = useState(false)
    const [publicando, setPublicando] = useState(false)

    const [respostasAbertas, setRespostasAbertas] = useState({})
    const [respostas, setRespostas] = useState({})
    const [respondendoId, setRespondendoId] = useState(null)
    const [respostaAtual, setRespostaAtual] = useState({})
    const [publicandoResposta, setPublicandoResposta] = useState(false)

    const [menuAberto, setMenuAberto] = useState(null)
    const [excluindo, setExcluindo] = useState(null)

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
                    headers: { Authorization: `Bearer ${token}` }
                })

                if (!response.ok) {
                    setUsuario(null)
                    return
                }

                setUsuario(await response.json())
            } catch (error) {
                console.error("Erro ao carregar usuário:", error)
                setUsuario(null)
            }
        }

        carregarUsuario()
    }, [token])

    useEffect(() => {
        if (menuAberto === null) return

        function fechar() {
            setMenuAberto(null)
        }

        document.addEventListener("click", fechar)

        return () => {
            document.removeEventListener("click", fechar)
        }
    }, [menuAberto])

    async function carregarComentarios() {
        try {
            setCarregando(true)
            setErro("")

            const response = await fetch(`${API_URL}/comentarios/minigame/${minigameId}`)

            if (!response.ok) {
                throw new Error("Não foi possível carregar os comentários.")
            }

            setComentarios(await response.json())
        } catch (error) {
            setErro(error.message)
        } finally {
            setCarregando(false)
        }
    }

    useEffect(() => {
        carregarComentarios()
    }, [minigameId])

    function ehDono(id_autor) {
        if (!usuario) return false

        return (usuario.id ?? usuario.id_usuario) === id_autor || usuario.cargo === "adm"
    }

    function ajustarContagem(idPostagem, diferenca) {
        setComentarios((atual) =>
            atual.map((comentario) =>
                comentario.id_postagem === idPostagem && typeof comentario.total_respostas === "number"
                    ? { ...comentario, total_respostas: Math.max(0, comentario.total_respostas + diferenca) }
                    : comentario
            )
        )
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
                body: JSON.stringify({ conteudo: novoComentario, id_minigame: minigameId })
            })

            const dados = await lerJson(response)

            if (!response.ok) {
                throw new Error(dados.erro || "Não foi possível publicar o comentário.")
            }

            setNovoComentario("")
            setEditandoNovo(false)
            await carregarComentarios()
        } catch (error) {
            setErro(error.message)
        } finally {
            setPublicando(false)
        }
    }

    async function excluirComentario(idPostagem) {
        setMenuAberto(null)

        if (!window.confirm("Tem certeza de que deseja excluir este comentário?")) return

        try {
            setExcluindo(`c-${idPostagem}`)
            setErro("")

            const response = await fetch(`${API_URL}/comentarios/${idPostagem}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            })

            const dados = await lerJson(response)

            if (!response.ok) {
                throw new Error(dados.erro || "Não foi possível excluir o comentário.")
            }

            setComentarios((atual) => atual.filter((comentario) => comentario.id_postagem !== idPostagem))

            setRespostas((atual) => {
                const novas = { ...atual }
                delete novas[idPostagem]
                return novas
            })

            setRespostasAbertas((atual) => {
                const novas = { ...atual }
                delete novas[idPostagem]
                return novas
            })
        } catch (error) {
            setErro(error.message)
        } finally {
            setExcluindo(null)
        }
    }

    async function carregarRespostas(idPostagem) {
        try {
            const response = await fetch(`${API_URL}/comentarios/${idPostagem}/respostas`)

            if (!response.ok) {
                throw new Error("Não foi possível carregar as respostas.")
            }

            const dados = await response.json()

            setRespostas((atual) => ({ ...atual, [idPostagem]: dados }))
        } catch (error) {
            setErro(error.message)
        }
    }

    async function abrirRespostas(idPostagem) {
        setRespostasAbertas((atual) => ({ ...atual, [idPostagem]: true }))
        await carregarRespostas(idPostagem)
    }

    function fecharRespostas(idPostagem) {
        setRespostasAbertas((atual) => ({ ...atual, [idPostagem]: false }))
    }

    function alternarResposta(idPostagem) {
        setRespondendoId((atual) => (atual === idPostagem ? null : idPostagem))
    }

    async function publicarResposta(event, idPostagem) {
        event.preventDefault()

        const conteudo = respostaAtual[idPostagem]

        if (!conteudo?.trim() || !token) return

        try {
            setPublicandoResposta(true)
            setErro("")

            const response = await fetch(`${API_URL}/comentarios/${idPostagem}/respostas`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ conteudo })
            })

            const dados = await lerJson(response)

            if (!response.ok) {
                throw new Error(dados.erro || "Não foi possível publicar a resposta.")
            }

            setRespostaAtual((atual) => ({ ...atual, [idPostagem]: "" }))
            setRespondendoId(null)
            ajustarContagem(idPostagem, 1)
            await abrirRespostas(idPostagem)
        } catch (error) {
            setErro(error.message)
        } finally {
            setPublicandoResposta(false)
        }
    }

    async function excluirResposta(idPostagem, idResposta) {
        setMenuAberto(null)

        if (!window.confirm("Tem certeza de que deseja excluir esta resposta?")) return

        try {
            setExcluindo(`r-${idResposta}`)
            setErro("")

            const response = await fetch(`${API_URL}/comentarios/respostas/${idResposta}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            })

            const dados = await lerJson(response)

            if (!response.ok) {
                throw new Error(dados.erro || "Não foi possível excluir a resposta.")
            }

            setRespostas((atual) => ({
                ...atual,
                [idPostagem]: (atual[idPostagem] ?? []).filter((resposta) => resposta.id_resposta !== idResposta)
            }))

            ajustarContagem(idPostagem, -1)
        } catch (error) {
            setErro(error.message)
        } finally {
            setExcluindo(null)
        }
    }

    function cancelarNovoComentario() {
        setNovoComentario("")
        setEditandoNovo(false)
    }

    const mostrarAcoesNovo = editandoNovo || novoComentario.length > 0

    return (
        <section aria-label="Comentários" className="mt-6 w-full text-[#18244B]">
            {token ? (
                <form onSubmit={publicarComentario} className="mb-8 flex items-start gap-3">

                    <div className="min-w-0 flex-1 pt-1">
                        <CampoTexto
                            valor={novoComentario}
                            onAlterar={setNovoComentario}
                            onFocar={() => setEditandoNovo(true)}
                            rotulo="Escrever comentário"
                            alto
                            placeholder="Comente sua dúvida com usuários ou ajude alguém com dúvida!"
                        />

                        {mostrarAcoesNovo && (
                            <Acoes
                                contador={novoComentario.length}
                                publicando={publicando}
                                rotuloPublicar="Comentar"
                                rotuloPublicando="Publicando..."
                                desabilitado={!novoComentario.trim()}
                                onCancelar={cancelarNovoComentario}
                            />
                        )}
                    </div>
                </form>
            ) : (
                <div className="mb-8 flex items-center gap-3">

                    <p className="min-w-0 flex-1 border-b-2 border-[#18244B]/60 py-1 text-xs text-[#18244B]/80">
                        <Link to="/login" className="font-semibold text-[#5865F2] hover:underline">
                            Faça login
                        </Link>
                        {" "}para comentar e responder.
                    </p>
                </div>
            )}

            {erro && (
                <p role="alert" className="mb-4 text-sm font-semibold text-red-700">
                    {erro}
                </p>
            )}

            {carregando ? (
                <p className="text-sm">Carregando comentários...</p>
            ) : comentarios.length === 0 ? (
                <p className="text-sm">Ainda não existem comentários neste minigame. Seja o primeiro!</p>
            ) : (
                <div className="flex flex-col gap-6">
                    {comentarios.map((comentario) => {
                        const id = comentario.id_postagem
                        const total = comentario.total_respostas ?? respostas[id]?.length
                        const abertas = respostasAbertas[id]
                        const lista = respostas[id]
                        const respondendo = respondendoId === id

                        return (
                            <article key={id} className="flex items-start gap-3">
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="min-w-0 truncate text-sm font-bold">{comentario.nome_autor}</span>
                                        <span className="shrink-0 text-xs text-[#18244B]/60" title={new Date(comentario.data).toLocaleString("pt-BR")}>
                                            {formatarData(comentario.data)}
                                        </span>

                                        {ehDono(comentario.id_autor) && (
                                            <div className="ml-auto">
                                                <MenuOpcoes
                                                    rotulo="Opções do comentário"
                                                    aberto={menuAberto === `c-${id}`}
                                                    onAlternar={() => setMenuAberto((atual) => (atual === `c-${id}` ? null : `c-${id}`))}
                                                    onExcluir={() => excluirComentario(id)}
                                                    excluindo={excluindo === `c-${id}`}
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed">
                                        {comentario.conteudo}
                                    </p>

                                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                                        {!abertas && total !== 0 && (
                                            <button
                                                type="button"
                                                onClick={() => abrirRespostas(id)}
                                                className="font-semibold text-[#5865F2] hover:underline">
                                                Ver respostas{total !== undefined ? ` (${total})` : ""}
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => alternarResposta(id)}
                                            className="font-bold hover:underline">
                                            Responder
                                        </button>
                                    </div>

                                    {respondendo && (
                                        token ? (
                                            <form
                                                onSubmit={(event) => publicarResposta(event, id)}
                                                className="mt-3 flex items-start gap-2">

                                                <div className="min-w-0 flex-1">
                                                    <CampoTexto
                                                        valor={respostaAtual[id] || ""}
                                                        onAlterar={(valor) => setRespostaAtual((atual) => ({ ...atual, [id]: valor }))}
                                                        rotulo="Escrever resposta"
                                                        placeholder="Escreva uma resposta..."
                                                    />

                                                    <Acoes
                                                        contador={(respostaAtual[id] || "").length}
                                                        publicando={publicandoResposta}
                                                        rotuloPublicar="Responder"
                                                        rotuloPublicando="Enviando..."
                                                        desabilitado={!respostaAtual[id]?.trim()}
                                                        onCancelar={() => setRespondendoId(null)}
                                                    />
                                                </div>
                                            </form>
                                        ) : (
                                            <p className="mt-3 text-xs">
                                                <Link to="/login" className="font-semibold text-[#5865F2] hover:underline">
                                                    Faça login
                                                </Link>
                                                {" "}para responder.
                                            </p>
                                        )
                                    )}

                                    {abertas && (
                                        <div className="mt-4 flex flex-col gap-4">
                                            {lista === undefined ? (
                                                <p className="text-xs">Carregando respostas...</p>
                                            ) : lista.length === 0 ? (
                                                <p className="text-xs">Ainda não existem respostas.</p>
                                            ) : (
                                                lista.map((resposta) => (
                                                    <div key={resposta.id_resposta} className="flex items-start gap-2 sm:gap-3">


                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <span className="min-w-0 truncate text-sm font-bold">{resposta.nome_autor}</span>
                                                                <span className="shrink-0 text-xs text-[#18244B]/60" title={new Date(resposta.data).toLocaleString("pt-BR")}>
                                                                    {formatarData(resposta.data)}
                                                                </span>

                                                                {ehDono(resposta.id_autor) && (
                                                                    <div className="ml-auto">
                                                                        <MenuOpcoes
                                                                            rotulo="Opções da resposta"
                                                                            aberto={menuAberto === `r-${resposta.id_resposta}`}
                                                                            onAlternar={() => setMenuAberto((atual) => (atual === `r-${resposta.id_resposta}` ? null : `r-${resposta.id_resposta}`))}
                                                                            onExcluir={() => excluirResposta(id, resposta.id_resposta)}
                                                                            excluindo={excluindo === `r-${resposta.id_resposta}`}
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed">
                                                                {resposta.conteudo}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => fecharRespostas(id)}
                                                className="self-start text-xs font-semibold text-[#5865F2] hover:underline">
                                                Fechar respostas
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </article>
                        )
                    })}
                </div>
            )}
        </section>
    )
}

export default Comments
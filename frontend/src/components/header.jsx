import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import API_URL from "../config/api"

function Header() {
    const [usuario, setUsuario] = useState(null)
    const { pathname } = useLocation()

    useEffect(() => {
        async function carregarUsuario() {
            const token = localStorage.getItem("access_token")

            if (!token) {
                setUsuario(null)
                return
            }

            try {
                const resposta = await fetch(`${API_URL}/auth/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })

                if (!resposta.ok) {
                    if (resposta.status === 401) {
                        localStorage.removeItem("access_token")
                        setUsuario(null)
                    }
                    return
                }

                const dados = await resposta.json()
                setUsuario(dados)

            } catch (error) {
                console.error("Erro ao buscar usuário:", error)
            }
        }

        carregarUsuario()

        window.addEventListener("auth-changed", carregarUsuario)

        return () => {
            window.removeEventListener("auth-changed", carregarUsuario)
        }
    }, [])

    function deslogar() {
        localStorage.removeItem("access_token")
        window.dispatchEvent(new Event("auth-changed"))
        setUsuario(null)
    }

    const emInicio = pathname === "/"
    const emSobreNos = pathname === "/about"

    function classeLink(ativo) {
        return `transition-colors hover:text-white ${ativo ? "font-semibold text-white" : "font-medium text-white/60"}`
    }

    const classeBotao = "flex h-9 items-center rounded-full bg-white px-4 text-sm font-semibold text-[#731717] transition-transform hover:scale-105 sm:h-11 sm:px-5 sm:text-[15px]"

    return (
        <header className="flex w-full flex-col items-center justify-between gap-3 bg-[#731717] px-4 py-4 sm:grid sm:h-[74px] sm:grid-cols-[1fr_auto_1fr] sm:px-8 sm:py-0">

            <Link
                to="/"
                aria-label="PokéNewton - página inicial"
                className="flex items-baseline text-2xl text-[#EEFF07] sm:text-[28px] sm:justify-self-start"
                style={{ fontFamily: "'Luckiest Guy', cursive" }}>
                <span>P</span>
                <span className="text-lg sm:text-[21px]">o</span>
                <span>k</span>
                <span className="text-lg sm:text-[21px]">é</span>
                <span>n</span>
                <span className="text-lg sm:text-[21px]">e</span>
                <span className="text-lg sm:text-[21px]">w</span>
                <span>t</span>
                <span className="text-lg sm:text-[21px]">o</span>
                <span>n</span>
            </Link>

            <nav className="flex items-center gap-8 text-sm sm:text-[15px]" style={{ fontFamily: "'Inter', sans-serif" }}>
                <Link to="/" className={classeLink(emInicio)} aria-current={emInicio ? "page" : undefined}>
                    INÍCIO
                </Link>

                <Link to="/about" className={classeLink(emSobreNos)} aria-current={emSobreNos ? "page" : undefined}>
                    SOBRE NÓS
                </Link>
            </nav>

            <div className="sm:justify-self-end"style={{ fontFamily: "'Inter', sans-serif" }}>
                {usuario ? (
                    <div className="group relative">
                        <button className={classeBotao}>
                            {usuario.nome}
                        </button>

                        <div className="absolute right-0 top-full z-50 hidden w-40 pt-2 group-focus-within:block group-hover:block">
                            <div className="rounded-md bg-white p-2 shadow-lg">
                                <button
                                    onClick={deslogar}
                                    className="w-full rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                                    Deslogar
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <Link to="/login" className={classeBotao}>
                        Entrar
                    </Link>
                )}
            </div>
        </header>
    )
}

export default Header

//este ficheiro serve de apoio à NavBar, para fazer as chamadas e redirecionar para o talhão correspondente ao contexto
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

import { useAuth } from "../../context/AuthContext.jsx";
import { listarMinhasAtribuicoes } from "../../services/atribuicao.service.js";
import { IconeRebento } from "../gerais/Icones.jsx";

// Resolve a ligação para a atribuição em vigor na horta do contexto.
// A listagem completa continua separada em “Minhas atribuições”.
export default function LigacaoMeuTalhao({ idHorta, pathname, aoFechar }) {
    const { terminarSessao } = useAuth();

    const [talhao, setTalhao] = useState(null);
    const [aCarregar, setACarregar] = useState(true);
    const [erro, setErro] = useState("");
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        let aceitarResposta = true;

        setACarregar(true);
        setErro("");
        setTalhao(null);

        async function carregar() {
            try {
                const { ok, status, corpo } = await listarMinhasAtribuicoes();

                if (!aceitarResposta) return;

                if (status === 401) {
                    terminarSessao();
                    return;
                }

                if (!ok) {
                    throw new Error(
                        corpo.mensagem ??
                        'Não foi possível consultar o seu talhão.',
                    );
                }

                const atribuicoes = corpo.dados?.atribuicoes;

                if (!Array.isArray(atribuicoes)) {
                    throw new Error('A resposta dos talhões é inválida.');
                }

                //A situação é calculada no back-end.
                //Só interessa a atribuição em vigor na horta selecionada.
                const atual = atribuicoes.find(
                    (atribuicao) =>
                        atribuicao.situacao === 'EM_VIGOR' &&
                        Number(atribuicao.talhao.idHorta) === Number(idHorta),
                );

                setTalhao(atual?.talhao ?? null);
            } catch (erro) {
                if (aceitarResposta) {
                    setErro(
                        erro.message ??
                        'Não foi possível ligar ao servidor.',
                    );
                }
            } finally {
                if (aceitarResposta) {
                    setACarregar(false);
                }
            }
        }

        carregar();

        return () => aceitarResposta = false;
    }, [idHorta, pathname, tentativa, terminarSessao]);

    if (aCarregar) {
        return (
            <span
                role="status"
                aria-label="A carregar ligação para o meu talhão"
                className="flex min-h-11 items-center gap-3 px-3 text-sm text-secundario"
            >
                <IconeRebento />
                Meu talhão
            </span>
        );
    }

    if (erro) {
        return (
            <div className="px-3 py-2">
                <p role="alert" className="text-apoio text-secundario">
                    {erro}
                </p>

                <button
                    type="button"
                    className="mt-2 cursor-pointer text-sm font-semibold text-principal hover:underline"
                    onClick={() => setTentativa((valor) => valor + 1)}
                >
                    Tentar novamente
                </button>
            </div>
        );
    }

    if (!talhao) {
        return (
            <p
                role="status"
                className="px-3 py-2 text-apoio text-secundario"
            >
                Sem talhão em utilização neste perfil.
            </p>
        );
    }
    return (
        <NavLink
            to={`/hortas/${talhao.idHorta}/talhoes/${talhao.id}`}
            onClick={aoFechar}
            className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-controle px-3 text-sm transition-colors ${isActive
                    ? 'bg-suave font-semibold text-principal'
                    : 'text-texto hover:bg-suave'
                }`
            }
        >
            <IconeRebento />
            Meu talhão
        </NavLink>
    );
}
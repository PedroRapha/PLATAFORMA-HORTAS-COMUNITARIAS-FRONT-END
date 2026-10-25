import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext.jsx";
import { listarPapeis } from "../services/papel.service.js";

const PapelContext = createContext(null);

export function PapelProvider({ children }) {
    const { token } = useAuth();

    const [resultado, setResultado] = useState(null);
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        let ativo = true;

        if (!token) {
            setResultado(null);
            return;
        }

        async function carregarPapeis() {
            try {
                const { ok, corpo } = await listarPapeis();

                if (!ativo) return;

                if (!ok) {
                    throw new Error(corpo.mensagem ?? 'Não foi possível obter os perfis.');
                }

                const lista = corpo.dados?.papeisAtivos;

                if (!Array.isArray(lista)) {
                    throw new Error('A resposta dos perfis é inválida.');
                }

                setResultado({
                    token,
                    papeis: lista,

                    //Com apenas um papel, a seleção é automática:
                    perfilAtual: lista.length === 1 ? lista[0] : null,

                    erro: ''
                });
            } catch (erro) {
                if (!ativo) return;

                setResultado({
                    token,
                    papeis: [],
                    perfilAtual: null,
                    erro: erro.message ?? 'Não foi possível ligar ao servidor.',
                });
            }
        }

        carregarPapeis();

        return () => {
            ativo = false;
        };
    }, [token, tentativa]);

    //Só seleciona resultados que pertencem à sessão atual:
    const resultadoAtual = token && resultado?.token === token ? resultado : null;

    const papeis = resultadoAtual?.papeis ?? [];
    const perfilAtual = resultadoAtual?.perfilAtual ?? null;
    const erroPapeis = resultadoAtual?.erro ?? '';

    const aValidarPapeis = Boolean(token && !resultadoAtual);

    const podeTrocarPerfil = !aValidarPapeis && !erroPapeis && papeis.length > 1;

    function selecionarPerfil(idPerfil) {
        const perfil = papeis.find((item) => item.id === idPerfil);

        if (!perfil) return false;

        setResultado((anterior) => ({
            ...anterior,
            perfilAtual: perfil,
        }));

        return true;
    }

    function recarregarPapeis() {
        setResultado(null);
        setTentativa((anterior) => anterior + 1);
    }

    return (
        <PapelContext.Provider value={{
            papeis,
            perfilAtual,
            aValidarPapeis,
            erroPapeis,
            podeTrocarPerfil,
            selecionarPerfil,
            recarregarPapeis,
        }}>
            {children}
        </PapelContext.Provider>
    );
}

export function usePapeis() {
    const contexto = useContext(PapelContext);

    if (!contexto) {
        throw new Error("usePapeis() deve ser usado dentro de um PapelProvider");
    }

    return contexto;
}
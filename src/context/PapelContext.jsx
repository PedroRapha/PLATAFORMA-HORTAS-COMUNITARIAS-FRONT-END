import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext.jsx";
import { listarPapeis } from "../services/papel.service.js";

const PapelContext = createContext(null);

export function PapelProvider({ children }) {
    //traz as informações do contexto da sessão autenticada
    const { token, utilizador } = useAuth();
    const idUtilizador = utilizador?.id;

    const [resultado, setResultado] = useState(null);
    const [tentativa, setTentativa] = useState(0); // Alterar este contador força uma nova consulta à API.

    useEffect(() => {
        let aceitaResultado = true;

        if (!token || !idUtilizador) {
            setResultado(null);
            return;
        }

        async function carregarPapeis() {
            try {
                const { ok, corpo } = await listarPapeis();

                if (!aceitaResultado) return;

                if (!ok) {
                    throw new Error(corpo.mensagem ?? 'Não foi possível obter os perfis.');
                }

                const lista = corpo.dados?.papeisAtivos;

                if (!Array.isArray(lista)) {
                    throw new Error('A resposta dos perfis é inválida.');
                }

                let selecaoGuardada = null;

                try {
                    selecaoGuardada = JSON.parse(
                        localStorage.getItem('contextoSelecionado')
                    );
                } catch {
                    localStorage.removeItem('contextoSelecionado');
                }

                //Só recupera uma escolha pertencente à mesma pessoa e cuja associação continua em vigor na API.
                const perfilGuardado = selecaoGuardada?.idUtilizador === idUtilizador
                    ? lista.find((item) =>
                        selecaoGuardada.chaveContexto
                            ? item.chaveContexto === selecaoGuardada.chaveContexto
                            : item.id === selecaoGuardada.idPerfil
                    )
                    : null;

                // Só permite um contexto
                const perfil = perfilGuardado ?? (lista.length === 1 ? lista[0] : null);

                if (perfil) {
                    localStorage.setItem('contextoSelecionado', JSON.stringify({
                        idUtilizador,
                        idPerfil: perfil.id, //este é o id da relação utilizador-papel-horta, o que permite diferenciar 
                        chaveContexto: perfil.chaveContexto,
                    }));
                } else {
                    localStorage.removeItem('contextoSelecionado');
                }

                setResultado({
                    token,
                    papeis: lista,

                    //Com apenas um papel, a seleção é automática:
                    perfilAtual: perfil,
                    erro: ''
                });
            } catch (erro) {
                if (!aceitaResultado) return;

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
            aceitaResultado = false;
        };
    }, [token, idUtilizador, tentativa]);

    // Só expõe perfis carregados para o token atual.
    // Evita reutilizar resultados de uma sessão anterior
    // durante uma mudança de conta ou de token.
    const resultadoAtual = token && resultado?.token === token ? resultado : null;

    const papeis = resultadoAtual?.papeis ?? [];
    const perfilAtual = resultadoAtual?.perfilAtual ?? null;
    const erroPapeis = resultadoAtual?.erro ?? '';

    const aValidarPapeis = Boolean(token && !resultadoAtual);

    const podeTrocarPerfil = !aValidarPapeis && !erroPapeis && papeis.length > 1;

    function selecionarPerfil(idPerfil) {
        const perfil = papeis.find((item) => item.id === idPerfil);

        if (!perfil) return false;

        localStorage.setItem(
            'contextoSelecionado',
            JSON.stringify({
                idUtilizador,
                idPerfil: perfil.id,
                chaveContexto: perfil.chaveContexto,
            })
        );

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
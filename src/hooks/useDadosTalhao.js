import { useEffects, useState } from 'react';

import { useAuth } from '../context/AuthContext.jsx';
import { obterHorta } from '../services/horta.service.js';
import { obterTalhao } from '../services/talhao.service.js';
import { terminarSessao } from '../services/auth.service.js';

export default function useDadosTalhao(idHorta, idTalhao) {
    const { terminarSessao } = useAuth();

    const [resultado, setResultado] = useState(null);
    const [tentativa, setTentativa] = useState(0);
    
    const chave = `${idHorta}:${idTalhao ?? 'novo'}:${tentativa}`;

    useEffect(() => {
        let aceitaResultado = true;

        const carregar = async () => {
            try {
                const respostas = await Promise.all([
                    obterHorta(idHorta),
                    ...(idTalhao ? [obterTalhao(idTalhao)] : []),
                ]);

                if (!aceitaResultado) return;

                if (respostas.some((resposta) => resposta.status === 401)) {
                    terminarSessao();
                    return;
                }

                const falha = respostas.find((resposta) => !resposta.ok);

                if (falha) {
                    setResultado({
                        chave,
                        erro: falha.corpo.mensagem ?? 'Não foi possível carregar os dados.',
                    });
                    return;
                }

                const horta = respostas[0].corpo.dados.horta;
                const talhao = idTalhao
                    ? respostas[1].corpo.dados
                    : null;

                if (talhao && talhao.idHorta !== Number(idHorta)) {
                    setResultado({
                        chave,
                        erro: 'O talhão não pertence à horta selecionada.',
                    });
                    return;
                }

                setResultado({
                    chave,
                    horta,
                    talhao,
                    erro: '',
                });
            } catch {
                if (aceitaResultado) {
                    setResultado({
                        chave,
                        erro: 'Não foi possível ligar ao servidor.',
                    });
                }
            }
        };

        carregar();

        return () => {
            aceitaResultado = false;
        };
    }, [idHorta, idTalhao, chave, terminarSessao]);

    //só disponibiliza os dados correspondentes ao pedido atual
    const atual = resultado?.chave === chave ? resultado : null;

    return {
        horta: atual?.horta ?? null,
        talhao: atual?.talhao ?? null,
        erro: atual?.erro ?? '',
        aCarregar: atual === null,
        tentarNovamente: () => setTentativa((valor) => valor + 1),
    };
}
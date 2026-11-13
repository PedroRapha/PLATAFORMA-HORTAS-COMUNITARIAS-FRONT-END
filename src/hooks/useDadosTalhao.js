import { useEffect, useState } from 'react';

import { useAuth } from '../context/AuthContext.jsx';
import { obterHorta } from '../services/horta.service.js';
import { obterTalhao } from '../services/talhao.service.js';

export default function useDadosTalhao(idHorta, idTalhao) {
    const { terminarSessao } = useAuth();

    const [resultado, setResultado] = useState(null);
    const [tentativa, setTentativa] = useState(0);
    
    const chave = `${idHorta}:${idTalhao ?? 'novo'}:${tentativa}`;

    useEffect(() => {
        let aceitaResultado = true;

        const carregar = async () => {
            try {
                const { ok, status, corpo } = idTalhao
                    ? await obterTalhao(idTalhao)
                    : await obterHorta(idHorta);

                if (!aceitaResultado) return;

                if (status === 401) {
                    terminarSessao();
                    return;
                }

                if (!ok) {
                    setResultado({
                        chave,
                        erro: corpo.mensagem ?? 'Não foi possível carregar os dados.',
                    });
                    return;
                }

                const talhao = idTalhao ? corpo.dados: null;
                const horta = talhao ? talhao.horta : corpo.dados.horta;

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
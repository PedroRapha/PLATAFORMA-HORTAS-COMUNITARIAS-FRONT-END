import { useEffect, useState } from "react";

import CalendarioIntervalo from "./CalendarioIntervalo.jsx";
import {
    AlertaErro,
    AlertaSucesso,
    Campo,
    classesInput,
} from '../gerais/CamposFormulario.jsx';

import {
    listarIndisponibilidadesDeTalhoes,
    criarIndisponibilidade,
    atualizarIndisponibilidade,
    cancelarIndisponiblidade,
} from '../../services/indisponibilidade.service.js';

const soData = (valor) => valor.slice(0, 10);
const mostrarData = (valor) => soValor(valor).split('-').reverse().join('/');

const formatoHoje = new Intl.DateTimeFormat('sv-SE', { //este formato de data é mais fácil para organizar por ordem crescente do texto
    timeZone: 'Europe/Lisbon',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

const obterEstado = (bloqueio, hoje) => {
    if(!bloqueio.ativo) return 'Cancelada';
    if(hoje < soData(bloqueio.dataInicio)) return 'Agendada';
    if(hoje > soData(bloqueio.dataFim)) return 'Terminada';
    return 'Em vigor';
};

export default function SeccaoIndisponibilidades({
    idTalhao,
    aoSessaoExpirada,
}) {
    const [bloqueios, setBloqueios] = useState([]);
    const [filtro, setFiltro] = useState('Todas');
    const [formulario, setFormulario] = useState(null);
    const [idACancelar, setIdACancelar] = useState(null);
    const [aCarregar, setACarregar] = useState(true);
    const [aGuardar, setAGuardar] = useState(false);
    const [erroLista, setErroLista] = useState('');
    const [erroAcao, setErroAcao] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        let aceitarResposta = true;

        const carregar = async () => {
            try {
                const { ok, status, corpo } = await listarIndisponibilidadesDeTalhoes();

                if (!aceitarResposta) return;
                if (status === 401) return aoSessaoExpirada();

                if (!ok) {
                    setErroLista(
                        corpo.mensagem ?? 'Não foi possível consultar os bloqueios.',
                    );
                    return;
                }

                setBloqueios(corpo.dados.filter((item) => item.idTalhao === idTalhao));
            } catch {
                if(aceitarResposta) setErroLista('Não foi possível ligar ao servidor.');
            } finally {
                if(aceitarResposta) setACarregar(false);
            }
        };

        carregar();

        return () => {
            aceitarResposta = false;
        };
    }, [idTalhao, tentativa, aoSessaoExpirada]);

    const hoje = formatoHoje.format(new Date());

    ///
}
import { Link } from "react-router-dom";
import {
    situacoesAtribuicao,
    formatarDataAtribuicao,
} from "../gestaoTalhao/formatosAtribuicao.js";

export default function CartaoAtribuicao({ atribuicao, destino }) {
    const { talhao } = atribuicao;
    const situacao = situacoesAtribuicao[atribuicao.situacao];

    return (
        <Link
            to={destino}
            className="cartao block h-full hover:bg-suave focus-visible:outline-2 focus-visible:outline-principal"
        >
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="titulo-seccao">{talhao.nome}</h3>
                    <p className="mt-1 text-sm text-secundario">{talhao.horta.nome}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-sm ${situacao.classes}`}>
                    {situacao.texto}
                </span>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                    <dt className="text-secundario">Início</dt>
                    <dd>{formatarDataAtribuicao(atribuicao.dataInicio)}</dd>
                </div>
                <div>
                    <dt className="text-secundario">Último</dt>
                    <dd>{formatarDataAtribuicao(atribuicao.dataFim)}</dd>
                </div>
            </dl>
        </Link>
    );
}
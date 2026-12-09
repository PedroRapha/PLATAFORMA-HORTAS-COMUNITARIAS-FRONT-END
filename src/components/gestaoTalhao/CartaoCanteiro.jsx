import { Link } from "react-router-dom";
import SeccaoPlantacoes from "../gestaoCanteiro/SeccaoPlantacoes.jsx";

export default function CartaoCanteiro({ canteiro, podeEditar = false, destinoEditar, destinoRegistar, aoDesativar }) {
    const ativo = canteiro.estado === 'ATIVO';

    return (
        <article className="cartao">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h3 className="titulo-seccao">
                    {canteiro.nome}
                </h3>

                {canteiro.inicial && (
                    <p className="mt-1 text-apoio text-secundario">
                        Canteiro inicial
                    </p>
                )}

                <span
                    className={`rounded-full px-3 py-1 text-apoio ${ativo ? 'bg-sucesso-fundo text-sucesso' : 'bg-desativado text-secundario'}`}
                >
                    {ativo ? 'Ativo' : 'Inativo'}
                </span>
            </div>

            <dl className="mt-6">
                <dt className="text-apoio text-secundario">
                    Área indicada
                </dt>
                <dd className="mt-1 font-medium">
                    {canteiro.area == null
                        ? 'Não indicada'
                        : `${Number(canteiro.area).toLocaleString('pt-PT')} m²`}
                </dd>
            </dl>

            <SeccaoPlantacoes idCanteiro={canteiro.id} />

            <div className="mt-6 flex flex-wrap gap-3">
                {podeEditar && ativo && (
                    <Link to={destinoRegistar} className="botao-principal">
                        Registar cultura
                    </Link>
                )}

                {podeEditar && ativo && (
                    <Link to={destinoEditar} className="botao-secundario">
                        Editar canteiro
                    </Link>
                )}

                {podeEditar && ativo && !canteiro.inicial && (
                    <button
                        type="button"
                        onClick={aoDesativar}
                        className="botao-secundario"
                    >
                        Desativar canteiro
                    </button>
                )}
            </div>
        </article>
    )
}
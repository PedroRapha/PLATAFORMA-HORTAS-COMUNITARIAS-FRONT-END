import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Campo,
    classesInput,
    AlertaErro,
} from "../gerais/CamposFormulario.jsx"

import { useAuth } from "../../context/AuthContext.jsx";
import {
    criarCanteiro,
    editarCanteiro,
} from "../../services/canteiro.service.js"

//o ponto flutuante causa certas aproximações que podem impedir que a validação do front-end
// armazene um canteiro com área legítima. É mais fácil fazer a conta com int
const emCentesimos = (area) => Math.round(Number(area ?? 0) * 100);

const formatarArea = (centesimos) => `${(centesimos / 100).toLocaleString('pt-PT')}  m²`

export default function EditorCanteiro({ talhao, canteiro = null }) {
    const navigate = useNavigate();
    const { terminarSessao } = useAuth();
    const novo = canteiro === null;

    const destino = `/hortas/${talhao.idHorta}/talhoes/${talhao.id}`;

    const [valores, setValores] = useState({
        nome: canteiro?.nome ?? '',
        area: canteiro?.area == null ? '' : String(canteiro.area),
    });
    const [erros, setErros] = useState({});
    const [erro, setErro] = useState('');
    const [aEnviar, setAEnviar] = useState(false);

    //como os inputs vêm como texto, primeiro tiramos os espaços extras no começo e no fim...
    const areaTexto = valores.area.trim();
    //...então convertemos num número. se o valor do texto estiver vazio, vira null.
    // Se estiver preenchido, é convertido em número
    const area = areaTexto === '' ? null : Number(areaTexto);

    //verifica se a área introduzida é válida
    const areaValida =
        area === null || //se é diferente de null e se cumpre todas as condições abaixo:
        (
            Number.isFinite(area) && //se é um número finito
            area >= 0 && //se é maior ou igual a zero
            area <= 999999.99 && //se é menor que o limite da base de dados
            Math.abs(area * 100 - Math.round(area * 100)) < 0.000001 //se tem mesmo o limite de duas casas decimais
        );

    //soma os valores dos canteiros do talhão. Se estiver editando, exclui o canteiro editado da conta
    const somaOutros = talhao.canteiros
        .filter((item) => item.estado === 'ATIVO' && item.id !== canteiro?.id)
        //o reduce vai percorrer o array e adicionar ao total o valor da área de cada item, que
        // corresponde a cada canteiro
        .reduce((total, item) => total + emCentesimos(item.area), 0);

    //faz a soma do valor proposto de área do canteiro com a soma dos outros canteiros
    const somaProposta = somaOutros + (areaValida ? emCentesimos(area) : 0);

    //verifica se a soma proposta excede a área total do talhão
    const excedeArea = areaValida && somaProposta > emCentesimos(talhao.area);

    function alterar(evento) {
        const { name, value } = evento.target;

        setValores((anteriores) => ({
            ...anteriores,
            [name]: value,
        }));
        setErros((anteriores) => ({
            ...anteriores,
            [name]: undefined,
        }));
        setErro('');
    }

    async function guardar(evento) {
        evento.preventDefault();

        if (aEnviar) return;

        if (!areaValida) {
            setErros({ area: ['Indique uma área válida, com até duas casas decimais.'] });
            return;
        }

        if (excedeArea) {
            setErros({ area: ['A soma das áreas indicadas excede a área do talhão.'] });
            return;
        }

        setAEnviar(true);
        setErros({});
        setErro('');

        try {
            const dados = {
                nome: valores.nome.trim(),
                area,
            };

            const resposta = novo
                ? await criarCanteiro(talhao.id, dados)
                : await editarCanteiro(canteiro.id, dados);

            if (resposta.status === 401) {
                terminarSessao();
                return;
            }

            if (!resposta.ok) {
                setErros(resposta.corpo.erros ?? {});
                setErro(
                    resposta.corpo.mensagem ??
                    'Não foi possível guardar o canteiro.',
                );
                return;
            }

            navigate(destino, {
                replace: true,
                state: {
                    mensagem: novo
                        ? 'Canteiro criado com sucesso.'
                        : 'Canteiro atualizado com sucesso.',
                },
            });
        } catch {
            setErro('Não foi possível ligar ao servidor.');
        } finally {
            setAEnviar(false);
        }
    }

    const erroArea = erros.area ?? (
        excedeArea
            ? ['A soma das áreas indicadas excede a área do talhão.']
            : undefined
    );

    return (
        <form onSubmit={guardar} className="mt-6 space-y-6">
            <AlertaErro>{erro}</AlertaErro>

            <fieldset disabled={aEnviar} className="cartao space-y-6">
                <h2 className="titulo-seccao">Dados do canteiro</h2>

                <Campo
                    id="nome-canteiro"
                    label="Nome do Canteiro *"
                    erro={erros.nome}
                >
                    <input
                        id="nome-canteiro"
                        name="nome"
                        type="text"
                        required
                        maxLength={50}
                        value={valores.nome}
                        onChange={alterar}
                        className={classesInput(erros.nome)}
                        aria-invalid={Boolean(erros.nome)}
                        aria-describedby={
                            erros.nome ? 'nome-canteiro-erro' : undefined
                        }
                    />
                </Campo>

                <Campo
                    id="area-canteiro"
                    label="Área (m²)"
                    erro={erroArea}
                >
                    <input
                        id="area-canteiro"
                        name="area"
                        type="number"
                        min={0}
                        max={999999.99}
                        step={0.01}
                        value={valores.area}
                        onChange={alterar}
                        className={classesInput(erroArea)}
                        aria-invalid={Boolean(erroArea)}
                        aria-describedby={
                            erroArea ? 'area-canteiro-erro' : undefined
                        }
                    />
                </Campo>
            </fieldset>

            <section className="cartao">
                <h2 className="titulo-seccao">Verificação das áreas</h2>

                <dl className="mt-6 grid gap-6 sm:grid-cols-3">
                    <div>
                        <dt className="text-apoio text-secundario">
                            Outros canteiros ativos
                        </dt>
                        <dd className="mt-2">{formatarArea(somaOutros)}</dd>
                    </div>

                    <div>
                        <dt className="text-apoio text-secundario">
                            Soma após guardar
                        </dt>
                        <dd className="mt-2">{areaValida ? formatarArea(somaProposta) : '-'}</dd>
                    </div>

                    <div>
                        <dt className="text-apoio text-secundario">
                            Área total do talhão
                        </dt>
                        <dd className="mt-2">{formatarArea(emCentesimos(talhao.area))}</dd>
                    </div>
                </dl>
            </section>

            <div className="flex flex-wrap gap-3">
                <button
                    type="submit"
                    className="botao-principal"
                    disabled={aEnviar || excedeArea || !areaValida}
                >
                    {aEnviar
                        ? 'A guardar...'
                        : novo
                            ? 'Criar canteiro'
                            : 'Guardar alterações'}
                </button>

                {aEnviar ? (
                    <button
                        type="button"
                        disabled
                        className="botao-secundario"
                    >
                        Cancelar
                    </button>
                ) : (
                    <Link to={destino} className="botao-secundario">
                        Cancelar
                    </Link>
                )}
            </div>
        </form>
    );
}
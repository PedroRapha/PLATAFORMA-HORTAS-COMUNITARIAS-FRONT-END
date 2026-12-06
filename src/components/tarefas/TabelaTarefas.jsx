import { Link, useNavigate } from "react-router-dom";

import EstadoTarefa from "./EstadoTarefa.jsx";
import {
    tiposTarefa,
    formatarDataTarefa,
} from "./formatosTarefa.js";
import MenuAcoesTarefa from "./MenuAcoesTarefa.jsx";

export default function TabelaTarefas({
    tarefas,
    mostrarLocal = false,
    mostrarResponsavel = false,
    obterAcoes = () => ({}),
    aoRegistarProgresso,
    aoConcluir,
    aoCancelar,
}) {
    const navigate = useNavigate();

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-center text-sm">
                <caption className="sr-only">
                    Listagem de tarefas
                </caption>

                <thead className="bg-suave text-secundario">
                    <tr>
                        {mostrarLocal && (
                            <th scope="col" className="p-3">
                                Local
                            </th>
                        )}

                        <th scope="col" className="p-3">
                            Tipo
                        </th>

                        <th scope="col" className="p-3">
                            Descrição
                        </th>

                        {mostrarResponsavel && (
                            <th scope="col" className="p-3">
                                Responsável
                            </th>
                        )}

                        <th scope="col" className="p-3">
                            Data agendada
                        </th>

                        <th scope="col" className="p-3">
                            Estado
                        </th>

                        <th scope="col" className="w-px whitespace-nowrap p-3">
                            Ações
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {tarefas.map((tarefa) => {
                        const destino = `/tarefas/${tarefa.id}`;
                        const acoes = obterAcoes(tarefa);
                        
                        const local =
                            tarefa.talhao?.nome ??
                            tarefa.zonaComum?.nome ??
                            'Por indicar';

                        return (
                            <tr
                                key={tarefa.id}
                                className="cursor-pointer border-b border-contorno hover:bg-suave focus-within:bg-suave"
                                onClick={(evento) => {
                                    //como a linha também é clicável, dá prioridade aos botões e menus no caso de um clique
                                    if (evento.target.closest('a, button, select, option')) return;

                                    navigate(destino);
                                }}
                            >
                                {mostrarLocal && (
                                    <td className="p-3">
                                        {local}
                                    </td>
                                )}

                                <th
                                    scope="row"
                                    className="p-3 font-medium"
                                >
                                    <Link
                                        to={destino}
                                        className="font-semibold text-principal hover:underline"
                                    >
                                        {tiposTarefa[tarefa.tipoTarefa] ??
                                            tarefa.tipoTarefa}
                                    </Link>
                                </th>

                                <td className="min-w-48 p-3">
                                    <span className="whitespace-pre-wrap break-words">
                                        {tarefa.descricao || 'Sem descrição'}
                                    </span>
                                </td>

                                {mostrarResponsavel && (
                                    <td className="p-3">
                                        {tarefa.responsavel?.nomeCompleto ?? 'Por atribuir'}
                                    </td>
                                )}

                                <td className="whitespace-nowrap p-3">
                                    {formatarDataTarefa(tarefa.dataAgendada)}
                                </td>

                                <td className="p-3">
                                    <EstadoTarefa estado={tarefa.estado} />
                                </td>

                                <td className="w-px whitespace-nowrap p-3">
                                    <MenuAcoesTarefa
                                        aoConsultar={() => navigate(destino)}
                                        aoRegistarProgresso={
                                            acoes.podeExecutar && aoRegistarProgresso
                                                ? () => aoRegistarProgresso(tarefa)
                                                : undefined
                                        }
                                        /*
                                        aoEditar={
                                            acoes.podeEditar
                                                ? () => navigate(`${destino}/editar`)
                                                : undefined
                                        }
                                        */
                                        aoConcluir={
                                            acoes.podeExecutar && aoConcluir
                                                ? () => aoConcluir(tarefa)
                                                : undefined
                                        }
                                        aoCancelar={
                                            acoes.podeCancelar && aoCancelar
                                                ? () => aoCancelar(tarefa)
                                                : undefined
                                        }
                                    />
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    );
}
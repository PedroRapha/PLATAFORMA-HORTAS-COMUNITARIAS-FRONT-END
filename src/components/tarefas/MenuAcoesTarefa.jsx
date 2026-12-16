import { useId, useState } from "react";
import {
    classesInput,
} from "../gerais/CamposFormulario.jsx"

export default function MenuAcoesTarefa({
    aoConsultar,
    aoEditar,
    aoRegistarProgresso,
    aoConcluir,
    aoCancelar,
}) {
    const id = useId();
    const [acao, setAcao] = useState('');

    // A página passa uma função para cada ação que pretende disponibilizar.
    // O menu esconde as opções sem função e executa a escolhida.
    // Assim, pode ser reutilizado sem conhecer os papéis dos utilizadores.
    const opcoes = [
        {
            valor: 'CONSULTAR',
            texto: 'Consultar',
            executar: aoConsultar
        },

        {
            valor: 'EDITAR',
            texto: 'Editar',
            executar: aoEditar
        },

        {
            valor: 'PROGRESSO',
            texto: 'Registar progresso',
            executar: aoRegistarProgresso
        },

        {
            valor: 'CONCLUIR',
            texto: 'Concluir',
            executar: aoConcluir
        },

        {
            valor: 'CANCELAR',
            texto: 'Cancelar',
            executar: aoCancelar
        },
        //o filtro deixa apenas as opções disponíveis (por exemplo, esconde botões quando não pode editar)
    ].filter((opcao) => typeof opcao.executar === 'function');

    const selecionada = opcoes.find((opcao) => opcao.valor === acao);

    function executar() {
        if (!selecionada) return;

        selecionada.executar();
        setAcao('');
    }

    if (opcoes.length === 0) return null;

    return (
        <div
            className="flex items-center gap-2"
            //parar a propagação impede que o clique passe para a linha, que também é clicável
            onClick={(evento) => evento.stopPropagation()}
        >
            <label htmlFor={id} className="sr-only">
                Ação da tarefa
            </label>

            <select
                id={id}
                value={selecionada?.valor ?? ''}
                onChange={(evento) => setAcao(evento.target.value)}
                className={`${classesInput()} min-w-44`}
            >
                <option value="">Escolher ação</option>

                {opcoes.map(({ valor, texto }) => (
                    <option key={valor} value={valor}>
                        {texto}
                    </option>
                ))}
            </select>

            <button
                type="button"
                disabled={!selecionada}
                onClick={executar}
                className="botao-secundario shrink-0"
            >
                Executar
            </button>
        </div>
    );
}
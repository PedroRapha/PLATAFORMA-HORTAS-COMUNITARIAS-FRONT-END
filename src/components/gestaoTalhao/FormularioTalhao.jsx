import { Campo, classesInput } from '../gerais/CamposFormulario.jsx';

export const TALHAO_VAZIO = {
    nome: '',
    area: '',
    diasPousio: '0',
};

export const talhaoParaFormulario = (talhao) => ({
    nome: talhao.nome,
    area: String(talhao.area),
    diasPousio: String(talhao.diasPousio),
});

//Converte os inputs para os tipos esperados pela API:
export const prepararDadosTalhao = (valores, idHorta) => ({
    idHorta: Number(idHorta),
    nome: valores.nome.trim(),
    area: Number(valores.area),
    diasPousio: valores.diasPousio.trim() === ''
        ? 0
        : Number(valores.diasPousio),
});

export default function FormularioTalhao({ valores, erros, aoAlterar, desativado = false }) {
    const propriedades = (nome) => ({
        id: nome,
        name: nome,
        value: valores[nome],
        onChange: aoAlterar,
        className: classesInput(erros[nome]),
        'aria-invalid': Boolean(erros[nome]),
        'aria-describedby': erros[nome] ? `${nome}-erro` : undefined,
    });

    return (
        <fieldset
            disabled={desativado}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2"
        >
            <div className="sm:col-span-2">
                <Campo
                    id="nome"
                    label="Nome do Talhao *"
                    erro={erros.nome}
                >
                    <input
                        {...propriedades('nome')}
                        type="text"
                        required
                        minLength={2}
                        maxLength={50}
                        autoComplete="off"
                        placeholder="Ex.: A-01"
                    />
                </Campo>
            </div>

            <Campo
                id="area"
                label="Área em m² *"
                erro={erros.area}
            >
                <input
                    {...propriedades('area')}
                    type="number"
                    required
                    min={0.01}
                    max={999999.99}
                    step={0.01}
                />
            </Campo>

            <Campo
                id="diasPousio"
                label="Período mínimo de pousio em dias"
                erro={erros.diasPousio}
            >
                <input
                    {...propriedades('diasPousio')}
                    type="number"
                    min={0}
                    max={2147483647}
                    step={1}
                />
            </Campo>
        </fieldset>
    )
}
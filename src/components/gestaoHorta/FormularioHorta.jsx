import { Campo, classesInput } from '../gerais/CamposFormulario.jsx';

// Nomes dos campos, iguais aos do model Horta e da validação do back-end
export const CAMPOS_HORTA = [
  'nome',
  'moradaLn1',
  'moradaLn2',
  'codPostal',
  'latitude',
  'longitude',
  'areaTotal',
  'tipoSolo',
  'fonteAguaPrincipal',
  'horarioFuncionamento',
];

// Formulário vazio (registo de uma horta nova)
export const HORTA_VAZIA = Object.fromEntries(CAMPOS_HORTA.map((campo) => [campo, '']));

// Dados da API → valores do formulário.
// Um <input> só trabalha com texto: null passa a '' e os números passam a texto (38.77 → '38.77').
export const hortaParaFormulario = (horta) =>
  Object.fromEntries(
    CAMPOS_HORTA.map((campo) => [campo, horta?.[campo] == null ? '' : String(horta[campo])]),
  );

// Compara o formulário com a horta original e devolve SÓ o que mudou (para o PATCH).
// Regra extra: a latitude e a longitude vão sempre juntas (o back-end exige-o),
// por isso, se uma mudou, envia-se também a outra.
export const calcularAlteracoesHorta = (valores, horta) => {
  const original = hortaParaFormulario(horta);

  const alteracoes = Object.fromEntries(
    CAMPOS_HORTA.filter((campo) => valores[campo].trim() !== original[campo]).map((campo) => [
      campo,
      valores[campo],
    ]),
  );

  if ('latitude' in alteracoes || 'longitude' in alteracoes) {
    alteracoes.latitude = valores.latitude;
    alteracoes.longitude = valores.longitude;
  }

  return alteracoes;
};

export default function FormularioHorta({ valores, erros, aoAlterar }) {
  // Liga cada <input> ao seu valor, erro e função (evita repetir em todos os campos)
  const propsCampo = (nome) => ({
    id: nome,
    name: nome,
    value: valores[nome],
    onChange: aoAlterar,
    className: classesInput(erros[nome]),
    'aria-invalid': !!erros[nome],
    'aria-describedby': erros[nome] ? `${nome}-erro` : undefined,
  });

  return (
    <div className="space-y-8">
      {/* ---------- Identificação e localização ---------- */}
      <fieldset>
        <legend className="titulo-seccao">Identificação e localização</legend>

        {/* Uma coluna no telemóvel; duas a partir de "sm" */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Campo id="nome" label="Nome da horta *" erro={erros.nome}>
              <input {...propsCampo('nome')} type="text" placeholder="Horta Comunitária do Lumiar" />
            </Campo>
          </div>

          <div className="sm:col-span-2">
            <Campo id="moradaLn1" label="Morada *" erro={erros.moradaLn1}>
              <input {...propsCampo('moradaLn1')} type="text" placeholder="Rua, número" />
            </Campo>
          </div>

          <div className="sm:col-span-2">
            <Campo id="moradaLn2" label="Morada (linha 2)" erro={erros.moradaLn2}>
              <input {...propsCampo('moradaLn2')} type="text" placeholder="Complemento (opcional)" />
            </Campo>
          </div>

          <Campo id="codPostal" label="Código postal *" erro={erros.codPostal}>
            <input
              {...propsCampo('codPostal')}
              type="text"
              inputMode="numeric"
              placeholder="1600-001"
              maxLength={8}
            />
          </Campo>

          {/* Espaço vazio para o código postal não ficar sozinho e largo em ecrãs grandes */}
          <div className="hidden sm:block" />

          {/* inputMode="decimal": teclado numérico com vírgula no telemóvel.
              type="text" (e não "number") para aceitar "38,77" com vírgula. */}
          <Campo id="latitude" label="Latitude" erro={erros.latitude} ajuda="Ex.: 38,7712">
            <input {...propsCampo('latitude')} type="text" inputMode="decimal" placeholder="38,7712" />
          </Campo>

          <Campo id="longitude" label="Longitude" erro={erros.longitude} ajuda="Ex.: -9,1601">
            <input {...propsCampo('longitude')} type="text" inputMode="decimal" placeholder="-9,1601" />
          </Campo>
        </div>
      </fieldset>

      {/* ---------- Características ---------- */}
      <fieldset>
        <legend className="titulo-seccao">Características</legend>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Campo id="areaTotal" label="Área total (m²)" erro={erros.areaTotal}>
            <input {...propsCampo('areaTotal')} type="text" inputMode="decimal" placeholder="2500" />
          </Campo>

          <Campo id="tipoSolo" label="Tipo de solo" erro={erros.tipoSolo}>
            <input {...propsCampo('tipoSolo')} type="text" placeholder="Argiloso" />
          </Campo>

          <Campo id="fonteAguaPrincipal" label="Fonte de água principal" erro={erros.fonteAguaPrincipal}>
            <input {...propsCampo('fonteAguaPrincipal')} type="text" placeholder="Poço" />
          </Campo>

          <Campo
            id="horarioFuncionamento"
            label="Horário de funcionamento"
            erro={erros.horarioFuncionamento}
          >
            <input
              {...propsCampo('horarioFuncionamento')}
              type="text"
              placeholder="Todos os dias, 8h–20h"
            />
          </Campo>
        </div>
      </fieldset>

      <p className="text-apoio text-secundario">
        Os campos com * são obrigatórios. Para apagar um dado opcional, deixe o campo vazio.
      </p>
    </div>
  );
}

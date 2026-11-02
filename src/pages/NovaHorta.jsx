import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import FormularioHorta, { HORTA_VAZIA } from '../components/gestaoHorta/FormularioHorta.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { criarHorta } from '../services/horta.service.js';
import { AlertaErro } from '../components/gerais/CamposFormulario.jsx';
import { IconeSetaEsquerda } from '../components/gerais/Icones.jsx';

export default function NovaHorta() {
  const navigate = useNavigate();
  const { utilizador, terminarSessao } = useAuth();

  const [valores, setValores] = useState(HORTA_VAZIA);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  // Igual ao "alterar" do Registo e da Conta
  const alterar = (e) => {
    const { name, value } = e.target;
    setValores((anterior) => ({ ...anterior, [name]: value }));
    if (erros[name]) setErros((anteriores) => ({ ...anteriores, [name]: undefined }));
  };

  const guardar = async (e) => {
    e.preventDefault();
    setErros({});
    setErroGeral('');
    setAEnviar(true);

    try {

      const { ok, status, corpo } = await criarHorta(valores);

      if (ok) {
        navigate(`/hortas/${corpo.dados.horta.id}`, {
          replace: true, // "Voltar" no browser não regressa a um formulário já enviado
          state: { mensagem: 'Horta registada. Pode agora definir o Gestor.' },
        });
        return;
      }

      if (status === 400) {
        setErros(corpo.erros ?? {});
        if (corpo.mensagem) setErroGeral(corpo.mensagem);
        return;
      }
      if (status === 401) {
        terminarSessao();
        return;
      }
      // 403: não tem a permissão horta:criar
      setErroGeral(corpo.mensagem ?? 'Não foi possível registar a horta. Tente novamente.');
    } catch {
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação e tente novamente.');
    } finally {
      setAEnviar(false);
    }
  };

  return (
    <AppLayout caminhoAtual="Registar horta" utilizador={utilizador} aoSair={terminarSessao}>
      <Link
        to="/hortas"
        className="inline-flex items-center gap-2 py-1 text-sm font-semibold text-principal hover:underline"
      >
        <IconeSetaEsquerda tamanho={16} />
        Hortas
      </Link>

      <h1 className="titulo-pagina mt-4 sm:text-3xl">Registar horta</h1>
      <p className="mt-2 text-sm text-secundario sm:text-base">
        Indique os dados gerais da horta comunitária.
      </p>

      <form onSubmit={guardar} noValidate className="cartao mt-6">
        <AlertaErro>{erroGeral}</AlertaErro>

        <div className="mt-2">
          <FormularioHorta valores={valores} erros={erros} aoAlterar={alterar} />
        </div>

        {/* Botões: em coluna no telemóvel (o principal primeiro), em linha a partir de "sm" */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Link to="/hortas" className="botao-secundario order-2 sm:order-1">
            Cancelar
          </Link>
          <button type="submit" disabled={aEnviar} className="botao-principal order-1 sm:order-2">
            {aEnviar ? 'A registar…' : 'Registar horta'}
          </button>
        </div>
      </form>
    </AppLayout>
  );
}

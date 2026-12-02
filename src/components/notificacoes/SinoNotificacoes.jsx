// src/components/notificacoes/SinoNotificacoes.jsx
// O sino da NavBar com o número de não lidas. Leva à página /notificacoes.
// O número atualiza-se: ao abrir, a cada minuto, quando se volta ao separador do browser
// e logo que a página das notificações muda alguma coisa (evento EVENTO_ATUALIZADAS).
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { contarNaoLidas, EVENTO_ATUALIZADAS } from '../../services/notificacoes.service.js';
import { IconeSino } from './IconesNotificacoes.jsx';

const INTERVALO_MS = 60 * 1000;

// comTexto: mostra "Notificações" ao lado do sino (para a lista de ligações da NavBar)
export default function SinoNotificacoes({ comTexto = false, aoClicar }) {
  const [naoLidas, setNaoLidas] = useState(0);
  const { pathname } = useLocation();
  const ativo = pathname.startsWith('/notificacoes');

  // Pede o número ao servidor. Se falhar, fica o número anterior (não vale a pena mostrar erro por isto).
  const atualizar = useCallback(async () => {
    try {
      const { ok, corpo } = await contarNaoLidas();
      if (ok) setNaoLidas(corpo.dados.naoLidas);
    } catch {
      /* sem ligação: tenta-se no próximo minuto */
    }
  }, []);

  useEffect(() => {
    atualizar();
    const intervalo = setInterval(atualizar, INTERVALO_MS);
    // Voltar ao separador do browser: atualiza logo
    const aoVoltar = () => document.visibilityState === 'visible' && atualizar();
    // A página das notificações mudou alguma coisa: usa o número que ela já sabe
    const aoMudar = (e) => (typeof e.detail?.naoLidas === 'number' ? setNaoLidas(e.detail.naoLidas) : atualizar());

    document.addEventListener('visibilitychange', aoVoltar);
    window.addEventListener(EVENTO_ATUALIZADAS, aoMudar);
    return () => {
      clearInterval(intervalo);
      document.removeEventListener('visibilitychange', aoVoltar);
      window.removeEventListener(EVENTO_ATUALIZADAS, aoMudar);
    };
  }, [atualizar]);

  const texto = naoLidas > 99 ? '99+' : String(naoLidas);
  const rotulo = naoLidas === 0 ? 'Notificações, nenhuma por ler' : `Notificações, ${naoLidas} por ler`;

  return (
    <Link
      to="/notificacoes"
      onClick={aoClicar}
      aria-label={comTexto ? undefined : rotulo}
      aria-current={ativo ? 'page' : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-controle px-3 text-sm transition-colors ${ativo
          ? "bg-suave font-semibold text-principal"
          : "text-texto hover:bg-suave"
        }`}
    >
      <span className="relative">
        <IconeSino className="h-5 w-5" />
        {naoLidas > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-2 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-erro px-1 text-[11px] font-semibold leading-none text-superficie ring-2 ring-superficie"
          >
            {texto}
          </span>
        )}
      </span>
      {comTexto && (
        <>
          <span className="flex-1">Notificações</span>
          <span className="sr-only">{naoLidas === 0 ? ', nenhuma por ler' : `, ${naoLidas} por ler`}</span>
        </>
      )}
    </Link>
  );
}

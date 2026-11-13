import { useEffect, useState } from "react";

import CartaoAtribuicao from "./CartaoAtribuicao.jsx";
import { AlertaErro } from "../gerais/CamposFormulario.jsx";
import { listarMinhasAtribuicoes } from "../../services/atribuicao.service.js";

export default function MinhasAtribuicoesDoTalhao({ idTalhao, aoSessaoExpirada }) {
    const [lista, setLista] = useState([]);
    const [erro, setErro] = useState('');

    useEffect(() => {
        let aceitaResposta = true;

        async function carregar() {
            try {
                const { ok, status, corpo } = await listarMinhasAtribuicoes();

                if(!aceitaResposta) return;

                if (status === 401) {
                    aoSessaoExpirada();
                    return;
                }

                if (!ok) {
                    throw new Error(corpo.mensagem ?? 'Não foi possível consultar as suas atribuições.');
                }

                setLista(corpo.dados.atribuicoes.filter(
                    (item) => Number(item.talhao.id) === Number(idTalhao),
                ));
            } catch (erroConsulta) {
                if (aceitaResposta) setErro(erroConsulta.message);
            }
        }

        carregar();

        return () => {
            aceitaResposta = false;
        };
    }, [idTalhao, aoSessaoExpirada]);

    if (erro) return <AlertaErro>{erro}</AlertaErro>
    if (lista.length === 0) return null;

    return (
        <section className="mt-6" aria-labelledby="titulo-minhas-atribuicoes">
            <h2 id="titulo-minhas-atribuicoes" className="titulo-seccao">
                As minhas atribuições neste talhão
            </h2>

            <ul className="mt-4 grid gap-4 xl:grid-cols-2">
                {lista.map((atribuicao) => (
                    <li key={atribuicao.id}>
                        <CartaoAtribuicao
                            atribuicao={atribuicao}
                            destino={`/atribuicoes/${atribuicao.id}`}
                        />
                    </li>
                ))}
            </ul>
        </section>
    );
}
// Ponte entre o Radar Local e o Mercado Pago (Cloudflare Workers).
// Segredos: MP_TOKEN (Access Token de produção) e SENHA (mínimo 12 caracteres).
// Variável: ORIGEM (endereço do seu site, ex.: https://seuusuario.github.io)
export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": env.ORIGEM,
      "Access-Control-Allow-Headers": "Authorization",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Cache-Control": "no-store",
    };
    const json = (body, status = 200) => Response.json(body, { status, headers: cors });
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "GET") return json({ erro: "Método não permitido." }, 405);
    if (!env.MP_TOKEN || !env.SENHA || env.SENHA.length < 12)
      return json({ erro: "Configure MP_TOKEN e SENHA (12+ caracteres) no Worker." }, 500);
    if (req.headers.get("Authorization") !== "Bearer " + env.SENHA)
      return json({ erro: "Senha incorreta." }, 401);

    const mp = async (path) => {
      const r = await fetch("https://api.mercadopago.com" + path, {
        headers: { Authorization: "Bearer " + env.MP_TOKEN },
      });
      if (!r.ok) throw new Error("O Mercado Pago respondeu " + r.status + ".");
      return r.json();
    };
    try {
      const eu = await mp("/users/me");
      const vendas = [];
      let total = 0;
      for (let offset = 0; offset < 2000; offset += 100) {
        const d = await mp(
          "/v1/payments/search?sort=date_created&criteria=desc&range=date_created" +
          "&begin_date=NOW-90DAYS&end_date=NOW&collector.id=" + eu.id + "&limit=100&offset=" + offset
        );
        total = d.paging.total;
        for (const p of d.results) {
          if (String(p.collector_id ?? p.collector?.id) !== String(eu.id)) continue;
          // Só o necessário para o painel: nenhum dado do comprador sai daqui.
          vendas.push({
            id: p.id,
            data: p.date_approved || p.date_created,
            status: p.status,
            valor: p.transaction_amount,
            estornado: p.transaction_amount_refunded || 0,
            liquido: p.transaction_details?.net_received_amount || 0,
            libera: p.money_release_date,
            meio: p.payment_type_id === "bank_transfer" ? "Pix" : p.payment_method_id,
            descricao: p.description || "Venda",
          });
        }
        if (offset + 100 >= total) break;
      }
      return json({ vendas, cortado: total > 2000 });
    } catch (e) {
      return json({ erro: e.message }, 502);
    }
  },
};

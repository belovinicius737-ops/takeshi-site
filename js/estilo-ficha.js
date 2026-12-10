// Cores, fonte e foto de fundo escolhidas pela própria pessoa
function estiloFicha(m) {
  const hex = (c) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : "");
  const v = [`--cor:${corOk(m.cor)}`];
  for (const [k, nome] of [["fundo", "--fb"], ["painel", "--pn"], ["destaque", "--ac"], ["texto", "--tx"]]) if (hex(m.cores?.[k])) v.push(`${nome}:${m.cores[k]}`);
  if (FONTES[m.fonte] && m.fonte) v.push(`--t:'${m.fonte}'`);
  if (imgOk(m.fundoFoto)) v.push(`background-image:linear-gradient(#0008,#000a),url(&quot;${esc(m.fundoFoto)}&quot;)`);
  return v.join(";");
}

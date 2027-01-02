const TELEFONE_ADMIN = "244923000000";
const TAXA_APP = 0.15;

const TABELA_ROTAS = {
  "Funda-Funda": { km: 1.5, taxa: 500 },
  "Funda-Sequele": { km: 6.5, taxa: 800 },
  "Funda-Cacuaco": { km: 11.0, taxa: 1000 },
  "Funda-Panguila": { km: 15.0, taxa: 1500 },
  "Sequele-Sequele": { km: 1.5, taxa: 500 },
  "Sequele-Cacuaco": { km: 7.0, taxa: 800 },
  "Sequele-Panguila": { km: 12.0, taxa: 1200 },
  "Cacuaco-Cacuaco": { km: 1.5, taxa: 500 },
  "Cacuaco-Panguila": { km: 6.0, taxa: 800 },
  "Panguila-Panguila": { km: 1.5, taxa: 500 }
};

let produtos = JSON.parse(localStorage.getItem("ma_produtos")) || [
  {
    id: 1,
    titulo: "Lote 2 T-Shirts Algodão (Tam. M)",
    precoVendedor: 3000,
    vendedor: "Maria João",
    zona: "Funda",
    ponto: "Bomba da Pumangol da Funda",
    detalhe: "Sem manchas, pouco uso • Junta com outras peças dela"
  },
  {
    id: 2,
    titulo: "Calça Jeans Cintura Alta (Tam. 38)",
    precoVendedor: 3500,
    vendedor: "Maria João",
    zona: "Funda",
    ponto: "Bomba da Pumangol da Funda",
    detalhe: "Mesma vendedora — 1 única entrega para tudo!"
  },
  {
    id: 3,
    titulo: "Ténis Nike Air Force Branco (42)",
    precoVendedor: 10000,
    vendedor: "Carlos Manuel",
    zona: "Sequele",
    ponto: "Paragem Principal Bloco 4",
    detalhe: "Original usado, sola limpa e conservada"
  }
];

let pedidos = JSON.parse(localStorage.getItem("ma_pedidos")) || [];
let zonaComprador = "Funda";
let sacola = [];

function verificarHorario() {
  const hora = new Date().getHours();
  const el = document.getElementById("status-horario");
  if (!el) return;
  if (hora >= 8 && hora < 19) {
    el.innerText = "🟢 Entregas Ativas hoje (08h–19h)";
  } else {
    el.innerText = "🌙 Fora de hora • Entregas amanhã às 08h";
  }
}

function precoFinalVitrine(precoVendedor) {
  return Math.round(precoVendedor * (1 + TAXA_APP));
}

function formatarKz(valor) {
  return Number(valor).toLocaleString("pt-AO") + " Kz";
}

function obterRota(z1, z2) {
  return TABELA_ROTAS[`${z1}-${z2}`] || TABELA_ROTAS[`${z2}-${z1}`] || { km: 5.0, taxa: 800 };
}

function mudarTela(tela) {
  ["vitrine", "publicar", "pedidos"].forEach(t => {
    document.getElementById(`tela-${t}`).classList.add("hidden");
    document.getElementById(`nav-${t}`).className = "flex-1 py-2 rounded-xl font-bold text-xs bg-green-700 text-white";
  });
  document.getElementById(`tela-${tela}`).classList.remove("hidden");
  document.getElementById(`nav-${tela}`).className = "flex-1 py-2 rounded-xl font-bold text-xs bg-white text-green-700 shadow-sm";
  if (tela === "pedidos") renderizarPedidos();
}

function mudarZona(novaZona) {
  zonaComprador = novaZona;
  document.getElementById("zona-topo").innerText = novaZona;
  renderizarProdutos();
}

function simularComissao() {
  const base = Number(document.getElementById("inp-preco").value) || 0;
  const final = precoFinalVitrine(base);
  const taxa = final - base;
  document.getElementById("sim-vendedor").innerText = formatarKz(base);
  document.getElementById("sim-taxa").innerText = formatarKz(taxa);
  document.getElementById("sim-final").innerText = formatarKz(final);
}

function publicarProduto() {
  const vendedor = document.getElementById("inp-vendedor").value.trim();
  const zona = document.getElementById("inp-zona").value;
  const precoVendedor = Number(document.getElementById("inp-preco").value);
  const titulo = document.getElementById("inp-titulo").value.trim();
  const ponto = document.getElementById("inp-ponto").value.trim();
  const detalhe = document.getElementById("inp-detalhe").value.trim() || "Verificado localmente";

  if (!vendedor || !precoVendedor || !titulo || !ponto) {
    alert("Preenche o nome do vendedor, preço, título e ponto de referência.");
    return;
  }

  produtos.unshift({ id: Date.now(), titulo, precoVendedor, vendedor, zona, ponto, detalhe });
  localStorage.setItem("ma_produtos", JSON.stringify(produtos));
  alert("Artigo publicado na vitrine com Selo Verificado!");
  mudarTela("vitrine");
  renderizarProdutos();
}

function adicionarSacola(id) {
  const item = produtos.find(p => p.id === id);
  if (sacola.length > 0 && sacola[0].vendedor !== item.vendedor) {
    if (!confirm(`A sacola tem peças de ${sacola[0].vendedor}. Queres limpar para juntar peças de ${item.vendedor}?`)) return;
    sacola = [];
  }
  sacola.push(item);
  atualizarBarraSacola();
}

function limparSacola() {
  sacola = [];
  atualizarBarraSacola();
}

function atualizarBarraSacola() {
  const barra = document.getElementById("barra-sacola");
  if (sacola.length === 0) {
    barra.classList.add("hidden");
    return;
  }
  barra.classList.remove("hidden");
  const total = sacola.reduce((acc, p) => acc + precoFinalVitrine(p.precoVendedor), 0);
  document.getElementById("sacola-vendedor").innerText = `Sacola de ${sacola[0].vendedor} (${sacola[0].zona})`;
  document.getElementById("sacola-resumo").innerText = `${sacola.length} ${sacola.length === 1 ? "peça" : "peças"} • ${formatarKz(total)}`;
}

function abrirCheckout() {
  if (sacola.length === 0) return;
  const v = sacola[0];
  const rota = obterRota(zonaComprador, v.zona);
  document.getElementById("chk-info-vendedor").innerText = `Vendedor: ${v.vendedor} • ${v.zona} (~${rota.km} km) • Ref: ${v.ponto}`;
  document.getElementById("chk-valor-moto").innerText = formatarKz(rota.taxa);
  document.getElementById("chk-desc-moto").innerText = `${v.zona} → ${zonaComprador} (~${rota.km} km)`;
  atualizarTotalCheckout();
  document.getElementById("modal-checkout").classList.remove("hidden");
}

function fecharCheckout() {
  document.getElementById("modal-checkout").classList.add("hidden");
}

function atualizarTotalCheckout() {
  if (sacola.length === 0) return;
  const v = sacola[0];
  const rota = obterRota(zonaComprador, v.zona);
  const tipo = document.querySelector('input[name="tipo-entrega"]:checked').value;
  const totalProdutos = sacola.reduce((acc, p) => acc + precoFinalVitrine(p.precoVendedor), 0);
  const taxaEntrega = tipo === "moto" ? rota.taxa : 0;
  document.getElementById("chk-total-pagar").innerText = formatarKz(totalProdutos + taxaEntrega);
}

function confirmarPedido(canal) {
  if (sacola.length === 0) return;
  const v = sacola[0];
  const rota = obterRota(zonaComprador, v.zona);
  const tipo = document.querySelector('input[name="tipo-entrega"]:checked').value;
  const totalProdutos = sacola.reduce((acc, p) => acc + precoFinalVitrine(p.precoVendedor), 0);
  const taxaEntrega = tipo === "moto" ? rota.taxa : 0;
  const totalFinal = totalProdutos + taxaEntrega;
  const pin = Math.floor(1000 + Math.random() * 9000);
  const itensTexto = sacola.map(i => i.titulo).join(", ");

  const novoPedido = {
    id: Date.now(),
    vendedor: v.vendedor,
    zonaVendedor: v.zona,
    zonaComprador,
    itens: itensTexto,
    total: totalFinal,
    entrega: tipo === "moto" ? `Motoqueiro (${formatarKz(taxaEntrega)})` : "Levantar na Zona (0 Kz)",
    pin,
    concluido: false
  };

  pedidos.unshift(novoPedido);
  localStorage.setItem("ma_pedidos", JSON.stringify(pedidos));

  const msg = encodeURIComponent(
    `NOVO PEDIDO - MERCADO ABERTO\n` +
    `Itens: ${itensTexto}\n` +
    `Vendedor: ${v.vendedor} (${v.zona})\n` +
    `Entrega: ${novoPedido.entrega} para ${zonaComprador}\n` +
    `Total Pago (PayPay/KWiK): ${formatarKz(totalFinal)}\n` +
    `PIN de Entrega: ${pin}`
  );

  limparSacola();
  fecharCheckout();
  mudarTela("pedidos");

  if (canal === "whatsapp") {
    window.open(`https://wa.me{TELEFONE_ADMIN}?text=${msg}`, "_blank");
  } else {
    window.location.href = `sms:+${TELEFONE_ADMIN}?body=${msg}`;
  }
}

function confirmarPIN(id) {
  const pedido = pedidos.find(p => p.id === id);
  const digitado = prompt(`Digita o código PIN de 4 dígitos do comprador para libertar o dinheiro para ${pedido.vendedor}:`);
  if (Number(digitado) === pedido.pin) {
    pedido.concluido = true;
    localStorage.setItem("ma_pedidos", JSON.stringify(pedidos));
    alert("✔ PIN Confirmado! Já podes transferir o valor limpo ao vendedor via PayPay AO (0 Kz de taxa).");
    renderizarPedidos();
  } else if (digitado !== null) {
    alert("❌ Código PIN incorreto!");
  }
}

function renderizarProdutos() {
  const container = document.getElementById("lista-produtos");
  container.innerHTML = "";

  produtos.forEach(p => {
    const rota = obterRota(zonaComprador, p.zona);
    const final = precoFinalVitrine(p.precoVendedor);
    const mesmoBairro = zonaComprador === p.zona;

    const card = document.createElement("div");
    card.className = "bg-white rounded-2xl border border-gray-200 p-3.5 shadow-sm";

    const badges = document.createElement("div");
    badges.className = "flex flex-wrap gap-1.5 items-center mb-1.5";

    const seloZona = document.createElement("span");
    if (mesmoBairro) {
      seloZona.className = "bg-green-100 text-green-800 text-xs font-bold px-2.5 py-0.5 rounded-full";
      seloZona.innerText = `🟢 Mesmo bairro — ${p.zona} (~${rota.km} km)`;
    } else {
      seloZona.className = "bg-yellow-100 text-yellow-800 text-xs font-bold px-2.5 py-0.5 rounded-full";
      seloZona.innerText = `📍 ${p.zona} (~${rota.km} km • Moto: ${formatarKz(rota.taxa)})`;
    }

    const seloVerif = document.createElement("span");
    seloVerif.className = "bg-gray-100 text-gray-700 text-xs font-bold px-2 py-0.5 rounded-full";
    seloVerif.innerText = "✔ Verificado";

    badges.appendChild(seloZona);
    badges.appendChild(seloVerif);

    const titulo = document.createElement("h2");
    titulo.className = "font-bold text-sm text-gray-900";
    titulo.innerText = p.titulo;

    const detalhe = document.createElement("p");
    detalhe.className = "text-xs text-gray-500 mt-1";
    detalhe.innerText = p.detalhe;

    const ref = document.createElement("p");
    ref.className = "text-xs text-gray-400 mt-1";
    ref.innerHTML = `Ref: ${p.ponto} • Vendedor: <strong>${p.vendedor}</strong>`;

    const rodape = document.createElement("div");
rodape.className = "flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100";
const preco = document.createElement("span");
preco.className = "font-extrabold text-green-700 text-base";
preco.innerText = formatarKz(final);
const btn = document.createElement("button");
btn.className = "bg-green-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl";
btn.innerText = "+ Juntar na Sacola";
btn.onclick = () => adicionarSacola(p.id);
rodape.appendChild(preco);
rodape.appendChild(btn);
card.appendChild(badges);
card.appendChild(titulo);
card.appendChild(detalhe);
card.appendChild(ref);
card.appendChild(rodape);
container.appendChild(card);
});
}
function renderizarPedidos() {
const container = document.getElementById("lista-pedidos");
container.innerHTML = "";
if (pedidos.length === 0) {
const vazio = document.createElement("div");
vazio.className = "bg-white p-6 rounded-2xl text-center text-xs text-gray-500 border border-gray-200";
vazio.innerText = "Ainda não tens pedidos feitos. Escolhe uma peça na Vitrine para testar!";
container.appendChild(vazio);
return;
}
pedidos.forEach(ped => {
const card = document.createElement("div");
card.className = "bg-white rounded-2xl border border-gray-200 p-3.5 shadow-sm space-y-2";
const topo = document.createElement("div");
topo.className = "flex items-center justify-between";
const status = document.createElement("span");
status.className = text-xs font-bold ${ped.concluido ? "text-green-700" : "text-yellow-800"};
status.innerText = ped.concluido ? "✅ Entregue e Pago" : "⏳ Dinheiro Congelado";
const total = document.createElement("span");
total.className = "font-extrabold text-green-700 text-sm";
total.innerText = formatarKz(ped.total);
topo.appendChild(status);
topo.appendChild(total);
const itens = document.createElement("div");
itens.className = "font-bold text-sm text-gray-900";
itens.innerText = ped.itens;
const info = document.createElement("div");
info.className = "text-xs text-gray-500";
info.innerText = Vendedor: ${ped.vendedor} (${ped.zonaVendedor}) • ${ped.entrega};
const pinBox = document.createElement("div");
pinBox.className = "pin-destaque";
pinBox.innerHTML = <div class="text-xs text-yellow-800 font-semibold">PIN do Comprador:</div><div class="pin-codigo">${ped.pin}</div>;
card.appendChild(topo);
card.appendChild(itens);
card.appendChild(info);
card.appendChild(pinBox);
if (!ped.concluido) {
const btnPin = document.createElement("button");
btnPin.className = "w-full bg-green-600 text-white font-bold text-xs py-2.5 rounded-xl";
btnPin.innerText = "Confirmar Entrega com PIN";
btnPin.onclick = () => confirmarPIN(ped.id);
card.appendChild(btnPin);
}
container.appendChild(card);
});
}
verificarHorario();
renderizarProdutos();

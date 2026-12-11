/* Natu Diet Original — script compartilhado (todas as páginas)
   Conteúdo do admin, sacola/checkout, frete, menu e pequenos detalhes. */
var CHECKOUT_CONFIG = {
  methods: ['pix', 'card', 'boleto'],   // remova as que a gateway não oferecer
  shippingFee: null,                    // usado só se a SuperFrete estiver desligada
  maxQty: 5
};
(function(){
  'use strict';
  var DEFAULTS = {
    phone: '5511980026920',
    pricing: {
      p30: { name:'30 cápsulas', tag:'Fracionado · selo original', flag:'30 dias', price:'129,99' },
      p60: { name:'60 cápsulas', tag:'Lacrado · selo original', flag:'60 dias', price:'199,99' }
    }
  };
  var METHOD_INFO = {
    pix:    { label:'Pix',    sub:'Aprovação na hora', icon:'i-pix' },
    card:   { label:'Cartão', sub:'Crédito',           icon:'i-card' },
    boleto: { label:'Boleto', sub:'Até 3 dias úteis',  icon:'i-barcode' }
  };
  var UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
  var $ = function(id){ return document.getElementById(id); };
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var brl = function(n){ return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits:2, maximumFractionDigits:2 }); };
  var num = function(n){ return n.toLocaleString('pt-BR', { minimumFractionDigits:2, maximumFractionDigits:2 }); };
  var digits = function(v){ return String(v || '').replace(/\D/g, ''); };
  var toPrice = function(t){ return parseFloat(String(t || '').replace(/\./g,'').replace(',','.')) || 0; };
  var methods = CHECKOUT_CONFIG.methods.filter(function(m){ return METHOD_INFO[m]; });

  /* ---------- ícones e sacola (inseridos uma vez em cada página) ---------- */
  document.body.insertAdjacentHTML('afterbegin', "<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\" focusable=\"false\">\n  <defs>\n    <symbol id=\"i-wa\" viewBox=\"0 0 32 32\"><path fill=\"currentColor\" d=\"M16.04 3C9.37 3 3.96 8.4 3.96 15.06c0 2.24.61 4.34 1.67 6.15L3 29l7.98-2.58a12.9 12.9 0 0 0 5.06 1.03h.01c6.67 0 12.08-5.4 12.08-12.07C28.13 8.4 22.71 3 16.04 3zm0 21.9h-.01a10.6 10.6 0 0 1-5.46-1.5l-.39-.23-4.73 1.53 1.55-4.6-.25-.4a10.55 10.55 0 0 1-1.66-5.64C5.09 9.55 10.03 4.9 16.04 4.9c2.79 0 5.42 1.09 7.39 3.06a10.4 10.4 0 0 1 3.06 7.4c0 5.94-4.95 10.7-10.45 10.54zm5.71-7.86c-.31-.16-1.86-.92-2.15-1.02-.29-.11-.5-.16-.71.15-.21.31-.81 1.02-1 1.23-.18.21-.37.23-.68.08-.31-.16-1.32-.49-2.51-1.55-.93-.83-1.56-1.85-1.74-2.16-.18-.31-.02-.48.14-.63.14-.14.31-.37.47-.55.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.62-.52-.54-.71-.55h-.6c-.21 0-.55.08-.84.39-.29.31-1.1 1.08-1.1 2.62s1.13 3.04 1.29 3.25c.16.21 2.23 3.4 5.4 4.77.75.33 1.34.52 1.8.66.76.24 1.44.21 1.99.13.61-.09 1.86-.76 2.12-1.5.26-.74.26-1.37.18-1.5-.08-.13-.29-.21-.6-.36z\"/></symbol>\n    <symbol id=\"i-leaf\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 19c0-8 5-13 14-14-1 9-6 14-14 14z\"/><path d=\"M5 19c3-4 6-7 10-9\"/></symbol>\n    <symbol id=\"i-truck\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 6h11v10H3z\"/><path d=\"M14 9h4l3 3v4h-7\"/><circle cx=\"7\" cy=\"17.5\" r=\"1.8\"/><circle cx=\"17\" cy=\"17.5\" r=\"1.8\"/></symbol>\n    <symbol id=\"i-chat\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5h16v11H9l-5 4z\"/><path d=\"M8 9.5h8M8 12.5h5\"/></symbol>\n    <symbol id=\"i-shield\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z\"/><path d=\"M8.5 12l2.5 2.5 4.5-5\"/></symbol>\n    <symbol id=\"i-flask\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3\"/><path d=\"M7 15h10\"/></symbol>\n    <symbol id=\"i-tag\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 12V4h8l10 10-8 8z\"/><circle cx=\"7.5\" cy=\"8.5\" r=\"1.4\"/></symbol>\n    <symbol id=\"i-lock\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"10.5\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 10.5V7.8a4 4 0 0 1 8 0v2.7\"/></symbol>\n    <symbol id=\"i-check\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12.5 9.5 17 19 7\"/></symbol>\n    <symbol id=\"i-apple\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 7c-1-2-3-3-5-2.5C4 5.5 3.5 9 4.5 12.5 5.6 16.4 8 20 10 20c1 0 1.3-.5 2-.5s1 .5 2 .5c2 0 4.4-3.6 5.5-7.5C20.5 9 20 5.5 17 4.5 15 4 13 5 12 7z\"/><path d=\"M12 7c0-2 1-3.5 3-4\"/></symbol>\n    <symbol id=\"i-drop\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3c3.5 4.4 6 7.9 6 11a6 6 0 0 1-12 0c0-3.1 2.5-6.6 6-11z\"/></symbol>\n    <symbol id=\"i-pill\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"8\" width=\"18\" height=\"8\" rx=\"4\" transform=\"rotate(-35 12 12)\"/><path d=\"M9.2 7.9l5.6 8.2\"/></symbol>\n    <symbol id=\"i-bolt\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 3L5 13h6l-1 8 8-10h-6z\"/></symbol>\n    <symbol id=\"i-heart\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z\"/></symbol>\n    <symbol id=\"i-wave\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0\"/><path d=\"M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0\"/></symbol>\n    <symbol id=\"i-calendar\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"5\" width=\"16\" height=\"15\" rx=\"2\"/><path d=\"M4 10h16M9 3v4M15 3v4\"/></symbol>\n    <symbol id=\"i-alert\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 4l9 16H3z\"/><path d=\"M12 10v4M12 17v.5\"/></symbol>\n    <symbol id=\"i-camera\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 8h3l2-3h6l2 3h3v11H4z\"/><circle cx=\"12\" cy=\"13\" r=\"3.5\"/></symbol>\n    <symbol id=\"i-pix\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"><path d=\"M12 2.5l4.2 4.2-4.2 4.2-4.2-4.2z\"/><path d=\"M12 13.1l4.2 4.2-4.2 4.2-4.2-4.2z\"/><path d=\"M2.5 12l4.2-4.2 4.2 4.2-4.2 4.2z\"/><path d=\"M13.1 12l4.2-4.2 4.2 4.2-4.2 4.2z\"/></symbol>\n    <symbol id=\"i-card\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5.5\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M3 10h18M7 15h3\"/></symbol>\n    <symbol id=\"i-barcode\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><path d=\"M4 6v12M7 6v12M10 6v12M14 6v12M16.5 6v12M20 6v12\"/></symbol>\n    <symbol id=\"i-close\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M6 6l12 12M18 6L6 18\"/></symbol>\n    <symbol id=\"i-cart\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 4h2l2.2 11h11l2-8H6.2\"/><circle cx=\"9\" cy=\"19.5\" r=\"1.4\"/><circle cx=\"17\" cy=\"19.5\" r=\"1.4\"/></symbol>\n    <linearGradient id=\"capW\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\".42\" stop-color=\"#F2F5F7\"/><stop offset=\".8\" stop-color=\"#C6D0D7\"/><stop offset=\"1\" stop-color=\"#A3B0BA\"/></linearGradient>\n    <linearGradient id=\"capV\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#B9496E\"/><stop offset=\".35\" stop-color=\"#8C2448\"/><stop offset=\".8\" stop-color=\"#5C1230\"/><stop offset=\"1\" stop-color=\"#3E0920\"/></linearGradient>\n    <linearGradient id=\"capShine\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".95\"/><stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient>\n    <linearGradient id=\"capEdge\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#0A1F2C\" stop-opacity=\".22\"/><stop offset=\".14\" stop-color=\"#0A1F2C\" stop-opacity=\"0\"/><stop offset=\".86\" stop-color=\"#0A1F2C\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#0A1F2C\" stop-opacity=\".28\"/></linearGradient>\n    <symbol id=\"capsule\" viewBox=\"0 0 120 50\"><path d=\"M62 3 H25 a22 22 0 0 0 0 44 H62 Z\" fill=\"url(#capW)\"/><path d=\"M56 2 H95 a23 23 0 0 1 0 46 H56 Z\" fill=\"url(#capV)\"/><rect x=\"2\" y=\"2\" width=\"116\" height=\"46\" rx=\"23\" fill=\"url(#capEdge)\"/><path d=\"M56 3 V47\" stroke=\"rgba(20,4,10,.35)\" stroke-width=\"1.6\"/><path d=\"M57.6 4 V46\" stroke=\"rgba(255,255,255,.22)\" stroke-width=\"1\"/><rect x=\"12\" y=\"7.5\" width=\"40\" height=\"10\" rx=\"5\" fill=\"url(#capShine)\"/><rect x=\"63\" y=\"6.5\" width=\"42\" height=\"10\" rx=\"5\" fill=\"url(#capShine)\" opacity=\".5\"/><rect x=\"18\" y=\"39\" width=\"84\" height=\"3\" rx=\"1.5\" fill=\"#fff\" opacity=\".16\"/><rect x=\"2\" y=\"2\" width=\"116\" height=\"46\" rx=\"23\" fill=\"none\" stroke=\"rgba(10,31,44,.16)\" stroke-width=\"1.2\"/></symbol>\n    <symbol id=\"sprig\" viewBox=\"0 0 200 200\"><path d=\"M30 185 C 70 140 110 95 170 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\"/><g fill=\"currentColor\"><path d=\"M62 146 C 40 140 26 122 24 100 C 46 104 62 120 62 146 Z\"/><path d=\"M66 142 C 86 132 104 136 116 152 C 96 160 78 156 66 142 Z\"/><path d=\"M92 112 C 72 104 62 86 62 64 C 82 70 96 88 92 112 Z\"/><path d=\"M98 108 C 118 98 138 102 150 118 C 128 126 110 122 98 108 Z\"/><path d=\"M124 74 C 106 64 98 46 100 26 C 118 34 130 52 124 74 Z\"/><path d=\"M130 70 C 148 60 166 62 178 76 C 158 86 140 84 130 70 Z\"/></g></symbol>\n    <symbol id=\"i-menu\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\"><path d=\"M4 7h16M4 12h16M4 17h16\"/></symbol>\n    <symbol id=\"i-bag\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z\"/><path d=\"M9 10V7a3 3 0 0 1 6 0v3\"/></symbol>\n    <symbol id=\"i-return\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 0 11H11\"/></symbol>\n    <symbol id=\"i-plus\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><path d=\"M12 5v14M5 12h14\"/></symbol>\n  </defs>\n</svg>");
  document.body.insertAdjacentHTML('beforeend', "<div class=\"co\" id=\"checkout\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"coTitle\">\n  <div class=\"co-backdrop\" data-co-close></div>\n  <div class=\"co-panel\">\n    <div class=\"co-head\">\n      <div><b id=\"coTitle\">Sua sacola</b><small><svg class=\"ico\"><use href=\"#i-lock\"/></svg>Compra segura, pagamento na plataforma de pagamento</small></div>\n      <button type=\"button\" class=\"co-x\" data-co-close aria-label=\"Fechar\"><svg class=\"ico\"><use href=\"#i-close\"/></svg></button>\n    </div>\n    <form class=\"co-body\" id=\"coForm\" novalidate>\n      <div id=\"coSteps\">\n        <div class=\"co-sec\">\n          <h4><span class=\"n\">1</span>Produto</h4>\n          <div class=\"co-plans\">\n            <label class=\"co-opt\"><input type=\"radio\" name=\"plan\" value=\"p30\"><span class=\"box\"><span class=\"t js-co-name\" data-p=\"p30\">30 cápsulas</span><span class=\"s js-co-tag\" data-p=\"p30\">Fracionado · selo original</span><span class=\"p\">R$ <span class=\"js-co-price\" data-p=\"p30\">129,99</span></span></span></label>\n            <label class=\"co-opt\"><input type=\"radio\" name=\"plan\" value=\"p60\" checked><span class=\"box\"><span class=\"t js-co-name\" data-p=\"p60\">60 cápsulas</span><span class=\"s js-co-tag\" data-p=\"p60\">Lacrado · selo original</span><span class=\"p\">R$ <span class=\"js-co-price\" data-p=\"p60\">199,99</span></span></span></label>\n          </div>\n          <div class=\"co-qty\"><span>Quantidade de frascos</span>\n            <div class=\"stepper\"><button type=\"button\" data-qty=\"-1\" aria-label=\"Diminuir\">−</button><output id=\"coQty\">1</output><button type=\"button\" data-qty=\"1\" aria-label=\"Aumentar\">+</button></div>\n          </div>\n        </div>\n\n        <div class=\"co-sec\">\n          <h4><span class=\"n\">2</span>Seus dados</h4>\n          <div class=\"co-grid\">\n            <div class=\"co-f\"><label for=\"coName\">Nome completo</label><input id=\"coName\" name=\"name\" autocomplete=\"name\" maxlength=\"80\"><span class=\"em\">Informe seu nome completo.</span></div>\n            <div class=\"co-f\"><label for=\"coEmail\">E-mail</label><input id=\"coEmail\" name=\"email\" type=\"email\" autocomplete=\"email\" maxlength=\"120\" inputmode=\"email\"><span class=\"em\">Informe um e-mail válido.</span></div>\n            <div class=\"co-f h\"><label for=\"coPhone\">WhatsApp</label><input id=\"coPhone\" name=\"phone\" autocomplete=\"tel\" inputmode=\"numeric\" placeholder=\"(11) 90000-0000\" data-mask=\"phone\"><span class=\"em\">Telefone inválido.</span></div>\n            <div class=\"co-f h\"><label for=\"coCpf\">CPF</label><input id=\"coCpf\" name=\"cpf\" inputmode=\"numeric\" placeholder=\"000.000.000-00\" data-mask=\"cpf\"><span class=\"em\">CPF inválido.</span></div>\n          </div>\n        </div>\n\n        <div class=\"co-sec\">\n          <h4><span class=\"n\">3</span>Endereço de entrega</h4>\n          <div class=\"co-grid\">\n            <div class=\"co-f h keep\"><label for=\"coCep\">CEP</label><input id=\"coCep\" name=\"cep\" autocomplete=\"postal-code\" inputmode=\"numeric\" placeholder=\"00000-000\" data-mask=\"cep\"><span class=\"em\">CEP inválido.</span><span class=\"hint\" id=\"coCepHint\"></span></div>\n            <div class=\"co-f h keep\" style=\"justify-content:flex-end\"><a href=\"https://buscacepinter.correios.com.br/app/endereco/index.php\" target=\"_blank\" rel=\"noopener\" style=\"font-size:13px;color:var(--brand-blue);font-weight:600;padding-bottom:13px\">Não sei meu CEP</a></div>\n            <div class=\"co-f q keep\"><label for=\"coStreet\">Rua</label><input id=\"coStreet\" name=\"street\" autocomplete=\"address-line1\" maxlength=\"120\"><span class=\"em\">Informe a rua.</span></div>\n            <div class=\"co-f t keep\"><label for=\"coNumber\">Número</label><input id=\"coNumber\" name=\"number\" maxlength=\"12\"><span class=\"em\">Obrigatório.</span></div>\n            <div class=\"co-f\"><label for=\"coComp\">Complemento <span style=\"font-weight:500;color:var(--ink-faint)\">(opcional)</span></label><input id=\"coComp\" name=\"complement\" autocomplete=\"address-line2\" maxlength=\"60\"></div>\n            <div class=\"co-f\"><label for=\"coDistrict\">Bairro</label><input id=\"coDistrict\" name=\"district\" maxlength=\"60\"><span class=\"em\">Informe o bairro.</span></div>\n            <div class=\"co-f q keep\"><label for=\"coCity\">Cidade</label><input id=\"coCity\" name=\"city\" autocomplete=\"address-level2\" maxlength=\"60\"><span class=\"em\">Informe a cidade.</span></div>\n            <div class=\"co-f t keep\"><label for=\"coUf\">UF</label><select id=\"coUf\" name=\"uf\" autocomplete=\"address-level1\"><option value=\"\"></option></select><span class=\"em\">UF</span></div>\n          </div>\n        </div>\n\n        <div class=\"co-sec\" id=\"coShipSec\">\n          <h4><span class=\"n\">4</span>Entrega</h4>\n          <div id=\"coShip\" class=\"co-ship\"><p class=\"co-ship-msg\">Informe o CEP acima para ver as opções de entrega.</p></div>\n        </div>\n\n        <div class=\"co-sec\">\n          <h4><span class=\"n js-pay-n\">5</span>Forma de pagamento</h4>\n          <div class=\"co-methods\" id=\"coMethods\"></div>\n        </div>\n\n        <div class=\"co-sum\" id=\"coSum\"></div>\n      </div>\n\n      <div class=\"co-done\" id=\"coDone\"></div>\n      <div class=\"co-alert\" id=\"coAlert\" role=\"alert\"></div>\n    </form>\n    <div class=\"co-foot\" id=\"coFoot\">\n      <button type=\"submit\" form=\"coForm\" class=\"btn btn-primary\" id=\"coSubmit\"><svg class=\"ico\"><use href=\"#i-lock\"/></svg><span>Ir para o pagamento</span></button>\n      <div class=\"fine-print\"><svg class=\"ico\"><use href=\"#i-shield\"/></svg><span>Você conclui o pagamento no ambiente seguro da plataforma de pagamento. Não pedimos dados do cartão aqui.</span></div>\n    </div>\n  </div>\n</div>");

  var DATA = DEFAULTS;
  function plan(p){
    var src = (DATA.pricing && DATA.pricing[p]) || DEFAULTS.pricing[p] || {};
    var price = toPrice(src.price), days = parseInt(src.flag, 10) || 0;
    return { id:p, name:src.name || '', tag:src.tag || '', priceTxt:src.price || '', price:price, perDay: (price && days) ? price / days : 0, raw:src };
  }
  function get(obj, path){ return path.split('.').reduce(function(o,k){ return (o && o[k] !== undefined) ? o[k] : undefined; }, obj); }

  /* ---------- preenche a página com o conteúdo do admin ---------- */
  function render(){
    document.querySelectorAll('[data-ck]').forEach(function(el){
      var val = get(DATA, el.getAttribute('data-ck'));
      if(val !== undefined && val !== null && typeof val !== 'object' && String(val).trim() !== '') el.textContent = val;
    });
    var phone = DATA.phone || DEFAULTS.phone, msgs = DATA.waMessages || {};
    document.querySelectorAll('[data-wa]').forEach(function(el){
      var msg = msgs[el.getAttribute('data-wa')] || msgs.hero || '';
      el.setAttribute('href', 'https://wa.me/' + phone + (msg ? '?text=' + encodeURIComponent(msg) : ''));
    });
    ['p30','p60'].forEach(function(p){
      var d = plan(p);
      document.querySelectorAll('[data-price="' + p + '"]').forEach(function(el){ el.textContent = 'R$ ' + d.priceTxt; });
      document.querySelectorAll('[data-perday="' + p + '"]').forEach(function(el){ el.textContent = d.perDay ? 'R$ ' + num(d.perDay) + ' por dia' : ''; });
    });
    // preço nos dados que o Google lê (segue o painel)
    document.querySelectorAll('script[data-ld]').forEach(function(sc){
      try { var j = JSON.parse(sc.textContent), d = plan(sc.getAttribute('data-ld')); if(d.price){ j.offers.price = d.price.toFixed(2); sc.textContent = JSON.stringify(j); } } catch(e){}
    });
    var a = plan('p30'), b = plan('p60');
    document.querySelectorAll('[data-save]').forEach(function(el){
      if(a.perDay && b.perDay && b.perDay < a.perDay){
        var pct = Math.round((1 - b.perDay / a.perDay) * 100);
        if(pct >= 3){ el.textContent = pct + '% mais em conta por dia que o frasco de 30'; el.classList.add('show'); }
      }
    });
    // Dados da empresa: só aparecem quando preenchidos no admin
    var emp = DATA.empresa || {}, any = false;
    document.querySelectorAll('[data-company]').forEach(function(el){
      var k = el.getAttribute('data-company'), v = String(emp[k] || '').trim();
      var out = el.querySelector('[data-v]') || el;
      if(v){ out.textContent = v; el.hidden = false; any = true;
        if(k === 'email' && el.tagName === 'A') el.href = 'mailto:' + v;
      } else el.hidden = true;
    });
    document.querySelectorAll('[data-company-any]').forEach(function(el){ el.hidden = !any; });
    // Formas de pagamento
    var labels = methods.map(function(m){ return METHOD_INFO[m].label; });
    document.querySelectorAll('.js-pay-list').forEach(function(el){ el.innerHTML = labels.map(function(l){ return '<span>' + esc(l) + '</span>'; }).join(''); });
    document.querySelectorAll('.js-pay-text').forEach(function(el){
      var low = labels.map(function(l){ return l === 'Pix' ? l : l.toLowerCase(); });
      el.textContent = low.length > 1 ? low.slice(0,-1).join(', ') + ' ou ' + low[low.length-1] : (low[0] || '');
    });
    var list = DATA.contraindicacoes;
    document.querySelectorAll('[data-list="contraindicacoes"]').forEach(function(ul){
      if(Array.isArray(list) && list.length) ul.innerHTML = list.map(function(i){ return '<li>' + esc(i) + '</li>'; }).join('');
    });
    var ben = DATA.benefits && DATA.benefits.items;
    document.querySelectorAll('[data-list="benefits"]').forEach(function(ul){
      if(Array.isArray(ben) && ben.length) ul.innerHTML = ben.map(function(i){ return '<li><b>' + esc(i.title) + '</b> ' + esc(i.desc) + '</li>'; }).join('');
    });
    syncPlans();
  }
  render();
  fetch('/api/content', { cache:'no-store' }).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
    if(d){ DATA = d; window.NATU_CONTENT = d; render(); if(co.classList.contains('show')) renderSum(); }
  }).catch(function(){});

  /* ---------- menu do celular ---------- */
  var mb = document.querySelector('.menu-btn'), mm = $('mobileMenu');
  if(mb && mm){
    mb.addEventListener('click', function(){
      var open = !mm.classList.contains('open');
      mm.classList.toggle('open', open); mb.setAttribute('aria-expanded', open ? 'true' : 'false');
      mb.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
    });
    mm.addEventListener('click', function(e){ if(e.target.closest('a')){ mm.classList.remove('open'); mb.setAttribute('aria-expanded','false'); mb.querySelector('use').setAttribute('href','#i-menu'); } });
  }

  /* ---------- rolagem suave sem "#secao" no endereço ---------- */
  var ALIAS = { precos:'produtos', topo:'conteudo', contraindicacoes:'duvidas' };
  document.addEventListener('click', function(e){
    if(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if(!a) return;
    var id = ALIAS[a.getAttribute('href').slice(1)] || a.getAttribute('href').slice(1), t = id ? $(id) : null;
    if(!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior:'smooth', block:'start' });
    if(location.hash) history.replaceState(null, '', location.pathname + location.search);
  });
  if(location.hash){
    var hid = location.hash.slice(1), ht = $(ALIAS[hid] || hid);
    window.addEventListener('load', function(){ if(ht) ht.scrollIntoView({ block:'start' }); history.replaceState(null, '', location.pathname + location.search); });
  }

  /* ---------- quantidade na página de produto ---------- */
  var pq = 1, pqOut = $('pdpQty');
  document.querySelectorAll('[data-pdp-qty]').forEach(function(b){
    b.addEventListener('click', function(){ pq = Math.max(1, Math.min(CHECKOUT_CONFIG.maxQty, pq + parseInt(b.getAttribute('data-pdp-qty'),10))); if(pqOut) pqOut.textContent = pq; });
  });

  /* ================= Sacola / checkout ================= */
  var co = $('checkout'), form = $('coForm');
  $('coUf').insertAdjacentHTML('beforeend', UFS.map(function(u){ return '<option>' + u + '</option>'; }).join(''));
  $('coMethods').innerHTML = methods.map(function(m, i){
    var mi = METHOD_INFO[m];
    return '<label class="co-opt"><input type="radio" name="method" value="' + m + '"' + (i === 0 ? ' checked' : '') + '><span class="box"><svg class="ico"><use href="#' + mi.icon + '"/></svg>' + mi.label + '<small>' + mi.sub + '</small></span></label>';
  }).join('');
  if(methods.length < 3) $('coMethods').style.gridTemplateColumns = 'repeat(' + Math.max(methods.length,1) + ',1fr)';

  function syncPlans(){
    ['p30','p60'].forEach(function(p){
      var d = plan(p);
      document.querySelectorAll('.js-co-name[data-p="'+p+'"]').forEach(function(el){ el.textContent = d.name; });
      document.querySelectorAll('.js-co-tag[data-p="'+p+'"]').forEach(function(el){ el.textContent = d.tag; });
      document.querySelectorAll('.js-co-price[data-p="'+p+'"]').forEach(function(el){ el.textContent = d.priceTxt; });
    });
  }

  var qty = 1;
  var ship = { enabled:null, key:'', options:[], selected:null, loading:false, error:'' };
  function shipDays(o){ return o.days ? (o.days === 1 ? '1 dia útil' : 'até ' + o.days + ' dias úteis') : ''; }
  function fetchQuotes(cep, p, q){
    return fetch('/api/shipping-quote', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ cep:cep, plan:p, qty:q }) })
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(b){ return { status:r.status, ok:r.ok, body:b }; }); });
  }
  function renderShip(){
    var box = $('coShip');
    if(ship.enabled === false){ $('coShipSec').style.display = 'none'; document.querySelectorAll('.js-pay-n').forEach(function(n){ n.textContent = '4'; }); return; }
    if(ship.loading){ box.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>'; return; }
    if(ship.error){ box.innerHTML = '<p class="co-ship-msg err">' + esc(ship.error) + '</p>'; return; }
    if(!ship.options.length){ box.innerHTML = '<p class="co-ship-msg">Informe o CEP acima para ver as opções de entrega.</p>'; return; }
    box.innerHTML = ship.options.map(function(o, i){
      var label = (o.company && o.name.toLowerCase().indexOf(o.company.toLowerCase()) === -1) ? o.company + ' ' + o.name : o.name;
      return '<label class="co-opt"><input type="radio" name="shipping" value="' + esc(o.id) + '"' + (ship.selected === o.id ? ' checked' : '') + '><span class="box"><span class="l"><b>' + esc(label) + '</b><span>' + esc(shipDays(o)) + (i === 0 && ship.options.length > 1 ? '<span class="tag-cheap">mais barato</span>' : '') + '</span></span><span class="r">' + brl(o.price/100) + '</span></span></label>';
    }).join('');
  }
  function refreshShipping(force){
    if(ship.enabled === false) return;
    var cep = digits(form.elements.cep.value);
    var p = (form.querySelector('input[name=plan]:checked') || {}).value || 'p60';
    if(cep.length !== 8){ ship.options = []; ship.selected = null; ship.error = ''; renderShip(); renderSum(); return; }
    var key = cep + '|' + p + '|' + qty;
    if(!force && key === ship.key) return;
    ship.key = key; ship.loading = true; ship.error = ''; renderShip();
    fetchQuotes(cep, p, qty).then(function(res){
      if(key !== ship.key) return;
      ship.loading = false;
      if(res.status === 501){ ship.enabled = false; renderShip(); renderSum(); return; }
      ship.enabled = true;
      if(!res.ok){ ship.options = []; ship.selected = null; ship.error = (res.body && res.body.error) || 'Não foi possível calcular o frete. Tente de novo.'; }
      else {
        ship.options = res.body.options || [];
        if(!ship.options.some(function(o){ return o.id === ship.selected; })) ship.selected = ship.options.length ? ship.options[0].id : null;
      }
      renderShip(); renderSum();
    }).catch(function(){ if(key !== ship.key) return; ship.loading = false; ship.error = 'Sem conexão para calcular o frete. Tente de novo.'; renderShip(); });
  }
  function selectedShip(){ var id = ship.selected; return ship.options.filter(function(o){ return o.id === id; })[0] || null; }
  function current(){
    var p = (form.querySelector('input[name=plan]:checked') || {}).value || 'p60';
    var method = (form.querySelector('input[name=method]:checked') || {}).value || methods[0];
    var d = plan(p);
    var fee = CHECKOUT_CONFIG.shippingFee, so = null;
    if(ship.enabled !== false){ so = selectedShip(); fee = so ? so.price / 100 : null; }
    var subtotal = d.price * qty;
    return { plan:p, method:method, d:d, subtotal:subtotal, ship:fee, shipOpt:so, total: subtotal + (typeof fee === 'number' ? fee : 0) };
  }
  function renderSum(){
    var c = current();
    var shipTxt = typeof c.ship === 'number' ? (c.ship === 0 ? 'Grátis' : brl(c.ship)) : (ship.enabled !== false ? 'Informe o CEP' : 'A confirmar');
    $('coSum').innerHTML =
      '<div class="row"><span>' + qty + '× Natu Diet ' + esc(c.d.name) + '</span><b>' + brl(c.subtotal) + '</b></div>' +
      '<div class="row"><span>Frete' + (c.shipOpt ? ' · ' + esc(c.shipOpt.name) : '') + '</span><b>' + shipTxt + '</b></div>' +
      '<div class="row total"><span>Total</span><b>' + brl(c.total) + '</b></div>';
    $('coQty').textContent = qty;
    $('coSubmit').querySelector('span').textContent = 'Ir para o pagamento · ' + brl(c.total);
  }

  var lastFocus = null, lastPlan = document.body.getAttribute('data-plan') || 'p60';
  function open(p, q){
    p = p || lastPlan; lastPlan = p;
    if(q) qty = q;
    syncPlans();
    var r = form.querySelector('input[name=plan][value="' + p + '"]'); if(r) r.checked = true;
    resetDone(); renderSum(); refreshShipping();
    if(digits(form.elements.cep.value).length === 8 && !form.elements.street.value) $('coCep').dispatchEvent(new Event('input'));
    lastFocus = document.activeElement;
    co.classList.add('show'); document.body.classList.add('co-open');
    setTimeout(function(){ var f = $('coName'); if(f && !f.value) f.focus(); }, 60);
  }
  function close(){ co.classList.remove('show'); document.body.classList.remove('co-open'); if(lastFocus && lastFocus.focus) lastFocus.focus(); }
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-buy]');
    if(b){ e.preventDefault(); open(b.getAttribute('data-buy'), b.hasAttribute('data-with-qty') ? pq : 0); return; }
    if(e.target.closest && e.target.closest('[data-co-close]')) close();
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && co.classList.contains('show')) close(); });
  form.addEventListener('change', function(e){
    if(e.target.name === 'shipping'){ ship.selected = e.target.value; renderSum(); return; }
    if(e.target.name === 'plan'){ lastPlan = e.target.value; renderSum(); refreshShipping(); return; }
    if(e.target.name === 'method') renderSum();
  });
  co.querySelectorAll('[data-qty]').forEach(function(b){
    b.addEventListener('click', function(){ qty = Math.max(1, Math.min(CHECKOUT_CONFIG.maxQty, qty + parseInt(b.getAttribute('data-qty'),10))); renderSum(); refreshShipping(); });
  });

  var masks = {
    phone: function(v){ v = digits(v).slice(0,11); if(v.length <= 2) return v.length ? '(' + v : ''; if(v.length <= 6) return '(' + v.slice(0,2) + ') ' + v.slice(2); if(v.length <= 10) return '(' + v.slice(0,2) + ') ' + v.slice(2,6) + '-' + v.slice(6); return '(' + v.slice(0,2) + ') ' + v.slice(2,7) + '-' + v.slice(7); },
    cpf: function(v){ v = digits(v).slice(0,11); return v.replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d{1,2})$/,'$1-$2'); },
    cep: function(v){ v = digits(v).slice(0,8); return v.length > 5 ? v.slice(0,5) + '-' + v.slice(5) : v; }
  };
  form.querySelectorAll('[data-mask]').forEach(function(inp){ inp.addEventListener('input', function(){ inp.value = masks[inp.getAttribute('data-mask')](inp.value); }); });

  var lastCep = '';
  $('coCep').addEventListener('input', function(){
    refreshShipping();
    var cep = digits(this.value), hint = $('coCepHint');
    if(cep.length !== 8 || cep === lastCep) return;
    lastCep = cep; hint.textContent = 'Buscando endereço…';
    fetch('https://viacep.com.br/ws/' + cep + '/json/').then(function(r){ return r.json(); }).then(function(a){
      if(a.erro){ hint.textContent = 'CEP não encontrado. Preencha o endereço abaixo.'; return; }
      if(a.logradouro) $('coStreet').value = a.logradouro;
      if(a.bairro) $('coDistrict').value = a.bairro;
      if(a.localidade) $('coCity').value = a.localidade;
      if(a.uf) $('coUf').value = a.uf;
      hint.textContent = '';
      ($('coStreet').value ? $('coNumber') : $('coStreet')).focus();
    }).catch(function(){ hint.textContent = 'Não foi possível buscar o CEP. Preencha o endereço abaixo.'; });
  });

  var KEY = 'natu_checkout_v1';
  var FIELDS = ['name','email','phone','cpf','cep','street','number','complement','district','city','uf'];
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if(saved) FIELDS.forEach(function(f){ if(saved[f] && form.elements[f]) form.elements[f].value = saved[f]; }); } catch(e){}

  function validCpf(c){
    c = digits(c); if(c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
    for(var t = 9; t < 11; t++){ var sum = 0; for(var i = 0; i < t; i++) sum += parseInt(c[i],10) * (t + 1 - i); if(((10 * sum) % 11) % 10 !== parseInt(c[t],10)) return false; }
    return true;
  }
  var RULES = {
    name: function(v){ return v.trim().split(/\s+/).length >= 2; },
    email: function(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); },
    phone: function(v){ var d = digits(v); return d.length === 10 || d.length === 11; },
    cpf: validCpf,
    cep: function(v){ return digits(v).length === 8; },
    street: function(v){ return v.trim().length > 1; },
    number: function(v){ return v.trim().length > 0; },
    district: function(v){ return v.trim().length > 1; },
    city: function(v){ return v.trim().length > 1; },
    uf: function(v){ return UFS.indexOf(v) > -1; }
  };
  function markField(el, ok){ var f = el.closest('.co-f'); if(!f) return; f.classList.toggle('err', !ok); el.setAttribute('aria-invalid', ok ? 'false' : 'true'); }
  function validate(){
    var first = null;
    Object.keys(RULES).forEach(function(k){ var el = form.elements[k], ok = RULES[k](el.value || ''); markField(el, ok); if(!ok && !first) first = el; });
    if(first){ first.focus(); first.scrollIntoView({ block:'center', behavior:'smooth' }); }
    return !first;
  }
  form.addEventListener('input', function(e){ var k = e.target.name; if(RULES[k] && e.target.closest('.co-f').classList.contains('err') && RULES[k](e.target.value)) markField(e.target, true); });
  form.addEventListener('focusout', function(e){ var k = e.target.name; if(RULES[k] && String(e.target.value || '').trim()) markField(e.target, RULES[k](e.target.value)); });

  function alertMsg(t){ var a = $('coAlert'); a.textContent = t || ''; a.classList.toggle('show', !!t); }
  function resetDone(){ $('coDone').classList.remove('show'); $('coDone').innerHTML = ''; $('coSteps').style.display = ''; $('coFoot').style.display = ''; alertMsg(''); }
  function showDone(html){ $('coSteps').style.display = 'none'; $('coFoot').style.display = 'none'; var d = $('coDone'); d.innerHTML = html; d.classList.add('show'); form.scrollTop = 0; }
  function waLink(order, c){
    var phone = DATA.phone || DEFAULTS.phone, a = order.address;
    var msg = 'Olá! Quero finalizar meu pedido pelo site' + (order.orderId ? ' (pedido ' + order.orderId + ')' : '') + ':\n' +
      '• ' + order.qty + 'x Natu Diet ' + c.d.name + ' — ' + brl(c.subtotal) + '\n' +
      (c.shipOpt ? '• Frete: ' + c.shipOpt.name + ' — ' + brl(c.shipOpt.price/100) + '\n• Total: ' + brl(c.total) + '\n' : '') +
      '• Pagamento: ' + METHOD_INFO[order.method].label + '\n' +
      '• Nome: ' + order.customer.name + '\n' +
      '• Entrega: ' + a.street + ', ' + a.number + (a.complement ? ' — ' + a.complement : '') + ', ' + a.district + ', ' + a.city + '/' + a.uf + ', CEP ' + a.cep.replace(/^(\d{5})(\d{3})$/, '$1-$2');
    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(msg);
  }
  form.addEventListener('submit', function(e){
    e.preventDefault(); alertMsg('');
    if(!validate()) return;
    var c = current(), fd = form.elements;
    if(ship.enabled !== false && !c.shipOpt){ alertMsg(ship.loading ? 'Aguarde o cálculo do frete.' : 'Escolha uma forma de entrega.'); $('coShipSec').scrollIntoView({ block:'center', behavior:'smooth' }); return; }
    var order = {
      plan:c.plan, qty:qty, method:c.method, shippingServiceId: c.shipOpt ? c.shipOpt.id : '',
      customer:{ name:fd.name.value.trim(), email:fd.email.value.trim(), phone:digits(fd.phone.value), cpf:digits(fd.cpf.value) },
      address:{ cep:digits(fd.cep.value), street:fd.street.value.trim(), number:fd.number.value.trim(), complement:fd.complement.value.trim(), district:fd.district.value.trim(), city:fd.city.value.trim(), uf:fd.uf.value }
    };
    try { var keep = {}; FIELDS.forEach(function(f){ keep[f] = fd[f].value; }); localStorage.setItem(KEY, JSON.stringify(keep)); } catch(err){}
    var btn = $('coSubmit'); btn.disabled = true; btn.querySelector('span').textContent = 'Gerando pagamento…';
    fetch('/api/checkout', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(order) })
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(b){ return { status:r.status, ok:r.ok, body:b }; }); })
      .then(function(res){
        btn.disabled = false; renderSum();
        var b = res.body || {};
        if(res.ok && b.redirectUrl){ window.location.href = b.redirectUrl; return; }
        if(res.ok && b.pix){
          showDone('<div class="big-ico"><svg class="ico"><use href="#i-pix"/></svg></div><h3>Pague com Pix para concluir</h3>' +
            '<p>Pedido <b>' + esc(b.orderId || '') + '</b> · ' + brl((b.amount || c.total*100)/100) + '</p>' +
            (b.pix.qrCodeImage ? '<img class="pix-img" alt="QR Code Pix" src="' + esc(b.pix.qrCodeImage) + '">' : '') +
            (b.pix.copyPaste ? '<textarea readonly id="pixCode">' + esc(b.pix.copyPaste) + '</textarea><button type="button" class="btn btn-primary" id="pixCopy">Copiar código Pix</button>' : '') +
            '<p style="font-size:13px">Assim que o pagamento for aprovado, você recebe a confirmação no e-mail e no WhatsApp.</p>');
          var cp = $('pixCopy'); if(cp) cp.addEventListener('click', function(){ var t = $('pixCode'); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(function(){ cp.textContent = 'Código copiado'; }).catch(function(){ document.execCommand('copy'); cp.textContent = 'Código copiado'; }); });
          return;
        }
        if(res.status === 409){ alertMsg(b.error || 'O frete mudou. Confira a entrega e tente de novo.'); refreshShipping(true); return; }
        if(res.status === 501 || b.error === 'payment_not_configured'){
          order.orderId = b.orderId;
          showDone('<div class="big-ico"><svg class="ico"><use href="#i-wa"/></svg></div><h3>Falta só confirmar pelo WhatsApp</h3>' +
            '<p>O pagamento online está sendo ativado. Seu pedido já está montado: é só enviar pelo WhatsApp que a gente finaliza com você.</p>' +
            '<div class="order-box"><b style="color:var(--green);font-weight:500">' + qty + '× Natu Diet ' + esc(c.d.name) + '</b> · ' + brl(c.subtotal) + (c.shipOpt ? '<br>Frete ' + esc(c.shipOpt.name) + ' · ' + brl(c.shipOpt.price/100) + '<br><b style="color:var(--green);font-weight:500">Total ' + brl(c.total) + '</b>' : '') + '<br>' + esc(order.address.city) + '/' + esc(order.address.uf) + ' · ' + METHOD_INFO[order.method].label + '</div>' +
            '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + esc(waLink(order, c)) + '"><svg class="ico"><use href="#i-wa"/></svg>Enviar pedido no WhatsApp</a>');
          return;
        }
        alertMsg((b && b.error && b.error !== 'payment_error' ? b.error + '. ' : '') + 'Não foi possível gerar o pagamento agora. Tente de novo ou finalize pelo WhatsApp.');
      })
      .catch(function(){ btn.disabled = false; renderSum(); alertMsg('Sem conexão com o servidor. Verifique sua internet e tente de novo, ou finalize pelo WhatsApp.'); });
  });

  /* ---------- calculadora de frete (página de produto) ---------- */
  (function(){
    var wrap = $('freight'), f = $('freightForm'), inp = $('freightCep'), out = $('freightOut');
    if(!wrap || !f) return;
    var p = wrap.getAttribute('data-plan') || 'p60';
    inp.addEventListener('input', function(){ inp.value = masks.cep(inp.value); });
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var cep = digits(inp.value);
      if(cep.length !== 8){ out.innerHTML = '<div class="opt">Digite um CEP com 8 números.</div>'; return; }
      out.innerHTML = '<div class="opt">Calculando…</div>';
      fetchQuotes(cep, p, pq).then(function(res){
        if(res.status === 501){ out.innerHTML = '<div class="opt">Enviamos para todo o Brasil. O frete aparece no fechamento do pedido.</div>'; return; }
        if(!res.ok){ out.innerHTML = '<div class="opt">' + esc((res.body && res.body.error) || 'Não foi possível calcular agora.') + '</div>'; return; }
        out.innerHTML = (res.body.options || []).map(function(o){ return '<div class="opt"><span>' + esc(o.name) + (o.days ? ' · ' + esc(shipDays(o)) : '') + '</span><b>' + brl(o.price/100) + '</b></div>'; }).join('');
        if(!form.elements.cep.value) form.elements.cep.value = masks.cep(cep);
      }).catch(function(){ out.innerHTML = '<div class="opt">Sem conexão. Tente de novo.</div>'; });
    });
  })();

  /* ---------- barra de compra no celular (página de produto) ---------- */
  (function(){
    var bar = $('buybar'), anchor = document.querySelector('.buy-row');
    if(!bar || !anchor || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function(e){
      var on = !e[0].isIntersecting && e[0].boundingClientRect.top < 0;
      bar.classList.toggle('show', on); bar.setAttribute('aria-hidden', on ? 'false' : 'true');
      bar.querySelectorAll('a,button').forEach(function(x){ x.tabIndex = on ? 0 : -1; });
    }).observe(anchor);
  })();

  /* ---------- detalhes de movimento (respeitam quem prefere menos movimento) ---------- */
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Cabeçalho ganha sombra ao rolar
  var hdr = document.querySelector('.site-header');
  if(hdr){
    var onScroll = function(){ hdr.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive:true }); onScroll();
  }

  // Blocos aparecem suavemente quando entram na tela
  if(!calm && 'IntersectionObserver' in window){
    var groups = ['.benefits', '.products', '.trust-grid', '.usage-grid', '.faq-list', '.foot-grid'];
    var singles = document.querySelectorAll('.sec-head, #original .wrap > *, .pdp-more h2, .other-size, .doc > *');
    var items = [];
    groups.forEach(function(g){
      document.querySelectorAll(g).forEach(function(box){
        Array.prototype.forEach.call(box.children, function(ch, i){ ch.style.setProperty('--d', (i * 70) + 'ms'); items.push(ch); });
      });
    });
    Array.prototype.forEach.call(singles, function(el){ items.push(el); });
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ var t = en.target; t.classList.add('in'); io.unobserve(t); setTimeout(function(){ t.classList.remove('rv','in'); }, 900 + (parseInt(t.style.getPropertyValue('--d'),10) || 0)); } });
    }, { rootMargin:'0px 0px -8% 0px', threshold:0.08 });
    // se a página pular direto (link ou rolagem rápida), nada fica escondido acima da tela
    var sweep = function(){ document.querySelectorAll('.rv:not(.in)').forEach(function(el){ if(el.getBoundingClientRect().top < window.innerHeight){ el.classList.add('in'); io.unobserve(el); setTimeout(function(){ el.classList.remove('rv','in'); }, 900); } }); };
    var sweepT = 0; window.addEventListener('scroll', function(){ clearTimeout(sweepT); sweepT = setTimeout(sweep, 120); }, { passive:true });
    items.forEach(function(el){
      var r = el.getBoundingClientRect();
      if(r.top < window.innerHeight * 0.92) return;      // o que já está na tela não pisca
      el.classList.add('rv'); io.observe(el);
    });
  }

  // Topo: frasco e cápsulas acompanham o mouse de leve
  var hero = document.querySelector('.hero'), art = hero && hero.querySelector('.art');
  if(art && finePointer && !calm){
    var layers = [[art.querySelector('.halo'), 8], [art.querySelector('.bottle'), 16], [art.querySelector('.cap-1'), 34], [art.querySelector('.cap-2'), 26]];
    var raf = 0, tx = 0, ty = 0;
    hero.addEventListener('mousemove', function(e){
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5;
      if(!raf) raf = requestAnimationFrame(function(){ raf = 0; layers.forEach(function(l){ if(l[0]) l[0].style.translate = (tx * l[1]).toFixed(1) + 'px ' + (ty * l[1]).toFixed(1) + 'px'; }); });
    });
    hero.addEventListener('mouseleave', function(){ layers.forEach(function(l){ if(l[0]) l[0].style.translate = '0 0'; }); });
  }

  // Página do produto: lupa na foto
  var ph = document.querySelector('.pdp-photo');
  if(ph && finePointer){
    var img = ph.querySelector('img');
    ph.addEventListener('mousemove', function(e){
      var r = ph.getBoundingClientRect();
      img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100).toFixed(1) + '% ' + ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%';
      ph.classList.add('zoom');
    });
    ph.addEventListener('mouseleave', function(){ ph.classList.remove('zoom'); });
  }

  // Página do produto: o botão mostra o total conforme a quantidade
  (function(){
    var p = document.body.getAttribute('data-plan');
    if(!p || !pqOut) return;
    var btns = document.querySelectorAll('[data-buy="' + p + '"][data-with-qty]');
    var paint = function(){
      var d = plan(p);
      btns.forEach(function(b){ b.textContent = (pq > 1 && d.price) ? 'Comprar ' + pq + ' · ' + brl(d.price * pq) : 'Comprar'; });
      pqOut.classList.remove('bump'); void pqOut.offsetWidth; pqOut.classList.add('bump');
    };
    document.querySelectorAll('[data-pdp-qty]').forEach(function(b){ b.addEventListener('click', paint); });
  })();

  /* ---------- contagem de visitas ---------- */
  try { fetch('/api/track', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ path: location.pathname }) }).catch(function(){}); } catch(e){}
})();

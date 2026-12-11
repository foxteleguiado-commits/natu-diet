/* Painel Natu Diet */
  var ADMIN_TOKEN = '';
  var CATEGORIES = [
    { id: 'visitas', label: 'Visitas' },
    { id: 'marca', label: 'Marca e contato' },
    { id: 'hero', label: 'Topo do site' },
    { id: 'uso', label: 'Sugestão de uso' },
    { id: 'beneficios', label: 'Benefícios' },
    { id: 'precos', label: 'Preços' },
    { id: 'contra', label: 'Contraindicações' },
    { id: 'rodape', label: 'Autenticidade e rodapé' }
  ];
  var COLOR_LABELS = {
    brandBlue: ['Azul principal', 'Títulos de preço, links e detalhes'],
    brandBlueSoft: ['Azul claro', 'Faixa da fórmula e acentos suaves'],
    brandRed: ['Vermelho', '"Mais pedido" e destaques'],
    brandGreen: ['Verde', 'Ícones de check dos benefícios'],
    heroEmColor: ['Destaque do título', 'Palavra "1 cápsula" no topo']
  };

  function el(html){ var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }

  function benefitBlock(i){
    return '<div class="row"><div style="flex:2 1 260px;">' +
      '<label>Item ' + (i+1) + ' — título</label><input type="text" data-path="benefits.items.' + i + '.title">' +
      '<label>Item ' + (i+1) + ' — descrição</label><textarea data-path="benefits.items.' + i + '.desc"></textarea>' +
      '</div></div>';
  }

  var CAT_HTML = {
    visitas:
      '<h2>Visitas</h2><p class="desc">Quem acessou o site: total, IPs únicos, navegador e dispositivo.</p>' +
      '<button class="refresh" id="refreshLogs">Atualizar</button>' +
      '<div class="stats-row">' +
        '<div class="stat-card"><div class="num" id="statTotal">—</div><div class="lbl">Acessos totais</div></div>' +
        '<div class="stat-card"><div class="num" id="statUnique">—</div><div class="lbl">IPs únicos</div></div>' +
      '</div>' +
      '<div class="logs-table-wrap"><table class="logs-table"><thead><tr>' +
        '<th>Quando</th><th>IP</th><th>Navegador</th><th>Sistema</th><th>Dispositivo</th><th>Página</th>' +
      '</tr></thead><tbody id="logsBody"><tr><td colspan="6" class="logs-empty">Digite a senha e clique em Atualizar.</td></tr></tbody></table></div>',

    marca:
      '<h2>Marca e contato</h2><p class="desc">Nome exibido no site e os números/mensagens do WhatsApp.</p>' +
      '<div class="card"><strong class="card-title">Identidade</strong>' +
        '<div class="row"><div><label>Nome da marca</label><input type="text" data-path="brand.name"></div>' +
        '<div><label>Selo abaixo do nome</label><input type="text" data-path="brand.tag"></div></div></div>' +
      '<div class="card"><strong class="card-title">WhatsApp</strong>' +
        '<div class="row"><div><label>Número (DDI+DDD+número, só dígitos)</label><input type="text" data-path="phone" placeholder="5511999999999"></div>' +
        '<div><label>Número exibido no rodapé</label><input type="text" data-path="phoneDisplay" placeholder="(11) 99999-9999"></div></div>' +
        '<label>Mensagem — botão principal</label><textarea data-path="waMessages.hero"></textarea>' +
        '<label>Mensagem — cartão 30 cápsulas</label><textarea data-path="waMessages.p30"></textarea>' +
        '<label>Mensagem — cartão 60 cápsulas</label><textarea data-path="waMessages.p60"></textarea></div>' +
      '<div class="card"><strong class="card-title">Dados da empresa (rodapé)</strong>' +
        '<p class="desc" style="margin:0 0 12px">Aparecem no rodapé de todas as páginas. Campo vazio não aparece.</p>' +
        '<div class="row"><div><label>Razão social</label><input type="text" data-path="empresa.razaoSocial"></div>' +
        '<div><label>CNPJ</label><input type="text" data-path="empresa.cnpj" placeholder="00.000.000/0000-00"></div></div>' +
        '<label>Endereço</label><input type="text" data-path="empresa.endereco" placeholder="Rua, número, cidade/UF">' +
        '<label>E-mail de atendimento</label><input type="email" data-path="empresa.email"></div>',

    cores:
      '<h2>Cores</h2><p class="desc">Clique no quadrado colorido pra escolher uma nova cor.</p>' +
      '<div class="card">' + Object.keys(COLOR_LABELS).map(function(key){
        var lbl = COLOR_LABELS[key];
        return '<div class="color-item"><input type="color" data-path="colors.' + key + '">' +
          '<div class="swatch-label">' + lbl[0] + '<span class="swatch-hint">' + lbl[1] + '</span></div></div>';
      }).join('') + '</div>',

    hero:
      '<h2>Topo do site</h2><p class="desc">O primeiro bloco que a pessoa vê ao abrir o site.</p>' +
      '<div class="card"><strong class="card-title">Título</strong>' +
        '<div class="row"><div><label>Antes do destaque</label><input type="text" data-path="hero.titleBefore"></div>' +
        '<div><label>Palavra em destaque</label><input type="text" data-path="hero.titleEm"></div>' +
        '<div><label>Depois do destaque</label><input type="text" data-path="hero.titleAfter"></div></div>' +
        '<div class="hint">Fica assim: [antes] <b>[destaque]</b> [depois]</div></div>' +
      '<div class="card"><strong class="card-title">Textos</strong>' +
        '<label>Frase abaixo do título</label><input type="text" data-path="hero.note">' +
        '<label>Descrição do produto (aparece em "Sobre o produto", na página de cada frasco)</label><textarea data-path="hero.lede"></textarea></div>',

    uso:
      '<h2>Sugestão de uso</h2><p class="desc">Os 3 quadros com o modo de uso do composto.</p>' +
      '<label style="margin:0 0 10px;">Título da seção</label><input type="text" data-path="ficha.heading" style="margin-bottom:16px;">' +
      '<div class="card"><strong class="card-title">Quadro 1</strong>' +
        '<div class="row"><div><label>Rótulo</label><input type="text" data-path="ficha.cap.k"></div><div><label>Valor</label><input type="text" data-path="ficha.cap.v"></div></div>' +
        '<label>Descrição</label><textarea data-path="ficha.cap.d"></textarea></div>' +
      '<div class="card"><strong class="card-title">Quadro 2</strong>' +
        '<div class="row"><div><label>Rótulo</label><input type="text" data-path="ficha.food.k"></div><div><label>Valor</label><input type="text" data-path="ficha.food.v"></div></div>' +
        '<label>Descrição</label><textarea data-path="ficha.food.d"></textarea></div>' +
      '<div class="card"><strong class="card-title">Quadro 3</strong>' +
        '<div class="row"><div><label>Rótulo</label><input type="text" data-path="ficha.water.k"></div><div><label>Valor</label><input type="text" data-path="ficha.water.v"></div></div>' +
        '<label>Descrição</label><textarea data-path="ficha.water.d"></textarea></div>',

    beneficios:
      '<h2>Benefícios</h2><p class="desc">A lista de 5 itens com check verde.</p>' +
      '<div class="card"><strong class="card-title">Cabeçalho</strong>' +
        '<label>Título da seção</label><input type="text" data-path="benefits.title">' +
        '<label>Subtítulo</label><textarea data-path="benefits.sub"></textarea></div>' +
      '<div class="card"><strong class="card-title">Os 5 itens</strong>' + [0,1,2,3,4].map(benefitBlock).join('<hr style="border:none;border-top:1px dashed #e2edf0;margin:14px 0;">') + '</div>',

    faixa:
      '<h2>Faixa da fórmula</h2><p class="desc">A faixa azul entre os benefícios e os preços.</p>' +
      '<div class="card"><label>Título</label><input type="text" data-path="strip.title">' +
        '<label>Texto</label><textarea data-path="strip.text"></textarea>' +
        '<label>Selo à direita</label><input type="text" data-path="strip.badge"></div>',

    precos:
      '<h2>Preços</h2><p class="desc">Os dois frascos: cartões da página inicial, páginas de produto e sacola.</p>' +
      '<div class="card"><strong class="card-title">Cabeçalho</strong>' +
        '<label>Título da seção</label><input type="text" data-path="pricing.title"></div>' +
      '<div class="card"><strong class="card-title">Cartão 30 cápsulas</strong>' +
        '<div class="row"><div><label>Nome</label><input type="text" data-path="pricing.p30.name"></div>' +
        '<div><label>Selo</label><input type="text" data-path="pricing.p30.tag"></div>' +
        '<div><label>Dias de uso (calcula o preço por dia)</label><input type="text" data-path="pricing.p30.flag"></div></div>' +
        '<label>Preço (só número)</label><input type="text" data-path="pricing.p30.price">' +
        '<label>Descrição curta (página do produto)</label><textarea data-path="pricing.p30.note"></textarea></div>' +
      '<div class="card"><strong class="card-title">Cartão 60 cápsulas</strong>' +
        '<div class="row"><div><label>Nome</label><input type="text" data-path="pricing.p60.name"></div>' +
        '<div><label>Selo</label><input type="text" data-path="pricing.p60.tag"></div>' +
        '<div><label>Dias de uso (calcula o preço por dia)</label><input type="text" data-path="pricing.p60.flag"></div></div>' +
        '<label>Preço (só número)</label><input type="text" data-path="pricing.p60.price">' +
        '<label>Faixa "mais pedido"</label><input type="text" data-path="pricing.p60.badge">' +
        '<label>Descrição curta (página do produto)</label><textarea data-path="pricing.p60.note"></textarea></div>',

    contra:
      '<h2>Contraindicações</h2><p class="desc">Lista exibida em "Quem não deve usar?" e na página de cada frasco.</p>' +
      '<div class="card">' + [0,1,2,3,4].map(function(j){
        return '<label>Item ' + (j+1) + '</label><input type="text" data-path="contraindicacoes.' + j + '">';
      }).join('') + '</div>',

    rodape:
      '<h2>Autenticidade e rodapé</h2><p class="desc">Textos finais de confiança e regulatórios.</p>' +
      '<div class="card"><label>Texto de autenticidade</label><textarea data-path="autenticidade"></textarea>' +
        '<label>Texto do rodapé (abaixo da logo)</label><textarea data-path="fine"></textarea></div>'
  };

  var sidebar = document.getElementById('sidebar');
  var main = document.getElementById('main');

  CATEGORIES.forEach(function(cat, idx){
    var btn = document.createElement('button');
    btn.innerHTML = '<span class="dot"></span>' + cat.label;
    btn.dataset.cat = cat.id;
    if (idx === 0) btn.className = 'active';
    btn.addEventListener('click', function(){ selectCat(cat.id); });
    sidebar.appendChild(btn);

    var section = el('<section class="cat' + (idx === 0 ? ' active' : '') + '" id="cat-' + cat.id + '">' + CAT_HTML[cat.id] + '</section>');
    main.appendChild(section);
  });

  function selectCat(id){
    document.querySelectorAll('nav.sidebar button').forEach(function(b){ b.classList.toggle('active', b.dataset.cat === id); });
    document.querySelectorAll('main .cat').forEach(function(s){ s.classList.toggle('active', s.id === 'cat-' + id); });
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    if (id === 'visitas') loadLogs();
  }

  function fmtDate(ts){
    var d = new Date(ts);
    return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function escapeHtml(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }

  function loadLogs(){
    var body = document.getElementById('logsBody');
    if (!ADMIN_TOKEN) return;
    body.innerHTML = '<tr><td colspan="6" class="logs-empty">Carregando…</td></tr>';
    fetch('../api/logs', { headers: { Authorization: 'Bearer ' + ADMIN_TOKEN } })
      .then(function(r){ return r.json().then(function(b){ return { ok: r.ok, body: b }; }); })
      .then(function(res){
        if (!res.ok){
          body.innerHTML = '<tr><td colspan="6" class="logs-empty">Erro: ' + escapeHtml(res.body.error || 'falha ao carregar') + '</td></tr>';
          return;
        }
        document.getElementById('statTotal').textContent = res.body.total;
        document.getElementById('statUnique').textContent = res.body.uniqueIps;
        var entries = res.body.entries || [];
        if (!entries.length){
          body.innerHTML = '<tr><td colspan="6" class="logs-empty">Nenhum acesso registrado ainda.</td></tr>';
          return;
        }
        body.innerHTML = entries.map(function(e){
          return '<tr><td>' + fmtDate(e.t) + '</td><td>' + escapeHtml(e.ip) + '</td><td>' + escapeHtml(e.browser) +
            '</td><td>' + escapeHtml(e.os) + '</td><td>' + escapeHtml(e.device) + '</td><td>' + escapeHtml(e.path) + '</td></tr>';
        }).join('');
      })
      .catch(function(err){
        body.innerHTML = '<tr><td colspan="6" class="logs-empty">Erro de rede: ' + escapeHtml(err) + '</td></tr>';
      });
  }

  main.addEventListener('click', function(ev){
    if (ev.target && ev.target.id === 'refreshLogs') loadLogs();
  });

  function pathGet(obj, path){
    return path.split('.').reduce(function(o,k){ return (o && o[k] !== undefined) ? o[k] : undefined; }, obj);
  }
  function pathSet(obj, path, value){
    var parts = path.split('.'), cur = obj;
    for (var i = 0; i < parts.length - 1; i++){
      var key = parts[i], nextKey = parts[i+1], isArrayNext = /^\d+$/.test(nextKey);
      if (cur[key] === undefined) cur[key] = isArrayNext ? [] : {};
      cur = cur[key];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function loadContent(){
    fetch('../api/content', { cache: 'no-store' })
      .then(function(r){ return r.json(); })
      .then(function(data){
        document.querySelectorAll('[data-path]').forEach(function(elm){
          var val = pathGet(data, elm.getAttribute('data-path'));
          if (val !== undefined) elm.value = val;
        });
        document.getElementById('loadStatus').textContent = 'Conteúdo carregado';
      })
      .catch(function(){
        document.getElementById('loadStatus').textContent = 'Não achei content.json (site novo?)';
      });
  }

  function verifyToken(token){
    return fetch('../api/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: token })
    }).then(function(r){ return r.ok ? true : (r.status === 429 ? 'blocked' : false); }).catch(function(){ return false; });
  }

  function enterAdmin(token){
    ADMIN_TOKEN = token;
    document.body.classList.add('authed');
    loadContent();
  }

  (function autoLogin(){
    var saved = localStorage.getItem('natuDietAdminToken') || sessionStorage.getItem('natuDietAdminToken');
    if (!saved) return;
    verifyToken(saved).then(function(ok){
      if (ok === true) enterAdmin(saved);
      else if (ok === false) {
        localStorage.removeItem('natuDietAdminToken');
        sessionStorage.removeItem('natuDietAdminToken');
      }
    });
  })();

  document.getElementById('loginForm').addEventListener('submit', function(ev){
    ev.preventDefault();
    var pass = document.getElementById('loginPassword').value;
    var remember = document.getElementById('loginRemember').checked;
    var errEl = document.getElementById('loginError');
    var btn = document.getElementById('loginBtn');
    if (!pass){ errEl.textContent = 'Digite a senha.'; return; }
    errEl.textContent = '';
    btn.disabled = true; btn.textContent = 'Entrando…';
    verifyToken(pass).then(function(ok){
      btn.disabled = false; btn.textContent = 'Entrar';
      if (ok === 'blocked'){ errEl.textContent = 'Muitas tentativas erradas. Aguarde 15 minutos e tente de novo.'; return; }
      if (!ok){ errEl.textContent = 'Senha incorreta.'; return; }
      if (remember) localStorage.setItem('natuDietAdminToken', pass);
      else sessionStorage.setItem('natuDietAdminToken', pass);
      enterAdmin(pass);
    });
  });

  document.getElementById('logoutBtn').addEventListener('click', function(){
    localStorage.removeItem('natuDietAdminToken');
    sessionStorage.removeItem('natuDietAdminToken');
    location.reload();
  });

  document.getElementById('saveBtn').addEventListener('click', function(){
    var msg = document.getElementById('msg');

    var content = {};
    document.querySelectorAll('[data-path]').forEach(function(elm){
      pathSet(content, elm.getAttribute('data-path'), elm.value);
    });

    var btn = document.getElementById('saveBtn');
    btn.disabled = true;
    msg.textContent = 'Salvando…';
    msg.className = 'msg';

    fetch('../api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: ADMIN_TOKEN, content: content })
    })
      .then(function(r){ return r.json().then(function(body){ return { ok: r.ok, body: body }; }); })
      .then(function(res){
        btn.disabled = false;
        if (res.ok){
          msg.textContent = 'Salvo! Já está no ar — pode conferir agora.';
          msg.className = 'msg ok';
        } else {
          msg.textContent = 'Erro: ' + (res.body.error || 'falha ao salvar');
          msg.className = 'msg err';
        }
      })
      .catch(function(err){
        btn.disabled = false;
        msg.textContent = 'Erro de rede: ' + err;
        msg.className = 'msg err';
      });
  });

const assistindo = document.getElementById('assistindo');
assistindo.innerHTML = ''
let epg = []
let categoriaCanais = null
let canais = [];
let series = [];
let filmes = [];
let urlAtual = null;
let canalAtual = null;
let monitorId = null;
let hls = new Hls();
let tipoConteudo = null
let erro = true
let iniciado = false

function atualizarHora() {
    const agora = new Date()
    const horas = agora.getHours().toString().padStart(2, '0')
    const minutos = agora.getMinutes().toString().padStart(2, '0')
    const segundos = agora.getSeconds().toString().padStart(2, '0')
    document.getElementById('hora').textContent = `${horas}:${minutos}:${segundos}`
}
    
setInterval(atualizarHora, 1000)
atualizarHora()

async function carregarCategoria() {
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;
    const info = document.getElementById('conteudo')
    info.innerHTML = 'carregando canais...'
      
    //const url = `${server}/player_api.php?username=${user}&password=${pass}`; // Url para informações do Usuário.
    const url = `${server}/player_api.php?username=${user}&password=${pass}&action=get_live_categories`;
    const urlCanaisAll = `${server}/player_api.php?username=${user}&password=${pass}&action=get_live_streams`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        const responseCanaisAll = await fetch(urlCanaisAll);
        const dataCanaisAll = await responseCanaisAll.json();
        //console.log(JSON.stringify(dataCanaisAll, null, 2))
        //console.log(canais.length)
        return dados = {
            categoriaCanais: data,
            canais: dataCanaisAll
        } 
                
    } catch (err) {
        console.error('Erro: ', err);
        alert(err)
        document.getElementById("lista").innerHTML = "Erro ao carregar categoria de Canais.";
    }

}

async function carregarCanais2(categoria) {
    const box = document.getElementById('box1')
    box.style.display = 'flex'
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;

    const url = `${server}/player_api.php?username=${user}&password=${pass}&action=get_live_streams&category_id=${categoria}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        canaisCache = data;

        mostrarCanais();
    } catch (err) {
        box.style.display = 'none'
        alert(err)
        document.getElementById("lista").innerHTML = "Erro ao carregar lista de Canais.";
        console.error(err);
    }

}

function carregarCanais(categoria) {
    const box = document.getElementById('box1')
    box.style.display = 'flex'
    const lista = document.getElementById("lista")
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;
    const listaCanais = canais
    const buscarCanais = listaCanais.filter(c => (c.category_id || "").includes(categoria))
    let html = `<h3 class='canal'>Canais:</h3>`;
    if (buscarCanais.length === 0 || buscarCanais == '' ) {
        html += `<p>Erro ao carregar canais.</p>`;
    } else {
        buscarCanais.forEach(c => {
            const url = `${server}/live/${user}/${pass}/${c.stream_id}.m3u8`
            html += `<button class="btn_lista" onclick="abrirCanal('${url}', '${c.name}', '${c.epg_channel_id}')">${c.name}</button>`;
        });
    }
    lista.innerHTML = html;
    setTimeout(() => {
        box.style.display = 'none'
    }, 500)
}

function buscarCanais() {
    const box = document.getElementById('box1')
    box.style.display = 'flex'
    const categoriaExcluida = '6736'
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;
    const listaCanais = canais
    const pesquisa = document.getElementById('pesquisar').value
    const buscarCanal = pesquisa.trim().toLowerCase()
    const listaAtual = listaCanais.filter(c => (c.name || "").toLowerCase().includes(buscarCanal) && c.category_id !== categoriaExcluida)
    const lista = document.getElementById("lista")
    let html = `<h3 class='canal'>Busca por: ${pesquisa}</h3>`;
    html += `<input type="text" id="pesquisar" placeholder="buscar canais...">
             <button class="btn_lista" onclick="buscarCanais()" tabindex="0">Buscar</button>`
    if (listaAtual.length === 0) {
        html += `<p>Nenhum resultado encontrado.</p>`
    } else {
        listaAtual.forEach(c => {
            const url = `${server}/live/${user}/${pass}/${c.stream_id}.m3u8`
            html += `<button class="btn_lista" onclick="abrirCanal('${url}', '${c.name}')" tabindex="0">${c.name}</button>`;
        })
    }
    lista.innerHTML = html;
    setTimeout(() => {
        box.style.display = 'none'
    }, 1000)
}

function mostrarCategoria() {
    const boxPai = document.getElementById('box_pai')
    const box = document.getElementById('box1')
    const lista = document.getElementById("lista")
    const video = document.getElementById('player')
    const boxPlayer = document.getElementById('box_player')
    const divRemover = document.getElementById("container")
    if (tipoConteudo === 'series' || tipoConteudo === 'filmes') {
        assistindo.innerHTML = ''    
        if (video.currentTime >= 0) {
            video.pause()
            video.removeAttribute("src")
            video.load()
        }
    }
    tipoConteudo = 'canais'
    if(divRemover) {
        divRemover.remove()
    }
    if (!iniciado) {
        setTimeout(() => {
            box.style.display = 'flex'
            setTimeout(() => {
                box.style.display = 'none'
                boxPai.style.display = 'flex'
                iniciado = true
            }, 2000)
        }, 800)
    } else {
        box.style.display = 'flex'
        setTimeout(() => {
            box.style.display = 'none'
        }, 500)
    }
    boxPlayer.style.display = 'block'
    video.style.display = 'block'
    lista.style.display = 'flex'
    lista.innerHTML = ''
    //console.log(JSON.stringify(categoriasCache, null, 2))
            
    let html = "<h3 class='canal'>Canais Ao Vivo:</h3>";
    html += `<input type="text" id="pesquisar" name="pesquisar" autocomplete="on" placeholder="buscar canais...">
             <button class="btn_lista" onclick='buscarCanais()'>Buscar</button>`
    try {
        categoriaCanais.forEach((c, i) => {
            html += `<button class="btn_lista" onclick="carregarCanais('${c.category_id}')">${c.category_name}</button>`;
        });
        erro = false
    } catch (err) {
        lista.innerHTML = 'erro ao carregar os canais.'
        alert(err)
        console.error('Erro: ', err)
    }
    if (erro) {
        // não faz nada. 
    } else {
        lista.innerHTML = html;
    }
}

function mostrarCanais() {
    const box = document.getElementById('box1')
    const lista = document.getElementById("lista")
    lista.innerHTML = ''
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;
    let html = "<h3 class='canal'>Canais:</h3>";
    canaisCache.forEach((c, i) => {
        const url = `${server}/live/${user}/${pass}/${c.stream_id}.m3u8`
        html += `<button onclick="abrirCanal('${url}', '${c.name}', '${c.epg_channel_id}')" tabindex="0">${c.name}</button>`;
    });
    lista.innerHTML = html;
    box.style.display = 'none'
}

async function carregarEPG() {
    const server = document.getElementById("server").value
    const user = document.getElementById("user").value
    const pass = document.getElementById("pass").value
    const info = document.getElementById('conteudo')
    info.innerHTML = 'carregando epg...'
    const url = `${server}/xmltv.php?username=${user}&password=${pass}`
    const resposta = await fetch(url);
    const texto = await resposta.text();

    const parser = new DOMParser();
    const xml = parser.parseFromString(texto, "application/xml");

    const programas = xml.getElementsByTagName("programme");

    // Data atual no formato AAAAMMDD
    const hoje = new Date().toISOString().slice(0,10).replace(/-/g,"");
    const programa = []

    for (let i = 0; i < programas.length; i++) {
        const inicio = programas[i].getAttribute("start"); // AAAAMMDDHHMMSS
        const canal = programas[i].getAttribute("channel")
        if (inicio.startsWith(hoje)) {
            const hora = programas[i].getAttribute("start").slice(8,10)
            const minuto = programas[i].getAttribute("start").slice(10,12)
            const inicioFormatado = `${hora}:${minuto}`
            novoPrograma = {
                inicio: inicioFormatado,
                canal: programas[i].getAttribute("channel"),
                titulo: programas[i].getElementsByTagName("title")[0].textContent
            }
            programa.push(novoPrograma)
        }
    }
    return programa
}

function mostrarEPG(epgId) {
    const tituloProgramacao = document.getElementById("titulo_programacao")
    const boxProgramacao = document.getElementById("programacao")
    tituloProgramacao.textContent = 'Programação - Hoje'
    html = '<ul>'
    if (!epgId) {
        // não faz nada.
    } else {
        epg.forEach((programa) => {
            if (programa.canal === epgId) {
                html += `<li class="mt-1">
                             <div class="d-flex gap-3">
                                 <p class="programa_inicio mb-0">${programa.inicio}</p>  
                                 <p class="programa_titulo mb-0">${programa.titulo}</p>
                             </div>
                         </li>
                        `
            }
        })
    }
    html += '</ul>'
    boxProgramacao.innerHTML = html
}

function abrirCanal(url, canal, epgId) {
    if (monitorId) {
        clearInterval(monitorId)
        monitorId = null
    }
    if (hls) {
        hls.destroy()
        hls = null
    }
    let tempo = 0
    let contador = 0
    urlAtual = url
    canalAtual = canal
    const video = document.getElementById('player');
    assistindo.innerHTML = `<b>Assistindo:</b> ${canal}`
    mostrarEPG(epgId)

    if (Hls.isSupported()) {
        hls = new Hls();
        hls.loadSource(url);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, function () {
            video.play();
        });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Safari suporta nativamente
        video.src = url;
        video.play();
    }

    monitorId = setInterval(() => {
        if(contador < 5) {
          contador++
        } else if(contador === 5){
             if(video.currentTime === tempo) {
                        console.log('Reconectando Canal...')
                        clearInterval(monitorId)
                        abrirCanal(urlAtual, canalAtual, epgId)
                    }
          }
          tempo = video.currentTime
    }, 10000)

    video.addEventListener("play", () => {
        if (video.requestFullscreen) {
            video.requestFullscreen();
        } else if (video.webkitRequestFullscreen) { // Safari
            video.webkitRequestFullscreen();
        } else if (player.msRequestFullscreen) { // IE/Edge antigo
            video.msRequestFullscreen();
        }
    });
}

async function carregarCategoriaSeries() {
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;
    const info = document.getElementById('conteudo')
    info.innerHTML = 'carregando séries...'

    const url = `${server}/player_api.php?username=${user}&password=${pass}&action=get_series_categories`;
    const urlSeriesAll = `${server}/player_api.php?username=${user}&password=${pass}&action=get_series`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        const responseSeriesAll = await fetch(urlSeriesAll);
        const dataSeriesAll = await responseSeriesAll.json();
        seriesCache = data;
        series = dataSeriesAll
        //console.log(JSON.stringify(data, null, 2))

    } catch (err) {
        alert(err)
        document.getElementById("lista").innerHTML = "Erro ao carregar categoria de Séries.";
        console.error(err);
    }

}

async function carregarListaSeries(categoria, nome) {
    const box = document.getElementById('box1')
    box.style.display = 'flex'
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;

    const url = `${server}/player_api.php?username=${user}&password=${pass}&action=get_series&category_id=${categoria}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        lista_seriesCache = data;
        //console.log(JSON.stringify(data, null, 2))

        mostrarListaSeries(nome);
    } catch (err) {
        box.style.display = 'none'
        alert(err)
        document.getElementById("lista").innerHTML = "Erro ao carregar lista de Séries.";
        console.error(err);
    }
}

async function carregarEpisodiosSeries(series_id, nome, imagem) {
    const box = document.getElementById('box1')
    box.style.display = 'flex'
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;

    const url = `${server}/player_api.php?username=${user}&password=${pass}&action=get_series_info&series_id=${series_id}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        episodios_seriesCache = data;
        //console.log(JSON.stringify(data, null, 2))

        mostrarEpisodiosSeries(nome, imagem);
    } catch (err) {
        box.style.display = 'none'
        alert(err)
        document.getElementById("lista").innerHTML = "Erro ao carregar Eposódios da Série.";
        console.error(err);
    }
}

function mostrarCategoriaSeries() {
    assistindo.innerHTML = ''
    document.getElementById("programacao").innerHTML = ''
    document.getElementById("titulo_programacao").innerHTML = ''
    if (monitorId) {
        clearInterval(monitorId)
        monitorId = null
    }
    if (hls) {
        hls.destroy()
        hls = null
    }
    tipoConteudo = 'series'
    if (tipoConteudo === 'series') {
        const video = document.getElementById('player')
        if (video.currentTime >= 0) {
            video.pause()
            video.removeAttribute("src")
            video.load()
        }
    }
    const box = document.getElementById('box1')
    const lista = document.getElementById("lista")
    const boxPlayer = document.getElementById('box_player')
    const divRemover = document.getElementById("container")
    if(divRemover) {
        divRemover.remove()
    }
    box.style.display = 'flex'
    boxPlayer.style.display = 'none'
    lista.style.display = 'flex'
    let html = "<h3 class='canal'>Séries:</h3>";
    html += `<input type="text" id="pesquisar" placeholder="buscar séries...">
             <button class="btn_lista" onclick="buscarSeries()" tabindex="0">Buscar</button>`
    seriesCache.forEach((c, i) => {
        html += `<button class="btn_lista" onclick="carregarListaSeries('${c.category_id}', '${c.category_name}')" tabindex="0">${c.category_name}</button>`;
    });
    lista.innerHTML = html;
    setTimeout(() => {
        box.style.display = 'none'
    }, 500)
}

function buscarSeries() {
    const box = document.getElementById('box1')
    box.style.display = 'flex'
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;
    const listaSeries = series
    const pesquisa = document.getElementById('pesquisar').value
    const buscarSerie = pesquisa.trim().toLowerCase()
    const listaAtual = listaSeries.filter(c => (c.name || "").toLowerCase().includes(buscarSerie))
    const lista = document.getElementById("lista")
    let html = `<h3 class='canal'>Busca por: ${pesquisa}</h3>`;
    html += `<input type="text" id="pesquisar" placeholder="buscar séries...">
             <button class="btn_lista" onclick="buscarSeries()" tabindex="0">Buscar</button>`
    if (listaAtual.length === 0) {
        html += `<p>Nenhum resultado encontrado.</p>`
    } else {
        listaAtual.forEach(c => {
            html += `<button class="btn_lista" onclick="carregarEpisodiosSeries('${c.series_id}', '${c.name}', '${c.cover}')">
                        <img src="${c.cover}" alt="${c.name}">${c.name}
                     </button>
                    `
        })
    }
    lista.innerHTML = html;
    setTimeout(() => {
        box.style.display = 'none'
    }, 1000)
}

function reproduzirSeries(ep_id, ep_titulo) {
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;
    const url = `${server}/series/${user}/${pass}/${ep_id}.mp4`
    const video = document.getElementById('player');
    assistindo.innerHTML = `<b>Assistindo:</b> ${ep_titulo}`
    video.src = url
    video.play()
}

async function mostrarEpisodiosSeries(serieNome, imagem) {
    const box = document.getElementById('box1')
    const lista = document.getElementById("lista")
    const video = document.getElementById('box_player')
    const divRemover = document.getElementById("container")
    if(divRemover) {
        divRemover.remove()
    }
    video.style.display = 'block'
    lista.style.display = 'flex'
    serie = episodios_seriesCache
    lista.innerHTML = ''
    let html = `<h3 class='canal'>${serieNome}</h3>`;
    html += `<img class="listaImg" src="${imagem}" alt="${serieNome}"><br>`
    for (const temporada in serie.episodes) {
        //console.log('Temporada: ', temporada)
        serie.episodes[temporada].forEach((ep) => {
            //console.log(ep.title)
            html += `<button class="btn_lista" onclick="reproduzirSeries('${ep.id}', '${ep.title}')" tabindex="0">${ep.title}</button>`;
        })
    }
    lista.innerHTML = html;
    box.style.display = 'none'
}

function mostrarListaSeries(nome) {
    const box = document.getElementById('box1')
    const lista = document.getElementById("lista")
    const video = document.getElementById('box_player')
    const boxPai = document.getElementById('box_pai')
    const boxCard = document.createElement("div")
    const boxTitulo = document.createElement("div")
    const card = document.createElement("div")
    const boxBotoes = document.createElement("div")
    card.innerHTML = ''
    video.style.display = 'none'
    boxCard.id = "container"
    card.classList.add("box_card")
    boxPai.appendChild(boxCard)
    boxCard.appendChild(boxTitulo)
    boxCard.appendChild(boxBotoes)
    boxBotoes.appendChild(card)
    let html = ''
    let html2 = `<h3 class='canal titulo_series'>${nome}:</h3>`
    lista_seriesCache.forEach((c, i) => {
        html += `<button class="btn_lista" onclick="carregarEpisodiosSeries('${c.series_id}', '${c.name}', '${c.cover}')">
                     <img src="${c.cover}" alt="${c.name}">${c.name}
                 </button>
                `
    });
    lista.style.display = 'none'
    card.innerHTML = html;
    boxTitulo.innerHTML = html2
    box.style.display = 'none'
}

async function carregarCategoriaFilmes() {
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;
    const info = document.getElementById('conteudo')
    info.innerHTML = 'carregando filmes...'

    const url = `${server}/player_api.php?username=${user}&password=${pass}&action=get_vod_categories`;
    const urlFilmesAll = `${server}/player_api.php?username=${user}&password=${pass}&action=get_vod_streams`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        const responseFimesAll = await fetch(urlFilmesAll);
        const dataFilmesAll = await responseFimesAll.json();
        filmesCache = data;
        filmes = dataFilmesAll

    } catch (err) {
        alert(err)
        document.getElementById("lista").innerHTML = "Erro ao carregar categoria de Filmes.";
        console.error(err);
    }

}

function mostrarCategoriaFilmes() {
    assistindo.innerHTML = ''
    document.getElementById("programacao").innerHTML = ''
    document.getElementById("titulo_programacao").innerHTML = ''
    if (monitorId) {
        clearInterval(monitorId)
        monitorId = null
    }
    if (hls) {
        hls.destroy()
        hls = null
    }
    tipoConteudo = 'filmes'
    if (tipoConteudo === 'series' || tipoConteudo === 'filmes' ) {
        const video = document.getElementById('player')
        if (video.currentTime >= 0) {
            video.pause()
            video.removeAttribute("src")
            video.load()
        }
    }
    const box = document.getElementById('box1')
    const lista = document.getElementById("lista")
    const boxPlayer = document.getElementById('box_player')
    const divRemover = document.getElementById("container")
    if(divRemover) {
         divRemover.remove()
    }
    box.style.display = 'flex'
    boxPlayer.style.display = 'none'
    lista.style.display = 'flex'
    let html = "<h3 class='canal'>Filmes:</h3>";
    html += `<input type="text" id="pesquisar" placeholder="buscar filmes...">
             <button class="btn_lista" onclick="buscarFilmes()" tabindex="0">Buscar</button>`
    filmesCache.forEach((c, i) => {
        html += `<button class="btn_lista" onclick="carregarListaFilmes('${c.category_id}', '${c.category_name}')" tabindex="0">${c.category_name}</button>`;
    });
    lista.innerHTML = html;
    setTimeout(() => {
        box.style.display = 'none'
    }, 500)
}

async function carregarListaFilmes(categoria, nome) {
    const box = document.getElementById('box1')
    box.style.display = 'flex'
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;

    const url = `${server}/player_api.php?username=${user}&password=${pass}&action=get_vod_streams&category_id=${categoria}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        lista_filmesCache = data;

        mostrarListaFilmes(nome);
    } catch (err) {
        box.style.display = 'none'
        alert(err)
        document.getElementById("lista").innerHTML = "Erro ao carregar lista de Filmes.";
        console.error(err);
    }
}

async function carregarInfoFilmes(filme_id, imagem, filmeNome) {
    const box = document.getElementById('box1')
    box.style.display = 'flex'
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;

    const url = `${server}/player_api.php?username=${user}&password=${pass}&action=get_vod_info&vod_id=${filme_id}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        info_filmesCache = data;

        carregarFilme(filme_id, imagem, filmeNome);
    } catch (err) {
        box.style.display = 'none'
        alert(err)
        document.getElementById("lista").innerHTML = "Erro ao carregar Informações do Filme.";
        console.error(err);
    }
}

function mostrarListaFilmes(nome) {
    const box = document.getElementById('box1')
    const lista = document.getElementById("lista")
    const video = document.getElementById('box_player')
    const boxPai = document.getElementById('box_pai')
    const boxCard = document.createElement("div")
    const boxTitulo = document.createElement("div")
    const card = document.createElement("div")
    const boxBotoes = document.createElement("div")
    card.innerHTML = ''
    video.style.display = 'none'
    boxCard.id = "container"
    card.classList.add("box_card")
    boxPai.appendChild(boxCard)
    boxCard.appendChild(boxTitulo)
    boxCard.appendChild(boxBotoes)
    boxBotoes.appendChild(card)
    let html = ''
    let html2 = `<h3 class='canal titulo_filmes'>${nome}:</h3>`;
    lista_filmesCache.slice().reverse().forEach((c, i) => {
        html += `<button class="btn_lista" onclick="carregarInfoFilmes('${c.stream_id}', '${c.stream_icon}', '${c.name}')">
                    <img src="${c.stream_icon}" alt="${c.name}">${c.name}
                 </button>
                `
    });
    lista.style.display = 'none'
    card.innerHTML = html;
    boxTitulo.innerHTML = html2
    box.style.display = 'none'
}

function carregarFilme(filme_id, imagem, filmeNome) {
    const divRemover = document.getElementById("container")
    if(divRemover) {
       divRemover.remove()
    }
    const box = document.getElementById('box1')
    const lista = document.getElementById("lista")
    const video = document.getElementById('box_player')
    lista.style.display = 'flex'
    lista.innerHTML = ''
    video.style.display = 'block'
    let html = `<h3 class='canal'>${filmeNome}</h3>`;
    html += `<img class="listaImg" src="${imagem}" alt="${filmeNome}"><br>`
    html += `<button class="btn_lista" onclick="reproduzirFilmes('${filme_id}', '${filmeNome}')" tabindex="0">Assistir</button>`
    lista.innerHTML = html;
    box.style.display = 'none'
}

function reproduzirFilmes(filme_id, filmeNome) {
    const server = document.getElementById("server").value;
    const user = document.getElementById("user").value;
    const pass = document.getElementById("pass").value;
    const url = `${server}/movie/${user}/${pass}/${filme_id}.mp4`
    const video = document.getElementById('player');
    assistindo.innerHTML = `<b>Assistindo:</b> ${filmeNome}`
    video.src = url
    video.play()
}

function buscarFilmes() {
    const box = document.getElementById('box1')
    box.style.display = 'flex'
    const listaFilmes = filmes
    const pesquisa = document.getElementById('pesquisar').value
    const buscarFilme = pesquisa.trim().toLowerCase()
    const listaAtual = listaFilmes.filter(c => (c.name || "").toLowerCase().includes(buscarFilme))
    const lista = document.getElementById("lista")
    let html = `<h3 class='canal'>Busca por: ${pesquisa}</h3>`;
    html += `<input type="text" id="pesquisar" placeholder="buscar filmes...">
             <button class="btn_lista" onclick="buscarFilmes()" tabindex="0">Buscar</button>`
    if (listaAtual.length === 0) {
        html += `<p>Nenhum resultado encontrado.</p>`
    } else {
        listaAtual.forEach(c => {
            html += `<button class="btn_lista" onclick="carregarInfoFilmes('${c.stream_id}', '${c.stream_icon}', '${c.name}')">
                        <img src="${c.stream_icon}" alt="${c.name}">${c.name}
                     </button>
                    `
        })
    }
    lista.innerHTML = html;
    setTimeout(() => {
        box.style.display = 'none'
    }, 1000)
}

function iniciarControle(video) {
    document.addEventListener('keydown', function(e) {
        switch(e.keyCode) {
            case 37: // ← seta esquerda
                alert("Seta Esquerda");
                break;
            case 38: // ↑ seta cima
                alert("Seta Cima");
                break;
            case 39: // → seta direita
                alert("Seta Direita");
                break;
            case 40: // ↓ seta baixo
                alert("Seta Baixo");
                break;
            case 13: // Enter / OK
                alert("Enter / OK");
                break;
            case 10009: // Return (voltar)
                console.log("Return / Voltar");
                tizen.application.getCurrentApplication().exit();
                break;
            case 10182: // Exit
                console.log("Exit");
                tizen.application.getCurrentApplication().exit();
                break;
            case 10252: // Play/Pause
                if (video.paused) {
                    video.play();
                    console.log("Play");
                } else {
                      video.pause();
                      console.log("Pause");
                }
                break;
            case 415: // Play
                video.play();
                console.log("Play");
                break;
            case 19: // Pause
                video.pause();
                console.log("Pause");
                break;
            case 413: // Stop
                video.pause();
                video.currentTime = 0;
                console.log("Stop");
                break;
            case 412: // Rewind
                video.currentTime = Math.max(video.currentTime - 10, 0);
                console.log("Rewind -10s");
                break;
            case 417: // Fast Forward
                video.currentTime = Math.min(video.currentTime + 10, video.duration);
                console.log("Forward +10s");
                break;
            case 10071: // Info
                console.log("Info");
                break;
            case 10190: // Tools/Menu
                console.log("Tools/Menu");
                break;
            case 10256: // Subtitle
                console.log("Subtitle");
                break;
            case 10257: // Audio
                console.log("Audio");
                break;
            default:
                console.log("Tecla não mapeada: " + e.keyCode);
        }
    });
                            }

async function Conteudo() {
    const logo = document.getElementById('logo')
    const boxLogo = document.getElementById('box_logo')
    const boxMenu = document.getElementById('box_menu')
    const info = document.getElementById('conteudo')
    logo.style.display = 'flex'
    try {
        categoriaCanais = await carregarCategoria()
        categoriaCanais = dados.categoriaCanais
        canais = dados.canais
    } catch (err) {
        console.error('Erro: ', err)
        console.log('retorno: ' + categoriaCanais)
    }
    await carregarCategoriaSeries()
    await carregarCategoriaFilmes()
    try {
        epg = await carregarEPG()
    } catch (err) {
        console.error('Erro: ', err)
        alert(err)
    }
    //iniciarControle(document.getElementById('player'))
    boxLogo.style.display = 'block'
    boxMenu.style.display = 'block'
    logo.classList.add('fade-out')
    mostrarCategoria()   
    setTimeout(() => {
        logo.style.display = 'none'
        info.innerHTML = ''
    }, 2000)   
}
    
Conteudo()

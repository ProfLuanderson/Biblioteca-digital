
// ==========================================
// BIBLIOTECA DIGITAL DO PROFESSOR
// Integração com Supabase
// Navegação: Disciplinas -> Módulos -> Aulas
// Pesquisa global: Disciplinas, Módulos e Aulas
// ==========================================

const SUPABASE_URL = "https://ilmpunhtebhytfmxsbcc.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_st36ERhwYCyvv-kB_XMn7w_qsRGvDEo";

// Elementos da página
const listaDisciplinas = document.getElementById("listaDisciplinas");
const campoPesquisa = document.getElementById("campoPesquisa");

// Verifica os elementos necessários
if (!listaDisciplinas) {
    console.error("Elemento listaDisciplinas não encontrado.");

} else if (!window.supabase) {

    listaDisciplinas.textContent =
        "Não foi possível carregar a conexão com o banco de dados.";

    console.error("Biblioteca Supabase não encontrada.");

} else {

    const supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );

    window.supabaseClient = supabaseClient;

    // Estados da navegação
    let disciplinas = [];
    let disciplinaAtual = null;
    let moduloAtual = null;
    let aulaAtual = null;

    // Conteúdos utilizados na pesquisa
    let modulosPesquisa = [];
    let aulasPesquisa = [];

    // ==========================================
    // ÁREA DE NAVEGAÇÃO
    // ==========================================

    const navegacao = document.createElement("div");
    navegacao.className = "navegacao-biblioteca";
    navegacao.style.display = "none";

    const botaoVoltar = document.createElement("button");
botaoVoltar.type = "button";
botaoVoltar.className = "botao-voltar";
botaoVoltar.textContent = "← Voltar às disciplinas";

    const tituloNavegacao = document.createElement("h2");
    const descricaoNavegacao = document.createElement("p");

    navegacao.append(
        botaoVoltar,
        tituloNavegacao,
        descricaoNavegacao
    );

    listaDisciplinas.parentElement.insertBefore(
        navegacao,
        listaDisciplinas
    );

    // ==========================================
    // FUNÇÕES AUXILIARES
    // ==========================================

    function obterIcone(nome) {

        const icones = {
            "Biologia": "🧬",
            "Ciências": "🔬",
            "Educação Física": "⚽",
            "Gestão de Pessoas": "👥"
        };

        return icones[nome] || "📚";
    }

    function normalizarTexto(texto) {

        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();
    }

    function criarCartao(iconeTexto, tituloTexto, descricaoTexto) {

        const cartao = document.createElement("article");
        cartao.className = "cartao-disciplina";

        const icone = document.createElement("div");
        icone.className = "icone-disciplina";
        icone.textContent = iconeTexto;

        const titulo = document.createElement("h3");
        titulo.textContent = tituloTexto;

        const descricao = document.createElement("p");
        descricao.textContent = descricaoTexto;

        cartao.append(icone, titulo, descricao);

        return cartao;
    }

    function atualizarCabecalho(titulo, descricao, textoBotao) {

        navegacao.style.display = "block";

        tituloNavegacao.textContent = titulo;
        descricaoNavegacao.textContent = descricao;
        botaoVoltar.textContent = textoBotao;

        if (campoPesquisa) {
            campoPesquisa.style.display = "none";
        }
    }

    // ==========================================
    // ETAPA 1 - DISCIPLINAS
    // ==========================================

    function exibirDisciplinas(lista) {

        listaDisciplinas.replaceChildren();

        if (lista.length === 0) {

            listaDisciplinas.textContent =
                "Nenhuma disciplina encontrada.";

            return;
        }

        lista.forEach(disciplina => {

            const cartao = criarCartao(
                obterIcone(disciplina.nome),
                disciplina.nome,
                disciplina.descricao ||
                disciplina["descrição"] ||
                "Explore os módulos e materiais desta disciplina."
            );
// Imagem de capa da disciplina
const urlImagem =
    disciplina.url_da_imagem || disciplina.imagem_url;

if (urlImagem) {
    const imagem = document.createElement("img");

    imagem.src = urlImagem;
    imagem.alt = disciplina.nome;
    imagem.className = "imagem-disciplina";
    imagem.loading = "lazy";

    imagem.onerror = () => imagem.remove();

    cartao.prepend(imagem);
}
            cartao.style.cursor = "pointer";

            cartao.addEventListener("click", () => {
                abrirDisciplina(disciplina);
            });

            listaDisciplinas.appendChild(cartao);

        });
    }

    async function abrirDisciplina(disciplina) {

        disciplinaAtual = disciplina;
        moduloAtual = null;
        aulaAtual = null;

        atualizarCabecalho(
            disciplina.nome,
            "Selecione um módulo para explorar os conteúdos.",
            "← Voltar às disciplinas"
        );

        listaDisciplinas.textContent = "Carregando módulos...";

        try {

            const { data, error } = await supabaseClient
                .from("modulos")
                .select("*")
                .eq("disciplina_id", disciplina.id)
                .eq("publicado", true)
                .order("ordem", { ascending: true });

            if (error) throw error;

            exibirModulos(data || []);

        } catch (erro) {

            console.error("Erro ao carregar módulos:", erro);

            listaDisciplinas.textContent =
                "Não foi possível carregar os módulos.";

        }
    }

    // ==========================================
    // ETAPA 2 - MÓDULOS
    // ==========================================

    function exibirModulos(lista) {

        listaDisciplinas.replaceChildren();

        if (lista.length === 0) {

            listaDisciplinas.textContent =
                "Ainda não existem módulos publicados nesta disciplina.";

            return;
        }

        lista.forEach(modulo => {

            const cartao = criarCartao(
                "📚",
                modulo.titulo,
                modulo.descricao ||
                "Clique para visualizar as aulas deste módulo."
            );

            // Imagem de capa do módulo
            if (modulo.imagem_url) {

                const imagem = document.createElement("img");

                imagem.src = modulo.imagem_url;
                imagem.alt = modulo.titulo;
                imagem.className = "imagem-modulo";
                imagem.loading = "lazy";

                imagem.onerror = () => {
                    console.error(
                        "Não foi possível carregar a imagem:",
                        modulo.imagem_url
                    );

                    imagem.remove();
                };

                cartao.prepend(imagem);
            }

            cartao.style.cursor = "pointer";

            cartao.addEventListener("click", () => {
                abrirModulo(modulo);
            });

            listaDisciplinas.appendChild(cartao);

        });
    }

    // Abre um módulo e carrega suas aulas
    async function abrirModulo(modulo) {

        moduloAtual = modulo;
        aulaAtual = null;

        atualizarCabecalho(
            modulo.titulo,
            "Aulas disponíveis neste módulo.",
            "← Voltar aos módulos"
        );

        listaDisciplinas.textContent = "Carregando aulas...";

        try {

            const { data, error } = await supabaseClient
                .from("aulas")
                .select("*")
                .eq("modulo_id", modulo.id)
                .eq("publicado", true)
                .order("ordem", { ascending: true });

            if (error) throw error;

            exibirAulas(data || []);

        } catch (erro) {

            console.error("Erro ao carregar aulas:", erro);

            listaDisciplinas.textContent =
                "Não foi possível carregar as aulas. Verifique as permissões da tabela no Supabase.";

        }
    }


  
// ==========================================
// ETAPA 3 - AULAS
// ==========================================

function exibirAulas(lista) {

    listaDisciplinas.replaceChildren();

    if (lista.length === 0) {

        listaDisciplinas.textContent =
            "Ainda não existem aulas publicadas neste módulo.";

        return;
    }

    lista.forEach(aula => {

        const cartao = criarCartao(
            "📖",
            aula.titulo,
            aula.resumo || "Clique para ler esta aula."
        );

        cartao.classList.add("cartao-livro");

        const icone = cartao.querySelector(".icone-disciplina");

        // Adiciona a imagem de capa da aula
        if (aula.capa_url) {

            const imagem = document.createElement("img");

            imagem.src = aula.capa_url;
            imagem.alt = aula.titulo;
            imagem.className = "imagem-capa-livro";
            imagem.loading = "lazy";

            imagem.onerror = () => imagem.remove();

            cartao.prepend(imagem);

            // Esconde o emoji quando existe imagem
            if (icone) {
                icone.style.display = "none";
            }

        } else if (icone) {

            icone.textContent = "📖";

        }

        cartao.style.cursor = "pointer";

        cartao.addEventListener("click", () => {
            abrirAula(aula);
        });

        listaDisciplinas.appendChild(cartao);

    });
}

    
    // ==========================================
    // ETAPA 4 - LEITURA DA AULA
    // ==========================================

    async function abrirAula(aula) {

        aulaAtual = aula;

        atualizarCabecalho(
            moduloAtual.titulo,
            "Você está visualizando uma aula deste módulo.",
            "← Voltar às aulas"
        );

        listaDisciplinas.replaceChildren();

        const artigo = document.createElement("article");
        artigo.className = "conteudo-aula";

        const titulo = document.createElement("h2");
        titulo.textContent = aula.titulo;

        const resumo = document.createElement("p");
        resumo.className = "resumo-aula";
        resumo.textContent = aula.resumo || "";

        const conteudo = document.createElement("div");
        conteudo.className = "texto-aula";
        conteudo.textContent =
            aula.conteudo || "Esta aula ainda não possui conteúdo.";

        conteudo.style.whiteSpace = "pre-wrap";
        conteudo.style.lineHeight = "1.8";

        artigo.append(titulo);

        if (aula.resumo) {
            artigo.appendChild(resumo);
        }

        artigo.appendChild(conteudo);

        // Seção de materiais da aula
        const secaoMateriais = document.createElement("section");
        secaoMateriais.className = "materiais-aula";

        const tituloMateriais = document.createElement("h3");
        tituloMateriais.textContent = "Materiais desta aula";

        const listaMateriais = document.createElement("div");
        listaMateriais.textContent = "Carregando materiais...";

        secaoMateriais.append(tituloMateriais, listaMateriais);
        artigo.appendChild(secaoMateriais);

        listaDisciplinas.appendChild(artigo);

        try {

            const { data: materiais, error } = await supabaseClient
                .from("materiais")
                .select("id, titulo, descricao, caminho_arquivo, caminho_capa, permitir_download")
                .eq("aula_id", aula.id)
                .eq("publicado", true)
                .order("ordem", { ascending: true });

            if (error) throw error;

            listaMateriais.replaceChildren();

            if (!materiais || materiais.length === 0) {

                listaMateriais.textContent =
                    "Ainda não existem materiais publicados nesta aula.";

                return;
            }

            for (const material of materiais) {

                const { data, error: erroArquivo } = await supabaseClient
                    .storage
                    .from("Biblioteca")
                    .createSignedUrl(material.caminho_arquivo, 3600);

                if (erroArquivo) {

                    console.error("Erro ao gerar link:", erroArquivo);
                    continue;
                }

                const urlVisualizacao = data.signedUrl;

                const item = document.createElement("div");
                item.className = "material-item";

             
// Área padronizada da capa do material
const areaCapa = document.createElement("div");
areaCapa.className = "capa-material";

if (material.caminho_capa) {

    const { data: capaPublica } = supabaseClient
        .storage
        .from("capas")
        .getPublicUrl(material.caminho_capa);

    const imagemCapa = document.createElement("img");

    imagemCapa.src = capaPublica.publicUrl;
    imagemCapa.alt = "Capa do material: " + material.titulo;
    imagemCapa.className = "imagem-capa-material";
    imagemCapa.loading = "lazy";

    imagemCapa.onerror = () => {
        areaCapa.replaceChildren();

        const aviso = document.createElement("span");
        aviso.className = "capa-sem-imagem";
        aviso.textContent = "Prévia indisponível";

        areaCapa.appendChild(aviso);
    };

    areaCapa.appendChild(imagemCapa);

} else {

    const aviso = document.createElement("span");
    aviso.className = "capa-sem-imagem";
    aviso.textContent = "Prévia não disponível";

    areaCapa.appendChild(aviso);
}

const seloPdf = document.createElement("span");
seloPdf.className = "selo-pdf";
seloPdf.textContent = "PDF";
areaCapa.appendChild(seloPdf);

item.appendChild(areaCapa);


                const nome = document.createElement("h4");
                nome.textContent = material.titulo;

                item.appendChild(nome);

                if (material.descricao) {

                    const descricao = document.createElement("p");
                    descricao.textContent = material.descricao;

                    item.appendChild(descricao);
                }

                // Ações do material, agrupadas com hierarquia visual
                const acoes = document.createElement("div");
                acoes.className = "material-acoes";
                item.appendChild(acoes);

                // Botão para visualizar
                const visualizar = document.createElement("a");
                visualizar.href = urlVisualizacao;
                visualizar.target = "_blank";
                visualizar.rel = "noopener noreferrer";
                visualizar.textContent = "Visualizar";
                visualizar.className = "botao";

                acoes.appendChild(visualizar);

                // Botão para copiar link
                const copiar = document.createElement("button");
                copiar.type = "button";
                copiar.textContent = "Copiar link";
                copiar.className = "botao";

                copiar.addEventListener("click", async () => {

                    try {

                        await navigator.clipboard.writeText(urlVisualizacao);
                        copiar.textContent = "Link copiado!";

                    } catch (erro) {

                        alert("Não foi possível copiar o link neste navegador.");

                    }
                });

                acoes.appendChild(copiar);

                // Botão de download, somente se permitido
                if (material.permitir_download) {

                    const {
                        data: arquivoDownload,
                        error: erroDownload
                    } = await supabaseClient.storage
                        .from("Biblioteca")
                        .createSignedUrl(
                            material.caminho_arquivo,
                            3600,
                            { download: true }
                        );

                    if (!erroDownload) {

                        const baixar = document.createElement("a");

                        baixar.href = arquivoDownload.signedUrl;
                        baixar.textContent = "↓ Baixar PDF";
                        baixar.className = "botao botao-primario";
                        baixar.setAttribute("download", "");

                        acoes.prepend(baixar);
                    }
                }

                listaMateriais.appendChild(item);
            }

            if (!listaMateriais.children.length) {

                listaMateriais.textContent =
                    "Não foi possível carregar os arquivos publicados.";
            }

        } catch (erro) {

            console.error("Erro ao carregar materiais:", erro);

            listaMateriais.textContent =
                "Não foi possível carregar os materiais desta aula.";
        }
    }

    // ==========================================
    // BOTÃO VOLTAR
    // ==========================================

    function voltar() {

        if (aulaAtual) {

            aulaAtual = null;

            abrirModulo(moduloAtual);

            return;
        }

        if (moduloAtual) {

            moduloAtual = null;

            abrirDisciplina(disciplinaAtual);

            return;
        }

        if (disciplinaAtual) {

            disciplinaAtual = null;

            navegacao.style.display = "none";

            if (campoPesquisa) {
                campoPesquisa.style.display = "";
                campoPesquisa.value = "";
            }

            exibirDisciplinas(disciplinas);
        }
    }

    botaoVoltar.addEventListener("click", voltar);

    // ==========================================
    // PESQUISA GLOBAL
    // ==========================================

    if (campoPesquisa) {

        campoPesquisa.addEventListener("input", () => {

            // Não pesquisa enquanto estiver dentro de uma disciplina
            if (disciplinaAtual) return;

            const pesquisa = normalizarTexto(campoPesquisa.value);

            // Campo vazio: mostra novamente as disciplinas
            if (!pesquisa) {

                exibirDisciplinas(disciplinas);

                return;
            }

            const resultados = [];

            // Pesquisa nas disciplinas
            disciplinas.forEach(disciplina => {

                const nome = normalizarTexto(disciplina.nome);

                const descricao = normalizarTexto(
                    disciplina.descricao || disciplina["descrição"]
                );

                if (
                    nome.includes(pesquisa) ||
                    descricao.includes(pesquisa)
                ) {

                    resultados.push({

                        tipo: "Disciplina",
                        titulo: disciplina.nome,

                        descricao:
                            disciplina.descricao ||
                            disciplina["descrição"] ||
                            "",

                        abrir: () => abrirDisciplina(disciplina)

                    });
                }
            });

            // Pesquisa nos módulos
            modulosPesquisa.forEach(modulo => {

                const nome = normalizarTexto(modulo.titulo);
                const descricao = normalizarTexto(modulo.descricao);

                if (
                    nome.includes(pesquisa) ||
                    descricao.includes(pesquisa)
                ) {

                    const disciplina = disciplinas.find(
                        d => d.id === modulo.disciplina_id
                    );

                    if (disciplina) {

                        resultados.push({

                            tipo: "Módulo",
                            titulo: modulo.titulo,
                            descricao: modulo.descricao || "",

                            abrir: async () => {

                                await abrirDisciplina(disciplina);
                                await abrirModulo(modulo);

                            }

                        });
                    }
                }
            });

            // Pesquisa nas aulas
            aulasPesquisa.forEach(aula => {

                const titulo = normalizarTexto(aula.titulo);
                const resumo = normalizarTexto(aula.resumo);
                const conteudo = normalizarTexto(aula.conteudo);

                if (
                    titulo.includes(pesquisa) ||
                    resumo.includes(pesquisa) ||
                    conteudo.includes(pesquisa)
                ) {

                    const modulo = modulosPesquisa.find(
                        m => m.id === aula.modulo_id
                    );

                    const disciplina = modulo
                        ? disciplinas.find(
                            d => d.id === modulo.disciplina_id
                        )
                        : null;

                    if (modulo && disciplina) {

                        resultados.push({

                            tipo: "Aula",
                            titulo: aula.titulo,
                            descricao: aula.resumo || "",

                            abrir: async () => {

                                await abrirDisciplina(disciplina);
                                await abrirModulo(modulo);
                                await abrirAula(aula);

                            }

                        });
                    }
                }
            });

          
            
            // Exibe os resultados encontrados
            listaDisciplinas.replaceChildren();

            if (resultados.length === 0) {
                listaDisciplinas.textContent =
                    "Nenhum resultado encontrado.";
                return;
            }

            resultados.forEach(resultado => {

                const item = criarCartao(
                    "🔎",
                    resultado.titulo,
                    resultado.descricao ||
                    "Clique para acessar este conteúdo."
                );

                item.classList.add("resultado-pesquisa");

                const tipo = document.createElement("small");
                tipo.className = "tipo-resultado";
                tipo.textContent = resultado.tipo;

                const titulo = item.querySelector("h3");
                item.insertBefore(tipo, titulo);

                item.style.cursor = "pointer";

                item.addEventListener("click", () => {
                    resultado.abrir();
                });

                listaDisciplinas.appendChild(item);
            });

        }); // Fecha o evento de pesquisa

    } // Fecha o if (campoPesquisa)


    // ==========================================
    // CARREGAMENTO INICIAL
    // ==========================================

    async function carregarDisciplinas() {

        listaDisciplinas.textContent = "Carregando disciplinas...";

        try {

            const {
                data: dadosDisciplinas,
                error: erroDisciplinas
            } = await supabaseClient
                .from("disciplinas")
                .select("*")
                .eq("publicada", true)
                .order("ordem", { ascending: true });

            if (erroDisciplinas) throw erroDisciplinas;

            disciplinas = dadosDisciplinas || [];

            const {
                data: dadosModulos,
                error: erroModulos
            } = await supabaseClient
                .from("modulos")
                .select("*")
                .eq("publicado", true);

            if (erroModulos) throw erroModulos;

            modulosPesquisa = dadosModulos || [];

            const {
                data: dadosAulas,
                error: erroAulas
            } = await supabaseClient
                .from("aulas")
                .select("*")
                .eq("publicado", true);

            if (erroAulas) throw erroAulas;

            aulasPesquisa = dadosAulas || [];

            exibirDisciplinas(disciplinas);

            console.log("Disciplinas carregadas:", disciplinas);
            console.log("Módulos carregados para pesquisa:", modulosPesquisa);
            console.log("Aulas carregadas para pesquisa:", aulasPesquisa);

        } catch (erro) {

            console.error(
                "Erro ao carregar conteúdos para pesquisa:",
                erro
            );

            listaDisciplinas.textContent =
                "Não foi possível carregar os conteúdos. Tente novamente.";
        }
    }

    // Inicia o carregamento do site
    carregarDisciplinas();

}


// ==========================================
// BIBLIOTECA DIGITAL DO PROFESSOR
// Integração com Supabase
// Navegação: Disciplinas -> Módulos
// ==========================================

const SUPABASE_URL = "https://ilmpunhtebhytfmxsbcc.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_st36ERhwYCyvv-kB_XMn7w_qsRGvDEo";

// Elementos da página
const listaDisciplinas = document.getElementById("listaDisciplinas");
const campoPesquisa = document.getElementById("campoPesquisa");

// Verifica a biblioteca do Supabase
if (!window.supabase) {

    listaDisciplinas.textContent =
        "Não foi possível carregar a conexão com o banco de dados.";

    console.error("Biblioteca Supabase não encontrada.");

} else {

    // Inicializa a conexão
    const supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );

    window.supabaseClient = supabaseClient;

    let disciplinas = [];

    // Estado atual da navegação
    let disciplinaAtual = null;

    // Área de navegação
    const navegacao = document.createElement("div");
    navegacao.className = "navegacao-biblioteca";
    navegacao.style.display = "none";

    navegacao.innerHTML = `
        <button type="button" id="botaoVoltar">
            ← Voltar às disciplinas
        </button>
        <h2 id="tituloNavegacao"></h2>
        <p id="descricaoNavegacao"></p>
    `;

    listaDisciplinas.parentElement.insertBefore(
        navegacao,
        listaDisciplinas
    );

    const botaoVoltar = document.getElementById("botaoVoltar");
    const tituloNavegacao = document.getElementById("tituloNavegacao");
    const descricaoNavegacao = document.getElementById("descricaoNavegacao");

    // Ícones das disciplinas
    function obterIcone(nome) {

        const icones = {
            "Biologia": "🧬",
            "Ciências": "🔬",
            "Educação Física": "⚽",
            "Gestão de Pessoas": "👥"
        };

        return icones[nome] || "📚";
    }

    // Normaliza textos para pesquisa
    function normalizarTexto(texto) {

        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();
    }

    // Cria cartões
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

    // Exibe disciplinas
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

            cartao.style.cursor = "pointer";
            cartao.setAttribute("role", "button");
            cartao.setAttribute("tabindex", "0");

            cartao.addEventListener("click", () => {
                abrirDisciplina(disciplina);
            });

            cartao.addEventListener("keydown", evento => {

                if (evento.key === "Enter" || evento.key === " ") {
                    evento.preventDefault();
                    abrirDisciplina(disciplina);
                }

            });

            listaDisciplinas.appendChild(cartao);
        });
    }

    // Abre uma disciplina e carrega seus módulos
    async function abrirDisciplina(disciplina) {

        disciplinaAtual = disciplina;

        navegacao.style.display = "block";

        tituloNavegacao.textContent = disciplina.nome;

        descricaoNavegacao.textContent =
            "Selecione um módulo para explorar os conteúdos.";

        if (campoPesquisa) {
            campoPesquisa.style.display = "none";
        }

        listaDisciplinas.textContent = "Carregando módulos...";

        try {

            const { data, error } = await supabaseClient
                .from("modulos")
                .select("*")
                .eq("disciplina_id", disciplina.id)
                .eq("publicado", true)
                .order("ordem", { ascending: true });

            if (error) {
                throw error;
            }

            exibirModulos(data || []);

            console.log(
                "Módulos carregados:",
                data
            );

        } catch (erro) {

            console.error("Erro ao carregar módulos:", erro);

            listaDisciplinas.textContent =
                "Não foi possível carregar os módulos. Verifique as permissões da tabela no Supabase.";

        }
    }

    // Exibe módulos da disciplina selecionada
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
                "Acesse os conteúdos deste módulo."
            );

            listaDisciplinas.appendChild(cartao);

        });
    }

    // Volta para a lista de disciplinas
    function voltarDisciplinas() {

        disciplinaAtual = null;

        navegacao.style.display = "none";

        if (campoPesquisa) {
            campoPesquisa.style.display = "";
            campoPesquisa.value = "";
        }

        exibirDisciplinas(disciplinas);
    }

    botaoVoltar.addEventListener("click", voltarDisciplinas);

    // Carrega disciplinas do Supabase
    async function carregarDisciplinas() {

        listaDisciplinas.textContent =
            "Carregando disciplinas...";

        try {

            const { data, error } = await supabaseClient
                .from("disciplinas")
                .select("*")
                .eq("publicada", true)
                .order("ordem", { ascending: true });

            if (error) {
                throw error;
            }

            disciplinas = data || [];

            exibirDisciplinas(disciplinas);

            console.log("Disciplinas carregadas:", disciplinas);

        } catch (erro) {

            console.error("Erro ao carregar disciplinas:", erro);

            listaDisciplinas.textContent =
                "Não foi possível carregar as disciplinas. Verifique a conexão e as permissões.";

        }
    }

    // Pesquisa de disciplinas
    if (campoPesquisa) {

        campoPesquisa.addEventListener("input", () => {

            if (disciplinaAtual) return;

            const pesquisa = normalizarTexto(campoPesquisa.value);

            const resultado = disciplinas.filter(disciplina => {

                const nome = normalizarTexto(disciplina.nome);

                const descricao = normalizarTexto(
                    disciplina.descricao ||
                    disciplina["descrição"]
                );

                return nome.includes(pesquisa) ||
                    descricao.includes(pesquisa);

            });

            exibirDisciplinas(resultado);

        });
    }

    // Inicializa
    carregarDisciplinas();

}

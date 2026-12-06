
// ==========================================
// BIBLIOTECA DIGITAL DO PROFESSOR
// Integração com Supabase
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

    // Armazena as disciplinas carregadas
    let disciplinas = [];

    // Ícones para cada disciplina
    function obterIcone(nome) {
        const icones = {
            "Biologia": "🧬",
            "Ciências": "🔬",
            "Educação Física": "⚽",
            "Gestão de Pessoas": "👥"
        };

        return icones[nome] || "📚";
    }

    // Normaliza textos para facilitar a pesquisa
    function normalizarTexto(texto) {
        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();
    }

    // Cria os cartões das disciplinas
    function exibirDisciplinas(lista) {

        listaDisciplinas.replaceChildren();

        if (lista.length === 0) {
            listaDisciplinas.textContent =
                "Nenhuma disciplina encontrada.";

            return;
        }

        lista.forEach(disciplina => {

            const cartao = document.createElement("article");
            cartao.className = "cartao-disciplina";

            const icone = document.createElement("div");
            icone.className = "icone-disciplina";
            icone.textContent = obterIcone(disciplina.nome);

            const titulo = document.createElement("h3");
            titulo.textContent = disciplina.nome;

            const descricao = document.createElement("p");
            descricao.textContent =
                disciplina.descricao ||
                disciplina["descrição"] ||
                "Explore as aulas e materiais desta disciplina.";

            cartao.append(icone, titulo, descricao);

            listaDisciplinas.appendChild(cartao);
        });
    }

    // Busca as disciplinas no Supabase
    async function carregarDisciplinas() {

        listaDisciplinas.textContent =
            "Carregando disciplinas...";

        try {

            const { data, error } = await supabaseClient
                .from("disciplinas")
                .select("*")
                .eq("publicado", true)
                .order("ordem", { ascending: true });

            if (error) {
                throw error;
            }

            disciplinas = data || [];

            exibirDisciplinas(disciplinas);

            console.log(
                "Disciplinas carregadas:",
                disciplinas
            );

        } catch (erro) {

            console.error(
                "Erro ao carregar disciplinas:",
                erro
            );

            listaDisciplinas.textContent =
                "Não foi possível carregar as disciplinas. Verifique a conexão e as permissões de acesso.";

        }
    }

    // Pesquisa de disciplinas
    if (campoPesquisa) {

        campoPesquisa.addEventListener("input", () => {

            const pesquisa = normalizarTexto(
                campoPesquisa.value
            );

            const resultado = disciplinas.filter(disciplina => {

                const nome = normalizarTexto(disciplina.nome);

                const descricao = normalizarTexto(
                    disciplina.descricao ||
                    disciplina["descrição"]
                );

                return (
                    nome.includes(pesquisa) ||
                    descricao.includes(pesquisa)
                );

            });

            exibirDisciplinas(resultado);

        });

    }

    // Inicializa o site
    carregarDisciplinas();

}


const SUPABASE_URL = "https://ilmpunhtebhytfmxsbcc.supabase.co";

// Mantenha aqui sua chave pública sb_publishable_
const SUPABASE_KEY = "sb_publishable_st36ERhwYCyvv-kB_XMn7w_qsRGvDEo";

const supabaseAdmin = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// Elementos de autenticação
const formLogin = document.getElementById("formLogin");
const loginAdmin = document.getElementById("loginAdmin");
const dashboardAdmin = document.getElementById("dashboardAdmin");
const mensagemLogin = document.getElementById("mensagemLogin");
const btnSair = document.getElementById("btnSair");

// Elementos de gerenciamento de disciplinas
const gerenciarDisciplinas = document.getElementById("gerenciarDisciplinas");
const btnGerenciarDisciplinas = document.getElementById("btnGerenciarDisciplinas");
const btnVoltarDashboard = document.getElementById("btnVoltarDashboard");
const btnNovaDisciplina = document.getElementById("btnNovaDisciplina");

const formularioDisciplina = document.getElementById("formularioDisciplina");
const formDisciplina = document.getElementById("formDisciplina");
const listaDisciplinasAdmin = document.getElementById("listaDisciplinasAdmin");
const mensagemDisciplina = document.getElementById("mensagemDisciplina");
// Elementos de gerenciamento de módulos
const gerenciarModulos = document.getElementById("gerenciarModulos");
const btnGerenciarModulos = document.getElementById("btnGerenciarModulos");
const btnVoltarModulos = document.getElementById("btnVoltarModulos");

const formularioModulo = document.getElementById("formularioModulo");
const formModulo = document.getElementById("formModulo");
const listaModulosAdmin = document.getElementById("listaModulosAdmin");
const mensagemModulo = document.getElementById("mensagemModulo");

// Verifica se o usuário é administrador
function verificarAdministrador(user) {
  return user?.app_metadata?.role === "admin";
}

// Mostra o painel
function mostrarPainel() {
  loginAdmin.style.display = "none";
  dashboardAdmin.style.display = "block";
  gerenciarDisciplinas.style.display = "none";
  gerenciarModulos.style.display = "none";
}

// Mostra o login
function mostrarLogin() {
  dashboardAdmin.style.display = "none";
  gerenciarDisciplinas.style.display = "none";
  gerenciarModulos.style.display = "none";

  formularioDisciplina.style.display = "none";
  formularioModulo.style.display = "none";

  loginAdmin.style.display = "block";
}

// Verifica a sessão atual
async function verificarSessao() {
  const { data, error } = await supabaseAdmin.auth.getUser();

  if (error || !data.user || !verificarAdministrador(data.user)) {
    await supabaseAdmin.auth.signOut();
    mostrarLogin();
    return;
  }

  mostrarPainel();
}

// Realiza o login
formLogin.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("emailAdmin").value.trim();
  const senha = document.getElementById("senhaAdmin").value;

  mensagemLogin.textContent = "Verificando acesso...";

  const { data, error } = await supabaseAdmin.auth.signInWithPassword({
    email,
    password: senha
  });

  if (error) {
    mensagemLogin.textContent = "E-mail ou senha incorretos.";
    return;
  }

  if (!verificarAdministrador(data.user)) {
    await supabaseAdmin.auth.signOut();
    mensagemLogin.textContent = "Esta conta não possui permissão administrativa.";
    return;
  }

  mensagemLogin.textContent = "";
  mostrarPainel();
  formLogin.reset();
});

// Encerra a sessão
btnSair.addEventListener("click", async () => {
  await supabaseAdmin.auth.signOut();
  mostrarLogin();
  mensagemLogin.textContent = "Sessão encerrada.";
});

// Abre o gerenciamento de disciplinas
btnGerenciarDisciplinas.addEventListener("click", async () => {
  dashboardAdmin.style.display = "none";
  gerenciarDisciplinas.style.display = "block";
  await carregarDisciplinas();
});

// Volta ao painel principal
btnVoltarDashboard.addEventListener("click", () => {
  gerenciarDisciplinas.style.display = "none";
  dashboardAdmin.style.display = "block";
  formularioDisciplina.style.display = "none";
});
// Abre o gerenciamento de módulos
btnGerenciarModulos.addEventListener("click", async () => {
  dashboardAdmin.style.display = "none";
  gerenciarModulos.style.display = "block";
  await carregarModulos();
});

// Volta do gerenciamento de módulos ao painel
btnVoltarModulos.addEventListener("click", () => {
  gerenciarModulos.style.display = "none";
  dashboardAdmin.style.display = "block";
  formularioModulo.style.display = "none";
});
// Prepara formulário para nova disciplina
btnNovaDisciplina.addEventListener("click", () => {
  formDisciplina.reset();

  document.getElementById("disciplinaId").value = "";
  document.getElementById("ordemDisciplina").value = "0";
  document.getElementById("publicadaDisciplina").checked = true;
  document.getElementById("previewImagemDisciplina").innerHTML = "";

  document.getElementById("tituloFormularioDisciplina").textContent =
    "Cadastrar disciplina";

  mensagemDisciplina.textContent = "";
  formularioDisciplina.style.display = "block";
});

// Cancela formulário
document.getElementById("btnCancelarDisciplina").addEventListener("click", () => {
  formularioDisciplina.style.display = "none";
  formDisciplina.reset();
  mensagemDisciplina.textContent = "";
});

// Protege textos exibidos na página
function escaparHTML(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, (caractere) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[caractere]);
}

// Carrega disciplinas do Supabase
async function carregarDisciplinas() {
  listaDisciplinasAdmin.innerHTML = "<p>Carregando disciplinas...</p>";

  const { data, error } = await supabaseAdmin
    .from("disciplinas")
    .select('id, nome, "descricao", imagem_url, ordem, publicada')
    .order("ordem", { ascending: true });

  if (error) {
    listaDisciplinasAdmin.innerHTML =
      "<p>Erro ao carregar disciplinas: " + escaparHTML(error.message) + "</p>";
    return;
  }

  if (!data || data.length === 0) {
    listaDisciplinasAdmin.innerHTML = "<p>Nenhuma disciplina cadastrada.</p>";
    return;
  }

  listaDisciplinasAdmin.innerHTML = data.map((disciplina) => {
    const imagem = disciplina.imagem_url
      ? `<img src="${escaparHTML(disciplina.imagem_url)}"
          alt="${escaparHTML(disciplina.nome)}"
          style="width:100px;height:70px;object-fit:cover;border-radius:8px;">`
      : "<p>Sem capa</p>";

    return `
      <div class="admin-item">
        ${imagem}
        <div>
          <h3>${escaparHTML(disciplina.nome)}</h3>
          <p>${escaparHTML(disciplina.descricao || "Sem descricao")}</p>
          <p>Ordem: ${escaparHTML(disciplina.ordem)}</p>
          <p>Status: ${disciplina.publicada ? "Publicada" : "Não publicada"}</p>

          <button class="admin-button"
            data-acao="editar"
            data-id="${escaparHTML(disciplina.id)}">
            Editar
          </button>

          <button class="admin-button"
            data-acao="excluir"
            data-id="${escaparHTML(disciplina.id)}">
            Excluir
          </button>
        </div>
      </div>
    `;
  }).join("");
}

// Identifica os botões de editar e excluir
listaDisciplinasAdmin.addEventListener("click", async (event) => {
  const botao = event.target.closest("button[data-acao]");

  if (!botao) return;

  const id = botao.dataset.id;

  if (botao.dataset.acao === "editar") {
    await editarDisciplina(id);
  }

  if (botao.dataset.acao === "excluir") {
    await excluirDisciplina(id);
  }
});

// Edita disciplina
async function editarDisciplina(id) {
  const { data, error } = await supabaseAdmin
    .from("disciplinas")
    .select("id, nome, descricao, imagem_url, ordem, publicada")
    .eq("id", id)
    .single();

  if (error) {
    alert("Não foi possível carregar a disciplina.");
    return;
  }

  document.getElementById("disciplinaId").value = data.id;
  document.getElementById("nomeDisciplina").value = data.nome || "";
  document.getElementById("descricaoDisciplina").value =
    data.descricao || "";
  document.getElementById("ordemDisciplina").value = data.ordem ?? 0;
  document.getElementById("publicadaDisciplina").checked = data.publicada;

  document.getElementById("imagemDisciplina").value = "";

  document.getElementById("previewImagemDisciplina").innerHTML =
    data.imagem_url
      ? `<img src="${escaparHTML(data.imagem_url)}"
          alt="Capa atual"
          style="width:150px;border-radius:8px;">`
      : "";

  document.getElementById("tituloFormularioDisciplina").textContent =
    "Editar disciplina";

  mensagemDisciplina.textContent = "";
  formularioDisciplina.style.display = "block";

  formularioDisciplina.scrollIntoView({ behavior: "smooth" });
}

// Salva nova disciplina ou alterações
formDisciplina.addEventListener("submit", async (event) => {
  event.preventDefault();

  mensagemDisciplina.textContent = "Salvando disciplina...";

  const id = document.getElementById("disciplinaId").value;
  const nome = document.getElementById("nomeDisciplina").value.trim();
  const descricao = document.getElementById("descricaoDisciplina").value.trim();
  const ordem = Number(document.getElementById("ordemDisciplina").value) || 0;
  const publicada = document.getElementById("publicadaDisciplina").checked;
  const arquivo = document.getElementById("imagemDisciplina").files[0];

  let urlImagem = null;

  if (arquivo) {
    if (!arquivo.type.startsWith("image/")) {
      mensagemDisciplina.textContent = "Selecione um arquivo de imagem válido.";
      return;
    }

    if (arquivo.size > 5 * 1024 * 1024) {
      mensagemDisciplina.textContent = "A imagem deve ter no máximo 5 MB.";
      return;
    }

    const extensao = arquivo.name.split(".").pop().toLowerCase();
    const caminho = `${crypto.randomUUID()}.${extensao}`;

    const { error: erroUpload } = await supabaseAdmin.storage
      .from("capas")
      .upload(caminho, arquivo, { upsert: false });

    if (erroUpload) {
      mensagemDisciplina.textContent =
        "Erro ao enviar imagem: " + erroUpload.message;
      return;
    }

    const { data: imagemPublica } = supabaseAdmin.storage
      .from("capas")
      .getPublicUrl(caminho);

    urlImagem = imagemPublica.publicUrl;
  }

  const disciplina = {
  nome,
  descricao,
  ordem,
  publicada
};

  if (urlImagem) {
  disciplina.imagem_url = urlImagem;
}

  let resultado;

  if (id) {
    resultado = await supabaseAdmin
      .from("disciplinas")
      .update(disciplina)
      .eq("id", id);
  } else {
    resultado = await supabaseAdmin
      .from("disciplinas")
      .insert([disciplina]);
  }

  if (resultado.error) {
    mensagemDisciplina.textContent =
      "Erro ao salvar: " + resultado.error.message;
    return;
  }

  mensagemDisciplina.textContent = "Disciplina salva com sucesso!";

  formDisciplina.reset();
  document.getElementById("disciplinaId").value = "";
  document.getElementById("previewImagemDisciplina").innerHTML = "";
  formularioDisciplina.style.display = "none";

  await carregarDisciplinas();
});

// Exclui disciplina
async function excluirDisciplina(id) {
  const confirmar = confirm(
    "Tem certeza de que deseja excluir esta disciplina?"
  );

  if (!confirmar) return;

  const { error } = await supabaseAdmin
    .from("disciplinas")
    .delete()
    .eq("id", id);

  if (error) {
    alert("Erro ao excluir disciplina: " + error.message);
    return;
  }

  alert("Disciplina excluída com sucesso!");
  await carregarDisciplinas();
}

// Verifica se já existe uma sessão ativa
verificarSessao();

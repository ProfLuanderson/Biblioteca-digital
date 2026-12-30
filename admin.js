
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
const btnNovoModulo = document.getElementById("btnNovoModulo");
// Elementos de gerenciamento de aulas
const gerenciarAulas = document.getElementById("gerenciarAulas");
const btnGerenciarAulas = document.getElementById("btnGerenciarAulas");
const btnVoltarAulas = document.getElementById("btnVoltarAulas");
const btnNovaAula = document.getElementById("btnNovaAula");

const formularioAula = document.getElementById("formularioAula");
const formAula = document.getElementById("formAula");
const listaAulasAdmin = document.getElementById("listaAulasAdmin");
const mensagemAula = document.getElementById("mensagemAula");
// ==========================================
// COLAGEM DE IMAGENS COM CTRL + V
// ==========================================

const imagensColadas = {
  disciplina: null,
  modulo: null,
  aula: null
};

function configurarColagemImagem(tipo, idPreview, idInput) {
  const preview = document.getElementById(idPreview);
  const input = document.getElementById(idInput);

 console.log("Colagem:", tipo, {
  previewEncontrado: !!preview,
  inputEncontrado: !!input
});
if (!preview || !input) return;

  // Cria uma área independente da pré-visualização
  const zona = document.createElement("div");

  zona.className = "area-colar-imagem";
  zona.tabIndex = 0;
  zona.setAttribute("role", "button");

  zona.style.cssText = `
    border: 2px dashed #2563eb;
    background: #eff6ff;
    padding: 18px;
    margin: 12px 0;
    border-radius: 10px;
    text-align: center;
    cursor: pointer;
    color: #10243e;
    outline-offset: 3px;
  `;

  zona.innerHTML = `
    <strong>📋 Cole sua imagem aqui</strong>
    <p>Clique nesta área e pressione Ctrl + V</p>
  `;

  // Insere a área depois do campo de arquivo
 preview.insertAdjacentElement("beforebegin", zona);
  zona.addEventListener("click", () => {
    zona.focus();
  });

  zona.addEventListener("paste", (event) => {
    const itens = event.clipboardData?.items;

    if (!itens) return;

    for (const item of itens) {
      if (item.type.startsWith("image/")) {
        const arquivoOriginal = item.getAsFile();

        if (!arquivoOriginal) continue;

        event.preventDefault();

        if (arquivoOriginal.size > 5 * 1024 * 1024) {
          alert("A imagem deve ter no máximo 5 MB.");
          return;
        }

        const extensoes = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
          "image/gif": "gif"
        };

        const extensao =
          extensoes[arquivoOriginal.type] || "png";

        imagensColadas[tipo] = new File(
          [arquivoOriginal],
          `imagem-colada-${Date.now()}.${extensao}`,
          { type: arquivoOriginal.type }
        );

        input.value = "";

        const url = URL.createObjectURL(arquivoOriginal);

        preview.replaceChildren();

        const imagem = document.createElement("img");
        imagem.src = url;
        imagem.alt = "Imagem colada";
        imagem.style.cssText = `
          display: block;
          max-width: 220px;
          max-height: 180px;
          object-fit: contain;
          margin: 12px auto;
          border-radius: 10px;
        `;

        preview.appendChild(imagem);

        zona.innerHTML = `
          <strong>✓ Imagem colada com sucesso!</strong>
          <p>Clique aqui para colar outra imagem.</p>
        `;

        return;
      }
    }

    alert("Não foi encontrada uma imagem na área de transferência.");
  });

  input.addEventListener("change", () => {
    imagensColadas[tipo] = null;
  });
}

// Ativa a colagem nos três formulários

configurarColagemImagem(
  "disciplina",
  "previewImagemDisciplina",
  "imagemDisciplina"
);

configurarColagemImagem(
  "modulo",
  "previewImagemModulo",
  "imagemModulo"
);

configurarColagemImagem(
  "aula",
  "previewImagemAula",
  "imagemAula"
);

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
  gerenciarAulas.style.display = "none";
}

// Mostra o login
function mostrarLogin() {
  dashboardAdmin.style.display = "none";
  gerenciarDisciplinas.style.display = "none";
  gerenciarModulos.style.display = "none";
  gerenciarAulas.style.display = "none";

  formularioDisciplina.style.display = "none";
  formularioModulo.style.display = "none";
  formularioAula.style.display = "none";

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
// Abre o gerenciamento de aulas
btnGerenciarAulas.addEventListener("click", async () => {
  dashboardAdmin.style.display = "none";
  gerenciarAulas.style.display = "block";
  formularioAula.style.display = "none";

  await carregarAulas();
});

// Volta do gerenciamento de aulas ao painel
btnVoltarAulas.addEventListener("click", () => {
  gerenciarAulas.style.display = "none";
  dashboardAdmin.style.display = "block";
  formularioAula.style.display = "none";
});
// Prepara o formulário para cadastrar uma nova aula
btnNovaAula.addEventListener("click", async () => {
  formAula.reset();

  document.getElementById("aulaId").value = "";
  document.getElementById("ordemAula").value = "0";
  document.getElementById("publicadoAula").checked = true;
  document.getElementById("previewImagemAula").innerHTML = "";

  document.getElementById("tituloFormularioAula").textContent =
    "Cadastrar aula";

  mensagemAula.textContent = "";
  formularioAula.style.display = "block";

  await carregarModulosNoSelectAula();

  formularioAula.scrollIntoView({ behavior: "smooth" });
});

// Cancela o formulário de aulas
document.getElementById("btnCancelarAula").addEventListener("click", () => {
  formularioAula.style.display = "none";
  formAula.reset();
  mensagemAula.textContent = "";
  document.getElementById("previewImagemAula").innerHTML = "";
});

// Salva uma nova aula ou atualiza uma aula existente
formAula.addEventListener("submit", async (event) => {
  event.preventDefault();

  mensagemAula.textContent = "Salvando aula...";

  const id = document.getElementById("aulaId").value;
  const modulo_id = document.getElementById("moduloAula").value;
  const titulo = document.getElementById("tituloAula").value.trim();
  const resumo = document.getElementById("resumoAula").value.trim();
  const conteudo = document.getElementById("conteudoAula").value.trim();
  const ordem = Number(document.getElementById("ordemAula").value) || 0;
  const publicado = document.getElementById("publicadoAula").checked;
  const arquivo =
  imagensColadas.aula ||
  document.getElementById("imagemAula").files[0];

  const aula = {
    modulo_id,
    titulo,
    resumo,
    conteudo,
    ordem,
    publicado
  };

  // Verifica e envia a imagem de capa, caso exista
  if (arquivo) {
    if (!arquivo.type.startsWith("image/")) {
      mensagemAula.textContent = "Selecione um arquivo de imagem válido.";
      return;
    }

    if (arquivo.size > 5 * 1024 * 1024) {
      mensagemAula.textContent = "A imagem deve ter no máximo 5 MB.";
      return;
    }

    const extensao = arquivo.name.split(".").pop().toLowerCase();
    const caminho = `aula_${crypto.randomUUID()}.${extensao}`;

    const { error: erroUpload } = await supabaseAdmin.storage
      .from("capas")
      .upload(caminho, arquivo, { upsert: false });

    if (erroUpload) {
      mensagemAula.textContent =
        "Erro ao enviar imagem: " + erroUpload.message;
      return;
    }

    const { data: imagemPublica } = supabaseAdmin.storage
      .from("capas")
      .getPublicUrl(caminho);

    aula.capa_url = imagemPublica.publicUrl;
  }

  let resultado;

  if (id) {
    resultado = await supabaseAdmin
      .from("aulas")
      .update(aula)
      .eq("id", id);
  } else {
    resultado = await supabaseAdmin
      .from("aulas")
      .insert([aula]);
  }

  if (resultado.error) {
    mensagemAula.textContent =
      "Erro ao salvar aula: " + resultado.error.message;
    return;
  }

  alert("Aula salva com sucesso!");

  formAula.reset();
  document.getElementById("aulaId").value = "";
  document.getElementById("previewImagemAula").innerHTML = "";
  imagensColadas.aula = null;
  formularioAula.style.display = "none";

  await carregarAulas();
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
  const arquivo =
  imagensColadas.disciplina ||
  document.getElementById("imagemDisciplina").files[0];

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
  imagensColadas.disciplina = null;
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

// Carrega as disciplinas no campo de seleção dos módulos
async function carregarDisciplinasNoSelect() {
  const campo = document.getElementById("disciplinaModulo");

  campo.innerHTML = '<option value="">Carregando disciplinas...</option>';

  const { data, error } = await supabaseAdmin
    .from("disciplinas")
    .select("id, nome")
    .order("ordem", { ascending: true });

  if (error) {
    campo.innerHTML = '<option value="">Erro ao carregar disciplinas</option>';
    mensagemModulo.textContent = "Erro: " + error.message;
    return;
  }

  campo.innerHTML = '<option value="">Selecione uma disciplina</option>';

  data.forEach((disciplina) => {
    campo.innerHTML += `
      <option value="${escaparHTML(disciplina.id)}">
        ${escaparHTML(disciplina.nome)}
      </option>
    `;
  });
}

// Carrega os módulos cadastrados
async function carregarModulos() {
  listaModulosAdmin.innerHTML = "<p>Carregando módulos...</p>";

  const { data: modulos, error } = await supabaseAdmin
    .from("modulos")
    .select("id, disciplina_id, titulo, descricao, imagem_url, ordem, publicado")
    .order("ordem", { ascending: true });

  if (error) {
    listaModulosAdmin.innerHTML =
      "<p>Erro ao carregar módulos: " + escaparHTML(error.message) + "</p>";
    return;
  }

  const { data: disciplinas, error: erroDisciplinas } = await supabaseAdmin
    .from("disciplinas")
    .select("id, nome");

  if (erroDisciplinas) {
    listaModulosAdmin.innerHTML =
      "<p>Erro ao carregar disciplinas: " +
      escaparHTML(erroDisciplinas.message) + "</p>";
    return;
  }

  if (!modulos || modulos.length === 0) {
    listaModulosAdmin.innerHTML = "<p>Nenhum módulo cadastrado.</p>";
    return;
  }

  const nomesDisciplinas = {};

  disciplinas.forEach((disciplina) => {
    nomesDisciplinas[disciplina.id] = disciplina.nome;
  });

 listaModulosAdmin.innerHTML = modulos.map((modulo) => `
    <div class="admin-item">
      ${modulo.imagem_url ? `
        <img
          src="${escaparHTML(modulo.imagem_url)}"
          alt="${escaparHTML(modulo.titulo)}"
          style="width:120px;height:85px;object-fit:cover;border-radius:10px;margin-bottom:10px;"
        >
      ` : ""}
      <div>
        <h3>${escaparHTML(modulo.titulo)}</h3>
        <p>Disciplina: ${escaparHTML(
          nomesDisciplinas[modulo.disciplina_id] || "Não encontrada"
        )}</p>
        <p>${escaparHTML(modulo.descricao || "Sem descrição")}</p>
        <p>Ordem: ${escaparHTML(modulo.ordem)}</p>
        <p>Status: ${modulo.publicado ? "Publicado" : "Não publicado"}</p>

        <button class="admin-button"
          data-acao="editar"
          data-id="${escaparHTML(modulo.id)}">
          Editar
        </button>

        <button class="admin-button"
          data-acao="excluir"
          data-id="${escaparHTML(modulo.id)}">
          Excluir
        </button>
      </div>
    </div>
  `).join("");
}

// Prepara o formulário para cadastrar um novo módulo
btnNovoModulo.addEventListener("click", async () => {
  formModulo.reset();
imagensColadas.modulo = null;
  document.getElementById("moduloId").value = "";
  document.getElementById("ordemModulo").value = "0";
  document.getElementById("publicadoModulo").checked = true;

  document.getElementById("tituloFormularioModulo").textContent =
    "Cadastrar módulo";

  mensagemModulo.textContent = "";
  formularioModulo.style.display = "block";

  await carregarDisciplinasNoSelect();
});

// Cancela o formulário de módulos
document.getElementById("btnCancelarModulo").addEventListener("click", () => {
  formularioModulo.style.display = "none";
  formModulo.reset();
  mensagemModulo.textContent = "";
});

// Salva um módulo novo ou atualiza um existente
formModulo.addEventListener("submit", async (event) => {
  event.preventDefault();

  mensagemModulo.textContent = "Salvando módulo...";

  const id = document.getElementById("moduloId").value;
  const disciplina_id = document.getElementById("disciplinaModulo").value;
  const titulo = document.getElementById("tituloModulo").value.trim();
  const descricao = document.getElementById("descricaoModulo").value.trim();
  const ordem = Number(document.getElementById("ordemModulo").value) || 0;
  const publicado = document.getElementById("publicadoModulo").checked;
  const arquivo =
  imagensColadas.modulo ||
  document.getElementById("imagemModulo").files[0];

if (arquivo) {
  if (!arquivo.type.startsWith("image/")) {
    mensagemModulo.textContent = "Selecione um arquivo de imagem válido.";
    return;
  }

  if (arquivo.size > 5 * 1024 * 1024) {
    mensagemModulo.textContent = "A imagem deve ter no máximo 5 MB.";
    return;
  }
}
  const modulo = {
    disciplina_id,
    titulo,
    descricao,
    ordem,
    publicado
  };
if (arquivo) {
  mensagemModulo.textContent = "Enviando imagem...";

  const extensao = arquivo.name.split(".").pop().toLowerCase();
  const caminho = `${crypto.randomUUID()}.${extensao}`;

  const { error: erroUpload } = await supabaseAdmin
    .storage
    .from("capas")
    .upload(caminho, arquivo, { upsert: false });

  if (erroUpload) {
    mensagemModulo.textContent =
      "Erro ao enviar imagem: " + erroUpload.message;
    return;
  }

  const { data: imagemPublica } = supabaseAdmin
    .storage
    .from("capas")
    .getPublicUrl(caminho);

  modulo.imagem_url = imagemPublica.publicUrl;
}
  let resultado;

  if (id) {
    resultado = await supabaseAdmin
      .from("modulos")
      .update(modulo)
      .eq("id", id);
  } else {
    resultado = await supabaseAdmin
      .from("modulos")
      .insert([modulo]);
  }

  if (resultado.error) {
    mensagemModulo.textContent =
      "Erro ao salvar módulo: " + resultado.error.message;
    return;
  }

  mensagemModulo.textContent = "Módulo salvo com sucesso!";

  formModulo.reset();
  document.getElementById("moduloId").value = "";
  formularioModulo.style.display = "none";

  await carregarModulos();
});

// Identifica os botões de editar e excluir módulos
listaModulosAdmin.addEventListener("click", async (event) => {
  const botao = event.target.closest("button[data-acao]");

  if (!botao) return;

  const id = botao.dataset.id;

  if (botao.dataset.acao === "editar") {
    await editarModulo(id);
  }

  if (botao.dataset.acao === "excluir") {
    await excluirModulo(id);
  }
});

// Carrega os dados de um módulo para edição
async function editarModulo(id) {
  const { data, error } = await supabaseAdmin
    .from("modulos")
    .select("id, disciplina_id, titulo, descricao, imagem_url, ordem, publicado")
    .eq("id", id)
    .single();

  if (error) {
    alert("Não foi possível carregar o módulo: " + error.message);
    return;
  }

  await carregarDisciplinasNoSelect();

  document.getElementById("moduloId").value = data.id;
  document.getElementById("disciplinaModulo").value = data.disciplina_id;
  document.getElementById("tituloModulo").value = data.titulo || "";
  document.getElementById("descricaoModulo").value = data.descricao || "";
  document.getElementById("ordemModulo").value = data.ordem ?? 0;
  document.getElementById("publicadoModulo").checked = data.publicado;
document.getElementById("imagemModulo").value = "";

document.getElementById("previewImagemModulo").innerHTML =
  data.imagem_url
    ? `<img src="${escaparHTML(data.imagem_url)}"
        alt="Capa atual"
        style="width:150px;border-radius:8px;">`
    : "";
  document.getElementById("tituloFormularioModulo").textContent =
    "Editar módulo";

  mensagemModulo.textContent = "";
  formularioModulo.style.display = "block";

  formularioModulo.scrollIntoView({ behavior: "smooth" });
}

// Exclui um módulo
async function excluirModulo(id) {
  const confirmar = confirm(
    "Tem certeza de que deseja excluir este módulo?"
  );

  if (!confirmar) return;

  const { error } = await supabaseAdmin
    .from("modulos")
    .delete()
    .eq("id", id);

  if (error) {
    alert("Erro ao excluir módulo: " + error.message);
    return;
  }

  alert("Módulo excluído com sucesso!");

  await carregarModulos();
}

// Carrega os módulos no campo de seleção das aulas
async function carregarModulosNoSelectAula() {
  const campo = document.getElementById("moduloAula");

  campo.innerHTML = '<option value="">Carregando módulos...</option>';

  const { data, error } = await supabaseAdmin
    .from("modulos")
    .select("id, titulo")
    .order("ordem", { ascending: true });

  if (error) {
    campo.innerHTML = '<option value="">Erro ao carregar módulos</option>';
    mensagemAula.textContent = "Erro: " + error.message;
    return;
  }

  campo.innerHTML = '<option value="">Selecione um módulo</option>';

  if (!data || data.length === 0) {
    campo.innerHTML = '<option value="">Nenhum módulo cadastrado</option>';
    return;
  }

  data.forEach((modulo) => {
    campo.innerHTML += `
      <option value="${escaparHTML(modulo.id)}">
        ${escaparHTML(modulo.titulo)}
      </option>
    `;
  });
}

// Carrega as aulas cadastradas
async function carregarAulas() {
  listaAulasAdmin.innerHTML = "<p>Carregando aulas...</p>";

  const { data: aulas, error } = await supabaseAdmin
    .from("aulas")
    .select("id, modulo_id, titulo, resumo, conteudo, capa_url, ordem, publicado")
    .order("ordem", { ascending: true });

  if (error) {
    listaAulasAdmin.innerHTML =
      "<p>Erro ao carregar aulas: " + escaparHTML(error.message) + "</p>";
    return;
  }

  const { data: modulos, error: erroModulos } = await supabaseAdmin
    .from("modulos")
    .select("id, titulo");

  if (erroModulos) {
    listaAulasAdmin.innerHTML =
      "<p>Erro ao carregar módulos: " +
      escaparHTML(erroModulos.message) + "</p>";
    return;
  }

  if (!aulas || aulas.length === 0) {
    listaAulasAdmin.innerHTML = "<p>Nenhuma aula cadastrada.</p>";
    return;
  }

  const nomesModulos = {};

  modulos.forEach((modulo) => {
    nomesModulos[modulo.id] = modulo.titulo;
  });

  
listaAulasAdmin.innerHTML = aulas.map((aula) => `
  <div class="admin-item">
    <div>
      <h3>${escaparHTML(aula.titulo)}</h3>

      <p>Módulo: ${escaparHTML(
        nomesModulos[aula.modulo_id] || "Não encontrado"
      )}</p>

      <p>${escaparHTML(aula.resumo || "Sem resumo")}</p>

      <p>Ordem: ${escaparHTML(aula.ordem)}</p>

      <p>Status: ${aula.publicado ? "Publicada" : "Não publicada"}</p>

      <button class="admin-button"
        data-acao="editar"
        data-id="${escaparHTML(aula.id)}">
        Editar
      </button>

      <button class="admin-button"
        data-acao="excluir"
        data-id="${escaparHTML(aula.id)}">
        Excluir
      </button>
    </div>
  </div>
`).join("");
}

// Identifica os botões de editar e excluir aulas
listaAulasAdmin.addEventListener("click", async (event) => {
  const botao = event.target.closest("button[data-acao]");

  if (!botao) return;

  const id = botao.dataset.id;

  if (botao.dataset.acao === "editar") {
    await editarAula(id);
  }

  if (botao.dataset.acao === "excluir") {
    await excluirAula(id);
  }
});

// Carrega os dados de uma aula para edição
async function editarAula(id) {
  const { data, error } = await supabaseAdmin
    .from("aulas")
    .select("id, modulo_id, titulo, resumo, conteudo, capa_url, ordem, publicado")
    .eq("id", id)
    .single();

  if (error) {
    alert("Não foi possível carregar a aula: " + error.message);
    return;
  }

  await carregarModulosNoSelectAula();

  document.getElementById("aulaId").value = data.id;
  document.getElementById("moduloAula").value = data.modulo_id;
  document.getElementById("tituloAula").value = data.titulo || "";
  document.getElementById("resumoAula").value = data.resumo || "";
  document.getElementById("conteudoAula").value = data.conteudo || "";
  document.getElementById("ordemAula").value = data.ordem ?? 0;
  document.getElementById("publicadoAula").checked = data.publicado;

  document.getElementById("imagemAula").value = "";

  document.getElementById("previewImagemAula").innerHTML =
    data.capa_url
      ? `<img src="${escaparHTML(data.capa_url)}"
          alt="Capa atual"
          style="width:150px;border-radius:8px;">`
      : "";

  document.getElementById("tituloFormularioAula").textContent =
    "Editar aula";

  mensagemAula.textContent = "";
  formularioAula.style.display = "block";

  formularioAula.scrollIntoView({ behavior: "smooth" });
}

// Exclui uma aula
async function excluirAula(id) {
  const confirmar = confirm(
    "Tem certeza de que deseja excluir esta aula?"
  );

  if (!confirmar) return;

  const { error } = await supabaseAdmin
    .from("aulas")
    .delete()
    .eq("id", id);

  if (error) {
    alert("Erro ao excluir aula: " + error.message);
    return;
  }

  alert("Aula excluída com sucesso!");

  await carregarAulas();
}

verificarSessao();

// ==========================================
// GERENCIAMENTO DE MATERIAIS EM PDF
// ==========================================

// Elementos do gerenciamento de materiais
const gerenciarMateriais = document.getElementById("gerenciarMateriais");
const btnGerenciarMateriais = document.getElementById("btnGerenciarMateriais");
const btnVoltarMateriais = document.getElementById("btnVoltarMateriais");
const btnNovoMaterial = document.getElementById("btnNovoMaterial");

const formularioMaterial = document.getElementById("formularioMaterial");
const formMaterial = document.getElementById("formMaterial");
const listaMateriaisAdmin = document.getElementById("listaMateriaisAdmin");
const mensagemMaterial = document.getElementById("mensagemMaterial");

// Abre o gerenciamento de materiais
btnGerenciarMateriais.addEventListener("click", async () => {
  dashboardAdmin.style.display = "none";
  gerenciarMateriais.style.display = "block";
  formularioMaterial.style.display = "none";

  await carregarMateriais();
});

// Volta ao painel principal
btnVoltarMateriais.addEventListener("click", () => {
  gerenciarMateriais.style.display = "none";
  dashboardAdmin.style.display = "block";
  formularioMaterial.style.display = "none";
});

// Carrega as aulas no campo de seleção
async function carregarAulasNoSelectMaterial() {
  const campo = document.getElementById("aulaMaterial");

  campo.innerHTML = '<option value="">Carregando aulas...</option>';

  const { data, error } = await supabaseAdmin
    .from("aulas")
    .select("id, titulo")
    .order("ordem", { ascending: true });

  if (error) {
    campo.innerHTML = '<option value="">Erro ao carregar aulas</option>';
    mensagemMaterial.textContent = "Erro: " + error.message;
    return;
  }

  campo.innerHTML = '<option value="">Selecione uma aula</option>';

  if (!data || data.length === 0) {
    campo.innerHTML = '<option value="">Nenhuma aula cadastrada</option>';
    return;
  }

  data.forEach((aula) => {
    campo.innerHTML += `
      <option value="${escaparHTML(aula.id)}">
        ${escaparHTML(aula.titulo)}
      </option>
    `;
  });
}

// Prepara o formulário para cadastrar um material
btnNovoMaterial.addEventListener("click", async () => {
  formMaterial.reset();

  document.getElementById("materialId").value = "";
  document.getElementById("ordemMaterial").value = "0";
  document.getElementById("permitirDownloadMaterial").checked = true;
  document.getElementById("publicadoMaterial").checked = true;
  document.getElementById("arquivoMaterial").value = "";

  document.getElementById("tituloFormularioMaterial").textContent =
    "Cadastrar material";

  mensagemMaterial.textContent = "";
  formularioMaterial.style.display = "block";

  await carregarAulasNoSelectMaterial();

  formularioMaterial.scrollIntoView({ behavior: "smooth" });
});

// Cancela o formulário
document.getElementById("btnCancelarMaterial").addEventListener("click", () => {
  formularioMaterial.style.display = "none";
  formMaterial.reset();
  mensagemMaterial.textContent = "";
});

// ==========================================
// GERA CAPA AUTOMÁTICA A PARTIR DO PDF
// ==========================================


async function gerarCapaPDF(arquivo) {

  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  const dadosPDF = await arquivo.arrayBuffer();

  const documento = await pdfjsLib.getDocument({
    data: new Uint8Array(dadosPDF)
  }).promise;

  try {

    const pagina = await documento.getPage(1);

    // Proporção padronizada da capa: 3:4
    const larguraCapa = 900;
    const alturaCapa = 1200;

    // Renderiza a página inteira, preservando sua proporção
    const escala = Math.min(
      larguraCapa / pagina.getViewport({ scale: 1 }).width,
      alturaCapa / pagina.getViewport({ scale: 1 }).height
    );

    const viewport = pagina.getViewport({ scale: escala });

    const canvas = document.createElement("canvas");
    const contexto = canvas.getContext("2d");

    canvas.width = larguraCapa;
    canvas.height = alturaCapa;

    // Fundo neutro
    contexto.fillStyle = "#ffffff";
    contexto.fillRect(0, 0, larguraCapa, alturaCapa);

    // Centraliza a página sem cortar o conteúdo
    const x = (larguraCapa - viewport.width) / 2;
    const y = (alturaCapa - viewport.height) / 2;

    await pagina.render({
      canvasContext: contexto,
      viewport: viewport,
      transform: [1, 0, 0, 1, x, y]
    }).promise;

    const imagem = await new Promise((resolve, reject) => {

      canvas.toBlob(blob => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Não foi possível gerar a imagem da capa."));
        }
      }, "image/jpeg", 0.90);

    });

    canvas.width = 0;
    canvas.height = 0;

    return imagem;

  } finally {

    await documento.destroy();

  }
}

// Salva ou atualiza um material
formMaterial.addEventListener("submit", async (event) => {
  event.preventDefault();

  mensagemMaterial.textContent = "Salvando material...";

  const id = document.getElementById("materialId").value;
  const aula_id = document.getElementById("aulaMaterial").value;
  const titulo = document.getElementById("tituloMaterial").value.trim();
  const descricao = document.getElementById("descricaoMaterial").value.trim();
  const ordem = Number(document.getElementById("ordemMaterial").value) || 0;
  const permitir_download =
    document.getElementById("permitirDownloadMaterial").checked;
  const publicado = document.getElementById("publicadoMaterial").checked;
  const arquivo = document.getElementById("arquivoMaterial").files[0];

 if (arquivo) {
    if (arquivo.type !== "application/pdf" &&
        !arquivo.name.toLowerCase().endsWith(".pdf")) {
        mensagemMaterial.textContent = "Selecione um arquivo PDF válido.";
        return;
    }

    if (arquivo.size > 50 * 1024 * 1024) {
        mensagemMaterial.textContent = "O PDF deve ter no máximo 50 MB.";
        return;
    }
} // Esta chave fecha o if (arquivo)

const material = {
    aula_id,
    titulo,
    descricao,
    tipo: "pdf",
    ordem,
    permitir_download,
    publicado
  };

  let caminhoAntigo = null;
let caminhoCapaAntigo = null;

  // Se estiver editando, recupera o caminho do arquivo anterior
  if (id) {
    const { data: materialAtual, error: erroAtual } = await supabaseAdmin
      .from("materiais")
      .select("caminho_arquivo, caminho_capa")
      .eq("id", id)
      .single();

    if (erroAtual) {
      mensagemMaterial.textContent =
        "Erro ao consultar material: " + erroAtual.message;
      return;
    }

    caminhoAntigo = materialAtual.caminho_arquivo;
    caminhoCapaAntigo = materialAtual.caminho_capa;
  }

  // Envia um novo PDF, caso tenha sido selecionado
  let novoCaminho = null;
let novoCaminhoCapa = null;
  if (arquivo) {
    const nomeSeguro = arquivo.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9._-]/g, "_");

    novoCaminho = `${aula_id}/${crypto.randomUUID()}-${nomeSeguro}`;

    const { error: erroUpload } = await supabaseAdmin.storage
      .from("Biblioteca")
      .upload(novoCaminho, arquivo, {
        contentType: "application/pdf",
        upsert: false
      });

    if (erroUpload) {
      mensagemMaterial.textContent =
        "Erro ao enviar PDF: " + erroUpload.message;
      return;
    }

    material.caminho_arquivo = novoCaminho;
    
    // Gera a capa usando a primeira página do PDF
    try {

      const imagemCapa = await gerarCapaPDF(arquivo);

      novoCaminhoCapa =
        `${aula_id}/${crypto.randomUUID()}-capa.jpg`;

      const { error: erroCapa } = await supabaseAdmin.storage
        .from("capas")
        .upload(novoCaminhoCapa, imagemCapa, {
          contentType: "image/jpeg",
          upsert: false
        });

      if (erroCapa) {
        await supabaseAdmin.storage
          .from("Biblioteca")
          .remove([novoCaminho]);

        mensagemMaterial.textContent =
          "Erro ao enviar capa: " + erroCapa.message;
        return;
      }

      material.caminho_capa = novoCaminhoCapa;

    } catch (erro) {

      await supabaseAdmin.storage
        .from("Biblioteca")
        .remove([novoCaminho]);

      mensagemMaterial.textContent =
        "Erro ao gerar capa do PDF: " + erro.message;
      return;

    }

  }

  let resultado;

  if (id) {
    resultado = await supabaseAdmin
      .from("materiais")
      .update(material)
      .eq("id", id);
  } else {
    if (!novoCaminho) {
      mensagemMaterial.textContent = "Selecione um arquivo PDF.";
      return;
    }

    resultado = await supabaseAdmin
      .from("materiais")
      .insert([material]);
  }

  if (resultado.error) {
    // Se o cadastro falhou, remove o arquivo recém-enviado
    if (novoCaminho) {
      await supabaseAdmin.storage
        .from("Biblioteca")
        .remove([novoCaminho]);
    
    }
if (novoCaminhoCapa) {
  await supabaseAdmin.storage
    .from("capas")
    .remove([novoCaminhoCapa]);
}
    mensagemMaterial.textContent =
      "Erro ao salvar material: " + resultado.error.message;
    return;
  }

  
  // Se substituiu o PDF, remove o arquivo anterior
  if (arquivo && caminhoAntigo) {
    const { error: erroRemocao } = await supabaseAdmin.storage
      .from("Biblioteca")
      .remove([caminhoAntigo]);

    if (erroRemocao) {
      console.error("Erro ao remover PDF anterior:", erroRemocao.message);
    }
  }
// Remove a capa anterior após a substituição
if (arquivo && caminhoCapaAntigo) {
  const { error: erroCapaAntiga } = await supabaseAdmin.storage
    .from("capas")
    .remove([caminhoCapaAntigo]);

  if (erroCapaAntiga) {
    console.error(
      "Erro ao remover capa anterior:",
      erroCapaAntiga.message
    );
  }
}
  // Finaliza o cadastro ou atualização
  mensagemMaterial.textContent = "Material salvo com sucesso!";

  formMaterial.reset();
  document.getElementById("materialId").value = "";
  document.getElementById("arquivoMaterial").value = "";
  formularioMaterial.style.display = "none";

  // Atualiza imediatamente a lista de materiais
  await carregarMateriais();
});

// Carrega os materiais cadastrados
async function carregarMateriais() {
  listaMateriaisAdmin.innerHTML = "<p>Carregando materiais...</p>";

  const { data, error } = await supabaseAdmin
    .from("materiais")
    .select("id, aula_id, titulo, descricao, tipo, caminho_arquivo, permitir_download, ordem, publicado")
    .order("ordem", { ascending: true });

  if (error) {
    listaMateriaisAdmin.innerHTML =
      "<p>Erro ao carregar materiais: " +
      escaparHTML(error.message) + "</p>";
    return;
  }

  if (!data || data.length === 0) {
    listaMateriaisAdmin.innerHTML = "<p>Nenhum material cadastrado.</p>";
    return;
  }

  const { data: aulas, error: erroAulas } = await supabaseAdmin
    .from("aulas")
    .select("id, titulo");

  if (erroAulas) {
    listaMateriaisAdmin.innerHTML =
      "<p>Erro ao carregar aulas: " +
      escaparHTML(erroAulas.message) + "</p>";
    return;
  }

  const nomesAulas = {};

  aulas.forEach((aula) => {
    nomesAulas[aula.id] = aula.titulo;
  });

  listaMateriaisAdmin.innerHTML = data.map((material) => `
    <div class="admin-item">
      <div>
        <h3>${escaparHTML(material.titulo)}</h3>
        <p>Aula: ${escaparHTML(
          nomesAulas[material.aula_id] || "Não encontrada"
        )}</p>
        <p>${escaparHTML(material.descricao || "Sem descrição")}</p>
        <p>Ordem: ${escaparHTML(material.ordem)}</p>
        <p>Status: ${material.publicado ? "Publicado" : "Não publicado"}</p>
        <p>Download: ${material.permitir_download ? "Permitido" : "Não permitido"}</p>

        <button class="admin-button"
          data-acao="abrir"
          data-id="${escaparHTML(material.id)}">
          Abrir PDF
        </button>

        <button class="admin-button"
          data-acao="editar"
          data-id="${escaparHTML(material.id)}">
          Editar
        </button>

        <button class="admin-button"
          data-acao="excluir"
          data-id="${escaparHTML(material.id)}">
          Excluir
        </button>
      </div>
    </div>
  `).join("");
}

// Identifica os botões de abrir, editar e excluir
listaMateriaisAdmin.addEventListener("click", async (event) => {
  const botao = event.target.closest("button[data-acao]");

  if (!botao) return;

  const id = botao.dataset.id;

  if (botao.dataset.acao === "abrir") {
    await abrirMaterial(id);
  }

  if (botao.dataset.acao === "editar") {
    await editarMaterial(id);
  }

  if (botao.dataset.acao === "excluir") {
    await excluirMaterial(id);
  }
});

// Abre o PDF usando um link temporário
async function abrirMaterial(id) {
  const { data, error } = await supabaseAdmin
    .from("materiais")
    .select("caminho_arquivo")
    .eq("id", id)
    .single();

  if (error || !data.caminho_arquivo) {
    alert("Não foi possível localizar o arquivo PDF.");
    return;
  }

  const { data: link, error: erroLink } = await supabaseAdmin.storage
    .from("Biblioteca")
    .createSignedUrl(data.caminho_arquivo, 3600);

  if (erroLink) {
    alert("Erro ao abrir PDF: " + erroLink.message);
    return;
  }

  window.open(link.signedUrl, "_blank");
}

// Carrega um material para edição
async function editarMaterial(id) {
  const { data, error } = await supabaseAdmin
    .from("materiais")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    alert("Não foi possível carregar o material: " + error.message);
    return;
  }

  await carregarAulasNoSelectMaterial();

  document.getElementById("materialId").value = data.id;
  document.getElementById("aulaMaterial").value = data.aula_id;
  document.getElementById("tituloMaterial").value = data.titulo || "";
  document.getElementById("descricaoMaterial").value = data.descricao || "";
  document.getElementById("ordemMaterial").value = data.ordem ?? 0;
  document.getElementById("permitirDownloadMaterial").checked =
    data.permitir_download;
  document.getElementById("publicadoMaterial").checked = data.publicado;
  document.getElementById("arquivoMaterial").value = "";

  document.getElementById("tituloFormularioMaterial").textContent =
    "Editar material";

  mensagemMaterial.textContent =
    "Se não quiser trocar o PDF atual, deixe o campo de arquivo vazio.";

  formularioMaterial.style.display = "block";
  formularioMaterial.scrollIntoView({ behavior: "smooth" });
}

// Exclui um material e seu arquivo
async function excluirMaterial(id) {
  const confirmar = confirm(
    "Tem certeza de que deseja excluir este material e seu PDF?"
  );

  if (!confirmar) return;

  const { data, error: erroConsulta } = await supabaseAdmin
    .from("materiais")
    .select("caminho_arquivo")
    .eq("id", id)
    .single();

  if (erroConsulta) {
    alert("Erro ao localizar material: " + erroConsulta.message);
    return;
  }

  const { error } = await supabaseAdmin
    .from("materiais")
    .delete()
    .eq("id", id);

  if (error) {
    alert("Erro ao excluir material: " + error.message);
    return;
  }

  if (data.caminho_arquivo) {
    const { error: erroArquivo } = await supabaseAdmin.storage
      .from("Biblioteca")
      .remove([data.caminho_arquivo]);

    if (erroArquivo) {
      alert("Material excluído, mas houve um erro ao remover o PDF: " +
        erroArquivo.message);
    }
  }

  alert("Material excluído com sucesso!");

  await carregarMateriais();
}

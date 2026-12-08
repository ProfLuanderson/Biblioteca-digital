
const SUPABASE_URL = "https://ilmpunhtebhytfmxsbcc.supabase.co";

// Mantenha aqui sua chave pública sb_publishable_
const SUPABASE_KEY = "sb_publishable_st36ERhwYCyvv-kB_XMn7w_qsRGvDEo";

const supabaseAdmin = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const formLogin = document.getElementById("formLogin");
const loginAdmin = document.getElementById("loginAdmin");
const dashboardAdmin = document.getElementById("dashboardAdmin");
const mensagemLogin = document.getElementById("mensagemLogin");
const btnSair = document.getElementById("btnSair");

// Verifica se o usuário é administrador
function verificarAdministrador(user) {
  return user?.app_metadata?.role === "admin";
}

// Mostra o painel
function mostrarPainel() {
  loginAdmin.style.display = "none";
  dashboardAdmin.style.display = "block";
}

// Mostra o login
function mostrarLogin() {
  dashboardAdmin.style.display = "none";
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

// Verifica se já existe uma sessão ativa
verificarSessao();

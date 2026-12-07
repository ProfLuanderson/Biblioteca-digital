
const SUPABASE_URL = "https://ilmpunhtebhytfmxsbcc.supabase.co";

// Use aqui a mesma chave sb_publishable_ que já está no seu script.js
const SUPABASE_KEY = "sb_publishable_st36ERhwYCyvv-kB_XMn7w_qsRGvDEo";

const supabaseAdmin = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const formLogin = document.getElementById("formLogin");
const mensagemLogin = document.getElementById("mensagemLogin");

formLogin.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("emailAdmin").value.trim();
  const senha = document.getElementById("senhaAdmin").value;

  mensagemLogin.textContent = "Verificando acesso...";

  const { data, error } = await supabaseAdmin.auth.signInWithPassword({
    email: email,
    password: senha
  });

  if (error) {
    mensagemLogin.textContent = "E-mail ou senha incorretos.";
    return;
  }

  mensagemLogin.textContent = "Login realizado com sucesso!";

  console.log("Administrador autenticado:", data.user.email);
});

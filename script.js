
// ==========================================
// BIBLIOTECA DIGITAL DO PROFESSOR
// Conexão com Supabase
// ==========================================

const SUPABASE_URL = "https://ilmpunhtebhytfmxsbcc.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_st36ERhwYCyvv-kB_XMn7w_qsRGvDEo";

// Verifica se a biblioteca Supabase foi carregada
if (!window.supabase) {
    console.error("Biblioteca Supabase não encontrada. Verifique o HTML.");
} else {

    // Cria a conexão com o Supabase
    const supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );

    console.log("Biblioteca Digital do Professor conectada ao Supabase!");

    // Disponibiliza o cliente para as funcionalidades do site
    window.supabaseClient = supabaseClient;
}

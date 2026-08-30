// =====================================================================
// 1. VARIÁVEIS DE ESTADO E SEGURANÇA CRIPTOGRÁFICA (WEB CRYPTO API)
// =====================================================================
let dadosUsuario = {};
let tipoServicoSelecionado = "";
let escopoDemandaConsolidado = "";
let tagsCompetenciasMarcadas = [];
let bancoRegistrosExtraidos = [];

// Anterior
// const HASH_PROTEGIDO_MESTRE = "1e8b70be0b26cf11bf98b1fc5da9ef3969ff740f9071fe30cb469d675033c46f";
// Altere para este valor na linha 11 do seu app.js se quiser usar nova senha.
const HASH_PROTEGIDO_MESTRE = "4e54c6b7cc64d2e5d24cf1423b5e464a44134d17951d92db26aee3e5d9b6ddef";

// =====================================================================
// CONEXÃO COM A NUVEM: ENVIO DOS DADOS PARA A API DO GOOGLE SHRETS
// =====================================================================
async function enviarParaNuvemGoogle(novoRegistro) {
    // COLE A SUA URL LONGA DO GOOGLE APPS SCRIPT ENTRE AS ASPAS ABAIXO:
    const ENDPOINT_API_GOOGLE = "https://script.google.com/macros/s/AKfycbyltee8_UisMsHYDpCG_HM93a-U7gPX7GTtKaojZ08OUp3Obups9osZ4GomBhYyv8Nlvw/exec";
    
    try {
        console.log("Iniciando transporte de dados para a nuvem do Google...");
        
        // Dispara a requisição HTTP POST encriptada em modo 'fire-and-forget'
        await fetch(ENDPOINT_API_GOOGLE, {
            method: "POST",
            mode: "no-cors", // Evita o bloqueio de política de mesma origem (CORS) no GitHub Pages
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(novoRegistro) // Converte o objeto do registro em texto JSON
        });
        
        console.log("Sucesso: Pacote de dados despachado para a fila de processamento do Google.");
        
    } catch (erroRede) {
        // Registra a falha silenciosamente no console para não assustar o usuário do site
        console.error("Erro técnico no transporte de rede para a nuvem:", erroRede);
    }
}

// Função nativa assíncrona para gerar hash SHA-256 de via única
async function converterParaSHA256(stringPlana) {
    const codificador = new TextEncoder().encode(stringPlana);
    const bufferBruto = await crypto.subtle.digest('SHA-256', codificador);
    return Array.from(new Uint8Array(bufferBruto)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// =====================================================================
// 2. SISTEMA DE NAVEGAÇÃO INTERATIVA E BARREIRA DE ACESSO DO DOM
// =====================================================================
function mudarAba(abaId) {
    document.querySelectorAll('.aba-conteudo').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.aba-btn').forEach(el => el.classList.remove('ativa'));
    
    const conteudoAlvo = document.getElementById(`conteudo-${abaId}`);
    if (conteudoAlvo) { conteudoAlvo.classList.remove('hidden'); }
    
    document.querySelectorAll('.aba-btn').forEach(btn => {
        const cliqueAtributo = btn.getAttribute('onclick') || '';
        if (cliqueAtributo.includes(abaId)) { btn.classList.add('ativa'); }
    });
}

function alternarTag(elementoBotao) {
    const nomeCompetencia = elementoBotao.innerText.trim();
    if (elementoBotao.classList.contains('selecionada')) {
        elementoBotao.classList.remove('selecionada');
        tagsCompetenciasMarcadas = tagsCompetenciasMarcadas.filter(item => item !== nomeCompetencia);
    } else {
        elementoBotao.classList.add('selecionada');
        tagsCompetenciasMarcadas.push(nomeCompetencia);
    }
}

function alternarVisibilidadePainel(acao) {
    if(acao === 'abrir') {
        document.getElementById('wrapper-coleta').classList.add('hidden');
        document.getElementById('tela-login-painel').classList.remove('hidden');
    } else {
        document.getElementById('senha-mestra-input').value = '';
        document.getElementById('tela-login-painel').classList.add('hidden');
        document.getElementById('tela-admin-painel').classList.add('hidden');
        document.getElementById('wrapper-coleta').classList.remove('hidden');
    }
}
// =====================================================================
// 3. EVENTOS DE NAVEGAÇÃO E AUTENTICAÇÃO POR COMPARAÇÃO DE HASH
// =====================================================================
document.getElementById('btnIrParaLogin').addEventListener('click', () => alternarVisibilidadePainel('abrir'));

document.getElementById('btnAdminSair').addEventListener('click', () => {
    bancoRegistrosExtraidos = [];
    document.getElementById('btnAdminPDF').disabled = true;
    document.getElementById('btnAdminWA').disabled = true;
    document.getElementById('status-admin').innerText = "Aguardando gatilho de sincronização local...";
    alternarVisibilidadePainel('fechar');
});

document.getElementById('btnConfirmarLogin').addEventListener('click', async () => {
    const inputSenha = document.getElementById('senha-mestra-input').value;
    const hashCalculado = await converterParaSHA256(inputSenha);
    
    if(hashCalculado === HASH_PROTEGIDO_MESTRE) {
        document.getElementById('tela-login-painel').classList.add('hidden');
        document.getElementById('tela-admin-painel').classList.remove('hidden');
    } else {
        alert("Credencial Incorreta. Acesso Negado.");
        document.getElementById('senha-mestra-input').value = '';
    }
});

// =====================================================================
// 4. PROCESSAMENTO E VALIDAÇÃO DO FORMULÁRIO PÚBLICO (SISTEMA 1)
// =====================================================================
document.getElementById('form-cadastro').addEventListener('submit', function(e) {
    e.preventDefault();
    e.stopPropagation();
    
    dadosUsuario = {
        nome: document.getElementById('nome').value.trim(),
        whatsapp: document.getElementById('whatsapp').value.trim(),
        email: document.getElementById('email').value.trim(),
        timestamp: new Date().toLocaleString('pt-BR')
    };
    
    document.getElementById('tela-cadastro').classList.add('hidden');
    document.getElementById('tela-sistema').classList.remove('hidden');
    window.scrollTo(0, 0);
    return false;
});

function consolidarSolicitacao(tipoServico) {
    tipoServicoSelecionado = tipoServico;
    escopoDemandaConsolidado = "";
    
    if (tipoServico === 'Fábrica de Software') {
        const campoTexto = document.getElementById('narrativa-livre');
        escopoDemandaConsolidado = campoTexto.value.trim();
        if (!escopoDemandaConsolidado) { alert("Por favor, descreva sua Narrativa Livre."); campoTexto.focus(); return; }
    } 
    else if (tipoServico === 'Produção de Mídia') {
        const campoTexto = document.getElementById('sugestao-pauta');
        escopoDemandaConsolidado = campoTexto.value.trim();
        if (!escopoDemandaConsolidado) { alert("Por favor, insira uma sugestão de pauta."); campoTexto.focus(); return; }
    } 
    else if (tipoServico === 'Consultoria de Competências') {
        const campoTexto = document.getElementById('detalhe-consultoria');
        const detalheTexto = campoTexto.value.trim();
        if (tagsCompetenciasMarcadas.length === 0) { alert("Por favor, selecione ao menos uma competência."); return; }
        if (!detalheTexto) { alert("Por favor, descreva sua necessidade."); campoTexto.focus(); return; }
        escopoDemandaConsolidado = `Competências Selecionadas:\n` + tagsCompetenciasMarcadas.map(t => `• ${t}`).join('\n') + `\n\nDetalhes:\n${detalheTexto}`;
    }
    
    salvarNoLocalStorage();
    exibirRelatorioFinal();
}
// =====================================================================
// 5. PERSISTÊNCIA LOCAL JURÍDICA E EMISSÃO DE CANAIS DE SAÍDA (SISTEMA 1)
// =====================================================================
// SUBSTITUA A FUNÇÃO SALVARNOLOCALSTORAGE POR ESTA ATUALIZADA:
function salvarNoLocalStorage() {
    try {
        let bancoPesquisa = JSON.parse(localStorage.getItem('banco_demandas')) || [];
        
        // Monta o objeto estruturado que serve tanto para o LocalStorage quanto para o Google
        const novoRegistro = {
            id: 'OS-' + Date.now(),
            nome: dadosUsuario.nome,
            whatsapp: dadosUsuario.whatsapp,
            email: dadosUsuario.email,
            canal: tipoServicoSelecionado,
            demanda: escopoDemandaConsolidado,
            aceite_legal: dadosUsuario.timestamp
        };
        
        bancoPesquisa.push(novoRegistro);
        localStorage.setItem('banco_demandas', JSON.stringify(bancoPesquisa));
        console.log('Sucesso: Dados da pesquisa persistidos ocultamente no LocalStorage.');
        
        // =====================================================================
        // GATILHO DA FASE 2: CHAMA A NOVA FUNÇÃO DE ENVIO PARA A NUVEM DO GOOGLE
        // =====================================================================
        enviarParaNuvemGoogle(novoRegistro);
        
    } catch (error) { 
        console.error('Falha técnica na persistência local:', error); 
    }
}

function exibirRelatorioFinal() {
    document.getElementById('tela-sistema').classList.add('hidden');
    document.getElementById('tela-relatorio').classList.remove('hidden');
    document.getElementById('btnIrParaLogin').classList.add('hidden');
    window.scrollTo(0, 0);
    
    document.getElementById('relatorio-tipo-servico').innerText = `Canal: ${tipoServicoSelecionado}`;
    document.getElementById('dados-solicitante').innerHTML = `<p><strong>Nome:</strong> ${dadosUsuario.nome}</p><p><strong>WhatsApp:</strong> ${dadosUsuario.whatsapp}</p><p><strong>E-mail:</strong> ${dadosUsuario.email}</p>`;
    document.getElementById('texto-demanda-consolidado').innerText = escopoDemandaConsolidado;
    document.getElementById('registro-legal').innerHTML = `<p><strong>Autorização de Compartilhamento Registrada:</strong> Anuência concedida eletronicamente.</p><p><strong>Data/Hora do Aceite Técnico:</strong> ${dadosUsuario.timestamp}</p>`;
}

function enviarWhatsApp() {
    const numeroProfissional = "5516991110376";
    const textoMensagem = `*Toda a Vida da Gente - Nova Demanda*\n\n*Canal:* ${tipoServicoSelecionado}\n*Solicitante:* ${dadosUsuario.nome}\n*Contatos:* ${dadosUsuario.whatsapp} | ${dadosUsuario.email}\n\n*AUTORIZAÇÃO EXPRESSA:* Concedida em ${dadosUsuario.timestamp}.\n\n*ESCOPO:* \n_"${escopoDemandaConsolidado.substring(0, 700)}${escopoDemandaConsolidado.length > 700 ? '...' : ''}"_`;
    window.open("https://wa.me/" + numeroProfissional + "?text=" + encodeURIComponent(textoMensagem), '_blank');
}

function reiniciarApp() {
    document.getElementById('form-cadastro').reset();
    document.getElementById('narrativa-livre').value = "";
    document.getElementById('sugestao-pauta').value = "";
    document.getElementById('detalhe-consultoria').value = "";
    document.querySelectorAll('.comp-tag').forEach(btn => btn.classList.remove('selecionada'));
    tagsCompetenciasMarcadas = [];
    mudarAba('software');
    document.getElementById('tela-relatorio').classList.add('hidden');
    document.getElementById('tela-cadastro').classList.remove('hidden');
    document.getElementById('btnIrParaLogin').classList.remove('hidden');
    window.scrollTo(0, 0);
}

// =====================================================================
// 6. MOTOR OPERACIONAL DO PAINEL ADMINISTRATIVO (SISTEMA 2)
// =====================================================================
document.getElementById('btnAdminSincronizar').addEventListener('click', () => {
    try {
        bancoRegistrosExtraidos = JSON.parse(localStorage.getItem('banco_demandas')) || [];
        document.getElementById('status-admin').innerText = `${bancoRegistrosExtraidos.length} registros sincronizados do LocalStorage com sucesso!`;
        if(bancoRegistrosExtraidos.length > 0) {
            document.getElementById('btnAdminPDF').disabled = false;
            document.getElementById('btnAdminWA').disabled = false;
        } else { alert("Nenhum registro encontrado no banco oculto."); }
    } catch(e) { document.getElementById('status-admin').innerText = "Erro ao acessar o banco de dados local."; }
});

    // SUBSTITUA APENAS O EVENTO DO PDF NO FINAL DO SEU APP.JS POR ESTE BLOCO:
    document.getElementById('btnAdminPDF').addEventListener('click', () => {
    
    // VERIFICAÇÃO DE SEGURANÇA: Garante que a biblioteca do index terminou de carregar
    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("O motor de PDFs ainda está sendo carregado via rede. Por favor, aguarde 3 segundos e clique novamente!");
        return; // Bloqueia a execução se a biblioteca não estiver pronta na memória
    }

    // Se estiver pronta, executa a montagem normalmente
    const { jsPDF } = window.jspdf;
    const documentoOS = new jsPDF();
    
    documentoOS.setFontSize(14);
    documentoOS.text("Relatorio Base de Dados - Toda a Vida da Gente", 10, 15);
    documentoOS.setFontSize(10);
    
    let cursorY = 30;
    bancoRegistrosExtraidos.forEach((item, indice) => {
        // Limpa acentos e caracteres especiais das strings para evitar quebra no navegador local
        let nomeLimpo = item.nome ? item.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "Sem Nome";
        let canalLimpo = item.canal ? item.canal.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "Geral";
        
        documentoOS.text(`${indice + 1}. ID: ${item.id} | Data: ${item.aceite_legal}`, 10, cursorY);
        documentoOS.text("Nome: " + nomeLimpo + " | Contato: " + item.whatsapp, 12, cursorY + 5);
        documentoOS.text("Canal: " + canalLimpo, 12, cursorY + 10);
        
        // Formata e limpa o texto da demanda
        let demandaTexto = item.demanda ? item.demanda.replace(/\n/g, ' ').replace(/[•]/g, '-') : "";
        let trechoDemanda = demandaTexto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").substring(0, 85);
        documentoOS.text("Resumo Demanda: " + trechoDemanda + "...", 12, cursorY + 15);
        
        cursorY += 28;
        if (cursorY > 270) { documentoOS.addPage(); cursorY = 20; }
    });
    
    // Dispara a janela de salvamento nativa no seu computador
    documentoOS.save("banco-demandas-local.pdf");
});

document.getElementById('btnAdminWA').addEventListener('click', () => {
    const numeroDestino = "5516991110376";
    let compiladoTexto = "*Compilado de Registros Ocultos - Pesquisa*\n\n";
    bancoRegistrosExtraidos.forEach((item, indice) => {
        compiladoTexto += `*${indice + 1}.* ${item.nome} (${item.canal}) - Confirmação em: ${item.aceite_legal}\n`;
    });
    window.open("https://wa.me/" + numeroDestino + "?text=" + encodeURIComponent(compiladoTexto), '_blank');
});

// ==========================================================================
// VARIÁVEIS GLOBAIS DE ESTADO DO APLICATIVO
// ==========================================================================
let dadosUsuario = {};
let tipoServicoSelecionado = "";
let escopoDemandaConsolidado = "";
let tagsCompetenciasMarcadas = [];

// ==========================================================================
// CONTROLE DE NAVEGAÇÃO E SELEÇÃO INTERATIVA (ABAS E TAGS)
// ==========================================================================

function mudarAba(abaId) {
    // Esconde todos os blocos de conteúdo das abas
    document.querySelectorAll('.aba-conteudo').forEach(el => el.classList.add('hidden'));
    
    // Remove a marcação visual ativa de todas as abas
    document.querySelectorAll('.aba-btn').forEach(el => el.classList.remove('ativa'));
    
    // Torna visível o formulário da aba clicada
    const conteudoAlvo = document.getElementById(`conteudo-${abaId}`);
    if (conteudoAlvo) {
        conteudoAlvo.classList.remove('hidden');
    }
    
    // Sincroniza o destaque visual do botão correto no Firefox/Linux
    document.querySelectorAll('.aba-btn').forEach(btn => {
        const cliqueAtributo = btn.getAttribute('onclick') || '';
        if (cliqueAtributo.includes(abaId)) {
            btn.classList.add('ativa');
        }
    });
}

function alternarTag(elementoBotao) {
    const nomeCompetencia = elementoBotao.innerText.trim();
    
    // Liga ou desliga a classe CSS de seleção visual
    if (elementoBotao.classList.contains('selecionada')) {
        elementoBotao.classList.remove('selecionada');
        // Remove do array de controle
        tagsCompetenciasMarcadas = tagsCompetenciasMarcadas.filter(item => item !== nomeCompetencia);
    } else {
        elementoBotao.classList.add('selecionada');
        // Adiciona ao array de controle
        tagsCompetenciasMarcadas.push(nomeCompetencia);
    }
}

// ==========================================================================
// PROCESSAMENTO DO FORMULÁRIO DE IDENTIFICAÇÃO INICIAL
// ==========================================================================
document.getElementById('form-cadastro').addEventListener('submit', function(e) {
    // Bloqueia o comportamento do Firefox de recarregar a página e limpar a memória
    e.preventDefault();
    e.stopPropagation();
    
    // Coleta dados e carimba o timestamp jurídico do aceite eletrônico
    dadosUsuario = {
        nome: document.getElementById('nome').value.trim(),
        whatsapp: document.getElementById('whatsapp').value.trim(),
        email: document.getElementById('email').value.trim(),
        timestamp: new Date().toLocaleString('pt-BR')
    };

    // Altera as telas de cadastro para o painel principal de serviços
    document.getElementById('tela-cadastro').classList.add('hidden');
    document.getElementById('tela-sistema').classList.remove('hidden');
    window.scrollTo(0, 0);
    
    return false;
});
// ==========================================================================
// MOTOR DE CONSOLIDAÇÃO DINÂMICA DA ORDEM DE SERVIÇO
// ==========================================================================
function consolidarSolicitacao(tipoServico) {
    tipoServicoSelecionado = tipoServico;
    escopoDemandaConsolidado = "";

    // Captura condicional baseada na aba ativa escolhida pelo usuário
    if (tipoServico === 'Fábrica de Software') {
        const campoTexto = document.getElementById('narrativa-livre');
        escopoDemandaConsolidado = campoTexto.value.trim();
        
        if (!escopoDemandaConsolidado) {
            alert("Por favor, descreva sua Narrativa Livre antes de prosseguir.");
            campoTexto.focus();
            return;
        }
    } 
    else if (tipoServico === 'Produção de Mídia') {
        const campoTexto = document.getElementById('sugestao-pauta');
        escopoDemandaConsolidado = campoTexto.value.trim();
        
        if (!escopoDemandaConsolidado) {
            alert("Por favor, insira uma sugestão de pauta ou tema antes de prosseguir.");
            campoTexto.focus();
            return;
        }
    } 
    else if (tipoServico === 'Consultoria de Competências') {
        const campoTexto = document.getElementById('detalhe-consultoria');
        const detalheTexto = campoTexto.value.trim();
        
        if (tagsCompetenciasMarcadas.length === 0) {
            alert("Por favor, selecione ao menos uma competência profissional clicando nas tags.");
            return;
        }
        if (!detalheTexto) {
            alert("Por favor, descreva sua necessidade ou dúvida sobre as competências.");
            campoTexto.focus();
            return;
        }
        
        // Formata o escopo combinando as competências do LinkedIn marcadas com o texto descritivo
        escopoDemandaConsolidado = `Competências Selecionadas (LinkedIn):\n` + 
                                   tagsCompetenciasMarcadas.map(t => `• ${t}`).join('\n') + 
                                   `\n\nDetalhes da Solicitação:\n${detalheTexto}`;
    }

    // Avança para a renderização do briefing na tela final
    exibirRelatorioFinal();
}

function exibirRelatorioFinal() {
    // Chaveamento visual de seções
    document.getElementById('tela-sistema').classList.add('hidden');
    document.getElementById('tela-relatorio').classList.remove('hidden');
    window.scrollTo(0, 0);

    // Injeta metadados estruturais do tipo de serviço e cabeçalho
    document.getElementById('relatorio-tipo-servico').innerText = `Canal: ${tipoServicoSelecionado}`;

    // Alimenta os dados de identificação do solicitante
    document.getElementById('dados-solicitante').innerHTML = `
        <p><strong>Nome do Solicitante:</strong> ${dadosUsuario.nome}</p>
        <p><strong>WhatsApp Cadastrado:</strong> ${dadosUsuario.whatsapp}</p>
        <p><strong>E-mail de Contato:</strong> ${dadosUsuario.email}</p>
    `;

    // Injeta o escopo textual completo da demanda preservando as quebras de linha
    document.getElementById('texto-demanda-consolidado').innerText = escopoDemandaConsolidado;

    // Alimenta o termo jurídico com carimbo temporal inviolável
    document.getElementById('registro-legal').innerHTML = `
        <p><strong>Autorização de Compartilhamento Registrada:</strong> Anuência concedida eletronicamente através de caixa de seleção na página de identificação.</p>
        <p><strong>Data/Hora do Aceite Técnico:</strong> ${dadosUsuario.timestamp}</p>
        <p><strong>Finalidade Documental:</strong> Triagem profissional e precificação de Ordens de Serviço.</p>
    `;
}
// ==========================================================================
// INTEGRAÇÃO COM WHATSAPP PROFISSIONAL E ROTINAS DE REINICIALIZAÇÃO
// ==========================================================================

function enviarWhatsApp() {
    // Código de país 55 + DDD 16 + seu número real configurado no prontuário
    const numeroProfissional = "5516991110376"; 
    
    // Monta o resumo executivo estruturado com formatação nativa para leitura no celular
    const textoMensagem = `*Toda a Vida da Gente - Nova Demanda de Serviço*\n\n` +
    `*Canal:* ${tipoServicoSelecionado}\n` +
    `*Solicitante:* ${dadosUsuario.nome}\n` +
    `*Contatos:* ${dadosUsuario.whatsapp} | ${dadosUsuario.email}\n\n` +
    `*AUTORIZAÇÃO EXPRESSA:* Registrada eletronicamente em ${dadosUsuario.timestamp}.\n\n` +
    `*ESCOPO DA DEMANDA:* \n_"${escopoDemandaConsolidado.substring(0, 700)}${escopoDemandaConsolidado.length > 700 ? '...' : ''}"_\n\n` +
    `_Nota técnica: O briefing detalhado e os termos jurídicos foram impressos em PDF localmente na tela do usuário._`;
    
    // CORREÇÃO AQUI: Note o uso estrito de CRASES (`) e o símbolo $ antes das chaves
    // const urlLink = `https://wa.me/{numeroProfissional}?text=${encodeURIComponent(textoMensagem)}`;
    // CORREÇÃO: Sem a barra '/' depois do número profissional e antes do '?'
    // const urlLink = "https://wa.me" + numeroProfissional + "?text=" + encodeURIComponent(textoMensagem);
    // CORREÇÃO DEFINITIVA: Adicionada a barra "/" logo após o "me"
    const urlLink = "https://wa.me/" + numeroProfissional + "?text=" + encodeURIComponent(textoMensagem);

    
    // Abre a API oficial do WhatsApp em uma nova aba com a sintaxe corrigida e segura
    window.open(urlLink, '_blank');
   }

function reiniciarApp() {
    // Reseta por completo os formulários de entrada de dados
    document.getElementById('form-cadastro').reset();
    
    // Limpa os campos textuais específicos de cada aba
    document.getElementById('narrativa-livre').value = "";
    document.getElementById('sugestao-pauta').value = "";
    document.getElementById('detalhe-consultoria').value = "";
    
    // Limpa a seleção visual e lógica das competências do LinkedIn
    document.querySelectorAll('.comp-tag').forEach(btn => {
        btn.classList.remove('selecionada');
    });
    tagsCompetenciasMarcadas = [];
    
    // Restaura a primeira aba como ativa para o próximo uso
    mudarAba('software');
    
    // Alterna a visibilidade de volta para a tela de identificação inicial
    document.getElementById('tela-relatorio').classList.add('hidden');
    document.getElementById('tela-cadastro').classList.remove('hidden');
    window.scrollTo(0, 0);
}

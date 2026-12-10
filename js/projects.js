// Lista de projetos exibidos no portfólio.
// A página de cada projeto (projeto.html?repo=...) busca o resto direto do GitHub:
// descrição, linguagens, README e imagens.
//
// repo     → nome exato do repositório em github.com/JhonathanDomingues
// nome     → nome exibido no card (opcional; padrão: repo)
// tag      → linha curta exibida no card
// resumo   → uma frase para o card da home
// capa     → caminho de uma imagem DENTRO do repositório (opcional)
// destaque → true deixa o card grande, com a capa

window.PORTFOLIO = {
  owner: 'JhonathanDomingues',
  branch: 'main',
  projetos: [
    {
      repo: 'painel-dos-robos',
      tag: 'typescript · rpa',
      resumo: 'Orquestração de robôs RPA: fila com retry, cron, logs ao vivo e webhook assinado.',
      capa: 'docs/screenshots/robos.png',
      destaque: true
    },
    {
      repo: 'rag-juridico-local',
      nome: 'RAG Local',
      tag: 'python · rag',
      resumo: 'Converse com seus documentos offline: respostas com fontes, LLM local e defesa contra prompt injection.',
      capa: 'docs/interface.png',
      destaque: true
    },
    {
      repo: 'gerador-certificados-dotnet',
      tag: 'c# · asp.net',
      resumo: 'Certificados e crachás em PDF em lote, com QR code e validação HMAC.',
      capa: 'docs/certificado-moderno.png',
      destaque: true
    },
    {
      repo: 'leitor-notas-fiscais',
      tag: 'python · ocr',
      resumo: 'Foto ou PDF de cupom fiscal vira despesa consolidada por categoria.',
      capa: 'docs/exemplo.png',
      destaque: true
    },
    {
      repo: 'hub-integracoes',
      tag: 'python + go',
      resumo: 'Um contrato OpenAPI, duas implementações, a mesma suíte de testes.',
      capa: 'docs/terminal-empresa.svg'
    },
    {
      repo: 'leitor-de-contratos',
      tag: 'python · ia',
      resumo: 'Extrai partes, valores, prazos e multas de contratos e devolve tudo em JSON.',
      capa: 'docs/extracao.png'
    },
    {
      repo: 'exemplo-RPA-Selenium-API-DB',
      tag: 'python · selenium',
      resumo: 'Robô de scraping que salva o resultado num banco através de uma API.',
      capa: 'docs/rpa.gif'
    },
    {
      repo: 'guardrail-gateway',
      tag: 'go',
      resumo: 'Proxy na frente de LLMs que bloqueia prompt injection e mascara dados sensíveis.'
    },
    {
      repo: 'OptiScaler-Center',
      tag: 'python · games',
      resumo: 'Instala e gerencia o OptiScaler e o FSR nos seus jogos.'
    },
    {
      repo: 'busca-navegador-searxng',
      tag: 'docker',
      resumo: 'Instância privada do SearXNG, sem rastreio, via Docker Compose.'
    },
    {
      repo: 'meulinux',
      tag: 'shell',
      resumo: 'Script com as configurações básicas do meu sistema.'
    }
  ]
};

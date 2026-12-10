# Portfólio — Jhonathan Domingues

Site estático (HTML, CSS e JS puros, sem build).

- `index.html`: home em layout bento.
- `projeto.html?repo=<nome>`: página de cada projeto. Busca na hora, pela API do GitHub, a descrição, as linguagens, as datas, a licença, os tópicos e o README completo, com imagens e diagramas Mermaid.

## Rodar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

## Adicionar ou editar projetos

Edite `js/projects.js`. Cada item tem:

| campo      | para quê                                                      |
|------------|---------------------------------------------------------------|
| `repo`     | nome exato do repositório no GitHub                           |
| `tag`      | linha curta no card (ex.: `python · ocr`)                     |
| `resumo`   | frase do card na home                                         |
| `capa`     | caminho de uma imagem dentro do repositório (opcional)        |
| `destaque` | `true` deixa o card grande no topo                            |

A página do projeto usa:
- **Título:** o primeiro `# Título` do README.
- **Descrição:** a descrição do repositório no GitHub.
- **Imagem de capa:** a primeira imagem do README.

Para mudar o que aparece lá, edite o README ou a descrição do repositório.

## Publicar no GitHub Pages

1. Crie um repositório (ex.: `JhonathanDomingues.github.io`) e envie estes arquivos.
2. Vá em **Settings → Pages → Deploy from a branch → main / root**.

## Observações

- A API do GitHub sem login permite 60 consultas por hora por visitante. Cada página de projeto faz 3 consultas e guarda o resultado por 1 hora na sessão. Se o limite estourar, a página mostra um aviso com o link para o repositório.
# portfolio

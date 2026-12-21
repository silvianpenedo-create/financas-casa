# Finanças da casa

Painel simples para ver entradas, gastos, cartões e empréstimos mês a mês, para a casa toda ou por pessoa.

## Como abrir

Dê dois cliques em `index.html`. Funciona no navegador, sem instalar nada e sem internet.

## Arquivos

- `index.html` e `app.js`: o painel em si. Não precisa mexer.
- `config.js`: ano e título.
- `dados-silvia.js`: os números da Silvia.
- `dados-marido.js`: os números do marido. Cada pessoa tem o seu arquivo, assim ninguém sobrescreve o do outro.

## Como o marido coloca os gastos dele

**Pelo painel:** aba Lançamentos, preencher o formulário (Quem: o nome dele), e no fim da página escolher o nome dele e clicar em Baixar arquivo. Depois, subir o arquivo baixado no GitHub no lugar de `dados-marido.js`.

**Direto no GitHub:** abrir `dados-marido.js`, clicar no lápis, copiar um dos exemplos do topo do arquivo, preencher e clicar em Commit changes.

Se for incluir uma terceira pessoa, crie um arquivo novo no mesmo formato e adicione uma linha `<script src="dados-novo.js"></script>` no `index.html`, antes de `app.js`.

## Como guardar no GitHub

1. Entrar em github.com, clicar em New repository, dar o nome `financas-casa` e marcar **Private**.
2. Em Add file, Upload files, enviar todos os arquivos desta pasta e clicar em Commit changes.
3. Para convidar o marido: Settings, Collaborators, Add people.

## Cuidados

- Deixe o repositório **privado**. Os números das suas finanças são sensíveis.
- Não use o GitHub Pages em repositório público com estes dados, porque qualquer pessoa conseguiria ver.
- Nunca coloque número de cartão, CPF, senhas ou dados de conta nos arquivos. Só nomes e valores.
- O que você adiciona pelo formulário fica salvo só no navegador usado. O arquivo do GitHub só muda quando você sobe o arquivo baixado.

## Como funcionam os valores

- Valor fixo: `valor`, mais `inicio` e, se terminar, `fim`. Exemplo: `{ "categoria": "Casa", "descricao": "Internet", "valor": 85, "inicio": "2027-01" }`.
- Valor diferente por mês (cartões): `porMes`, aceita um mês ("2027-03") ou uma faixa ("2027-03:2027-11").
- `estimado: true` mostra um ~ ao lado, para lembrar que o número não é exato.

# FinvistoTeste

Lugar para experimentar o visual novo sem mexer no Finvisto. No ar em https://finvistoteste.web.app

- Parte da versão 89 do Finvisto, a primeira com o visual novo. O Finvisto continua na raiz, com o tema original.
- Dados inventados (`src/exemplos.js`), guardados só no navegador (`src/local.js`). Não tem login nem Firebase.
- Montar: `python3 build.py` nesta pasta. Conferir: `node testes/abre.js`, `node testes/telas.js`, `node testes/leva3.js` e `node testes/leva4.js`.
- Enviar: basta mandar `finvisto-teste/site/` para a `main` (`.github/workflows/teste.yml`).

As telas novas ficam em `src/telas.js` e `src/telas.css`: Início em quadros, Lançamentos, Cartões, Fatura, Perfil, detalhe do lançamento, filtros, Contas, Gastos, Fluxo de caixa, Investimentos, Assinaturas, conversa, calendário, Gastos por categoria e Avisos. O resto vem de `src/planner.html`.

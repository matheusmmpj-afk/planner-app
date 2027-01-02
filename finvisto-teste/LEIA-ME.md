# FinvistoTeste

Lugar para experimentar o visual novo sem mexer no Finvisto. No ar em https://finvistoteste.web.app

- Parte da versão 89 do Finvisto, a primeira com o visual novo. O Finvisto continua na raiz, com o tema original.
- Dados inventados (`src/exemplos.js`), guardados só no navegador (`src/local.js`). Não tem login nem Firebase.
- Montar: `python3 build.py` nesta pasta. Conferir: `node testes/abre.js`, `node testes/telas.js`, `node testes/leva3.js`, `node testes/leva4.js`, `node testes/leva5.js`, `node testes/leva6.js`, `node testes/leva7.js`, `node testes/leva8.js`, `node testes/leva9.js`, `node testes/leva10.js` e `node testes/traz.js`.
- Enviar: basta mandar `finvisto-teste/site/` para a `main` (`.github/workflows/teste.yml`).

As telas novas ficam em `src/telas.js` e `src/telas.css`: Início em quadros, Lançamentos, Cartões, Fatura, Perfil, detalhe do lançamento, filtros, Contas, Gastos, Fluxo de caixa, Investimentos, Assinaturas, conversa, calendário, Gastos por categoria e Avisos. O resto vem de `src/planner.html`.

## Logos

`src/marcas.js` tem os desenhos que identificam lojas, serviços, bancos e cartões. As marcas são dos seus donos e aparecem só para a pessoa reconhecer de quem é o gasto; antes de vender o app, vale conferir as regras de uso de cada uma.

Origem dos desenhos: Simple Icons, CoreUI Brands e SVG Logos (CC0); Custom Brand Icons e theSVG (MIT nos arquivos; as marcas continuam dos donos); para boa parte das lojas brasileiras, a coleção detain/svg-logos, cópia do WorldVectorLogo, que não informa licença; para os bancos, Tgentil/Bancos-em-SVG, que não informa licença, e logos-bancos-br (MIT no código, desenhos dos sites oficiais e do Open Finance).

O logo do Savegnago foi vetorizado a partir de uma imagem do logo.

Algumas marcas não têm desenho aberto, como 99, Magalu, Rappi, Assaí, Atacadão, Drogasil, Ipiranga, Havan, Correios, Azul, Smart Fit, Wellhub, CPFL e Cemig: aqui é só o nome escrito numa cor parecida com a da marca, não o logo dela. São as linhas com tamanho 0 em `src/marcas.js`.

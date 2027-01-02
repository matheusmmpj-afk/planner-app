# Finvisto

Planner financeiro pessoal em app instalável (PWA). Os dados ficam no Firebase, dentro da conta de quem usa. Nada pessoal fica neste repositório.

- `src/planner.html`: telas e contas do app.
- `src/cloud.js`: login, nuvem, uso sem internet e cópia de segurança.
- `src/config.js`: endereço do projeto Firebase. Não é senha.
- `firestore.rules`: regras de acesso do banco. Copie para o console do Firebase quando mudar.
- `docs/`: o app pronto, servido pelo GitHub Pages. É gerado: não edite à mão.

Para gerar de novo: `npm install` e `npm run build`.

Testes: com o emulador do Firebase (`firebase emulators:start --project demo-p --only auth,firestore`) e `node testes/srv.js` rodando, use `node testes/rules.test.js` e `node testes/e2e.js`.

## Visual novo (versão 91 em diante)

`planner.html`, `telas.js`, `marcas.js`, `telas.css`, `extra.css`, `antes.js` e os ícones de `src/` são cópias idênticas de `finvisto-teste/src/`. O que só o Finvisto tem fica em `cloud.js` (login, nuvem, cópia, avisos), `tranca.js` (PIN e digital) e `nuvem.css`; as poucas trocas de texto entre os dois estão em `build.py`. Para levar uma novidade do teste: copie esses arquivos, some 1 em `VERSAO` (`cloud.js`) e rode `python3 build.py`.

Testes do visual: `finvisto-teste/testes/`. Testes de login e nuvem: `testes/` (emulador e `srv.js` ligados). `testes/virada.js` confere a ida e a volta entre a versão 90 e a nova.

O visual original está em `temas/finvisto-original/` e na ramificação `finvisto-v90-original`. Para voltar: `git checkout origin/finvisto-v90-original -- src docs build.py package.json testes`. Os dados não mudam de formato.

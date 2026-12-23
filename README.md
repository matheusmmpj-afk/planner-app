# Planner

Planner financeiro pessoal em app instalável (PWA). Os dados ficam no Firebase, dentro da conta de quem usa. Nada pessoal fica neste repositório.

- `src/planner.html`: telas e contas do planner.
- `src/cloud.js`: login, nuvem, uso sem internet e cópia de segurança.
- `src/config.js`: endereço do projeto Firebase. Não é senha.
- `firestore.rules`: regras de acesso do banco. Copie para o console do Firebase quando mudar.
- `docs/`: o app pronto, servido pelo GitHub Pages. É gerado: não edite à mão.

Para gerar de novo: `npm install` e `npm run build`.

Testes: com o emulador do Firebase (`firebase emulators:start --project demo-p --only auth,firestore`) e `node testes/srv.js` rodando, use `node testes/rules.test.js` e `node testes/e2e.js`.

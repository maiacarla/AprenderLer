# Sílaba Viva — Aprender a Ler (1.º Ano · Português de Portugal)

Aplicação educativa para alunos do 1.º ano aprenderem a ler as vogais (`a, e, i, o, u`) e as consoantes iniciais (`p, t, l, d, m`) com som, imagens interativas e progresso guardado no Firebase.

## Publicar online no GitHub Pages

1. Garante que o repositório contém o ficheiro `.github/workflows/deploy.yml` no ramo `main` (ou `master`). Se criares o workflow manualmente no separador **Actions** do GitHub, copia o conteúdo de `.github/workflows/deploy.yml`.
2. No repositório do GitHub, acede a **Settings > Pages**.
3. Em **Build and deployment > Source**, escolhe **GitHub Actions**.
4. O workflow instala as dependências com `npm install --legacy-peer-deps`, compila a pasta `dist/` com `VITE_STATIC_DEPLOY=true` e publica automaticamente o site no GitHub Pages.

## Autorizar o domínio no Firebase (para o login Google funcionar online)

1. Acede à [Consola do Firebase](https://console.firebase.google.com/) e abre o teu projeto.
2. Vai a **Authentication > Settings > Authorized domains**.
3. Clica em **Add domain** e adiciona `<TEU_UTILIZADOR>.github.io`.

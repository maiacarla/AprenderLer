# Sílaba Viva — Aprender a Ler (1.º Ano · Português de Portugal)

Aplicação educativa para alunos do 1.º ano aprenderem a ler as vogais (`a, e, i, o, u`) e as consoantes iniciais (`p, t, l, d, m`) com som, imagens interativas e progresso guardado no Firebase.

## Publicar online no GitHub Pages

1. Cria um repositório no GitHub (por exemplo `silaba-viva`) e envia este código para o ramo `main`:
   ```bash
   git init
   git add .
   git commit -m "Versão inicial Sílaba Viva"
   git branch -M main
   git remote add origin https://github.com/<TEU_UTILIZADOR>/<TEU_REPOSITORIO>.git
   git push -u origin main
   ```
2. No repositório do GitHub, acede a **Settings > Pages**.
3. Em **Build and deployment > Source**, escolhe **GitHub Actions**.
4. O workflow `.github/workflows/deploy.yml` compila automaticamente a pasta `dist/` e publica o site em `https://<TEU_UTILIZADOR>.github.io/<TEU_REPOSITORIO>/`.

## Autorizar o domínio no Firebase (para o login Google funcionar online)

1. Acede à [Consola do Firebase](https://console.firebase.google.com/) e abre o teu projeto.
2. Vai a **Authentication > Settings > Authorized domains**.
3. Clica em **Add domain** e adiciona `<TEU_UTILIZADOR>.github.io`.

# Conectar o Mercado Pago

O Access Token dá acesso à sua conta, por isso ele **não** fica no site. Ele fica numa ponte gratuita na Cloudflare.

1. Em mercadopago.com.br/developers, entre em **Suas integrações**, crie uma aplicação e copie o **Access Token de produção**.
2. Em dash.cloudflare.com, crie um **Worker** (modelo Hello World) e publique.
3. Toque em **Editar código**, apague tudo, cole o conteúdo de `mercadopago-worker.js` e publique.
4. No Worker, em **Settings > Variables and Secrets**, adicione:
   - `MP_TOKEN` (Secret): o Access Token
   - `SENHA` (Secret): uma senha nova, longa, com 12 ou mais caracteres
   - `ORIGEM` (Text): o endereço do seu site, só o começo, sem barra no final (ex.: `https://seuusuario.github.io`)
5. No Radar Local, abra a aba **Dinheiro**, cole o endereço do Worker e a `SENHA`.

Nunca envie o Access Token no chat, em print ou para o GitHub.

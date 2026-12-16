# DESPERTAR 2027 — Página de vendas

Página estática (HTML + CSS + JS, sem build). Funciona em qualquer hospedagem
(Hostinger, Netlify, Vercel, GitHub Pages, servidor próprio): basta enviar a pasta.

## Antes de publicar

1. **Link do checkout** — abra `js/config.js` e cole o link em `checkoutUrl`.
   Todos os botões de compra passam a apontar para ele. Enquanto estiver vazio,
   os botões levam até a seção de oferta (`#oferta`).
2. **Rodapé** — em `js/config.js`, preencha `footerLinks` (termos, privacidade, contato).
   Os dados da empresa (razão social, CNPJ etc.) entram no rodapé do `index.html`,
   no comentário indicado.
3. **Domínio** — a página é publicada em `https://cristinadacostaterapeuta.com.br/despertar-2027/`
   (pasta `public_html/despertar-2027` na Hostinger). Se mudar o endereço, ajuste
   `<link rel="canonical">` e `og:url` no `index.html`.

## Publicação automática

Cada push na `main` publica a página na Hostinger (pasta `domains/cristinadacostaterapeuta.com.br/public_html/despertar-2027/`)
pelo workflow `.github/workflows/deploy-hostinger.yml`. Ele precisa dos segredos
`FTP_SERVER`, `FTP_USERNAME` e `FTP_PASSWORD` em Settings > Secrets and variables > Actions.
Sem eles, o workflow só avisa e não publica nada.

## Estrutura

```
index.html            conteúdo e marcação semântica (11 seções)
css/tokens.css        cores, tipografia, espaçamentos, movimento
css/base.css          reset, tipografia base, acessibilidade, animações de revelação
css/components.css    botões, marca, arco, cabeçalho, barra fixa de compra (mobile)
css/sections.css      layout de cada seção, na ordem da página
css/motion.css        animações de rolagem (palavras, letras, fotos, fios, leitura progressiva)
js/config.js          link de checkout e links do rodapé (edite aqui)
js/main.js            entrada do hero, revelação, linha da jornada, parallax, barra fixa
assets/favicon.svg    ícone
```

## Imagens

As fotografias vêm da Unsplash (licença Unsplash, uso comercial gratuito) e são
servidas já otimizadas pela CDN da Unsplash (`auto=format`, tamanhos responsivos).
Para usar fotos próprias, troque as URLs `images.unsplash.com/...` no `index.html`.

## Testar localmente

```
python -m http.server 5173
```
e abra http://localhost:5173

## Animações

As animações respeitam a preferência "movimento reduzido" do sistema
(no Windows: Configurações > Acessibilidade > Efeitos visuais > Efeitos de animação).
Com ela ativada, a página aparece completa e estática.

Para ver as animações mesmo assim (por exemplo, para apresentar a página),
abra o endereço com `?motion=on` no final: `http://localhost:5173/?motion=on`.

Ao mudar CSS ou JS depois de publicar, aumente o número `?v=` nos links do
`index.html` para que os navegadores baixem a versão nova.

# Site HIGIVARO

Site estático em 5 páginas, com estilo e script compartilhados.

- `index.html`: início (slides, números, marcas, categorias, resumo das páginas).
- `catalogo.html`: catálogo completo (busca, filtro por categoria; aceita `?cat=` e `?q=` na URL).
- `produto.html?c=<código>`: página de cada produto (foto, preço de varejo, quantidade, dados estruturados para o Google).
- `empresas.html`: empresas e órgãos públicos.
- `entrega.html`: entrega e como comprar.
- `sobre.html`: quem somos.
- `style.css` e `app.js`: visual e comportamento de todas as páginas.
- `produtos.json`: lista de produtos (código, nome, marca, embalagem, categoria, tem foto), sem preços.
- Pedido pelo site (desde 20/12/2026): o `app.js` lê na função `site` do sistema (`?f=precos`) quais produtos dá para pedir (e o preço de varejo, quando o dono liberar: hoje o preço está segurado e não aparece) e envia o pedido do cliente (lista "Meu pedido") para a mesma função, que cria um orçamento em rascunho no sistema e avisa no celular. O feed do Google Merchant Center (Google Shopping grátis), desligado enquanto o preço estiver segurado, é `https://mhwilrexiplamaziufmm.supabase.co/functions/v1/site?f=google`. Nada de chave ou senha aqui: a função é pública e só aceita pedidos vindos deste site.
- `img/logo.png` e `img/p/<codigo>.jpg`: logo e fotos dos produtos.
- `sitemap.xml` e `robots.txt`: apontam para https://higivarooficial.github.io/
- `index-v1.html`: versão antiga (backup); pode ser apagada.

Os arquivos são gerados à mão; todos os links são relativos, então funcionam em subpasta (GitHub Pages). Para publicar, envie o conteúdo desta pasta para o repositório. Para atualizar o catálogo, regenere `produtos.json` e copie as fotos novas para `img/p/`.

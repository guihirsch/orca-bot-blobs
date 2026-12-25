# Bot Blobs

Plugin do Orca para criar avatares de bots no estilo do Bot Inok: blobs 3D brilhantes, animados e expressivos. A arte é vetorial e gerada por código neste plugin (sem arquivos do Bot Inok, que é um produto pago de Alan, [@alanomrv](https://x.com/alanomrv)).

![Capa do Bot Blobs](docs/listing/cover.webp)

## Instalar do GitHub

Requer Orca Desktop 1.4.246 ou mais recente, com plugins ligados em **Configurações → Plugins**.

```sh
orca plugin install guihirsch/orca-bot-blobs --json
```

O Orca mostra o repositório, o autor e o acesso pedido (só um painel isolado, sem capabilities). Rode de novo com o `--approve <fingerprint>` devolvido pelo comando. Depois abra o painel **Bot Blobs** na barra lateral direita.

## O que faz

- **16 formas:** 6 clássicas (Bola, Cubo/Squircle, Ovo, Ameba, Coração e Estrela), 5 macias (Nuvem, Flor, Trevo, Fantasma e Triângulo) e 5 novas (Gota, Cápsula, Medusa, Polvo e Losango), todas gordinhas, arredondadas e com silhuetas revisadas para ficarem reconhecíveis até 32 px em todas as texturas.
- **6 estilos prontos 3D macios sobre fundo Meia-noite:** Squircle Menta (feijão), Nuvem Rosa (pontos), Trevo Pêssego (feijão), Flor Lavanda (pontos), Fantasma Turquesa (feijão) e Triângulo Coral (feijão), além de **Sortear** e **Redefinir**. O padrão do plugin e o botão Redefinir abrem em Soft 3D + Nuvem + Feijão + verde-menta + fundo Meia-noite.
- **Avatar pelo nome do bot:** digite o nome (ex.: “Orca”, “Escritório”, “Axis Coordenação”) e clique em **Gerar**; o mesmo nome sempre gera o mesmo avatar e nomes diferentes geram personagens variados. Todo avatar gerado usa a textura **Soft 3D**, formas novas (Nuvem, Flor, Trevo, Fantasma, Triângulo, Bola ou Ameba), rostos Feijão ou Pontos, cores pastel e fundo Meia-noite ou Grafite, sempre com contraste de rosto garantido. Ideia inspirada no [Winkfold](https://winkfold.akoder.xyz) (MIT), com implementação própria.
- **6 estilos de rosto:** Clássico (olhos em pílula), Feijão (dois olhos altos em cápsula, sem boca parada — boca só em fala/reações), Pontos (três pontos escuros lado a lado, como a referência; o ponto central vira boca na fala e some ao dormir), Redondo, Pixel e Travesso, combináveis com qualquer forma, textura, cor e cor de olhos/boca.
- **Olhos que seguem o cursor:** na prévia, os olhos acompanham o ponteiro com suavidade (e voltam ao centro quando ele sai); pausar mantém o olhar. A opção de sistema *reduzir movimento* abre o painel pausado e desliga as transições.
- **6 texturas:** **Soft 3D** (silicone/gel 3D macio: gradiente de volume, luz superior difusa, bisel interno com brilho de borda, reflexo suave, sombra de contato, grão fino sutil e olhos de borda levemente suave — textura principal e padrão), **Brilhante** (gel/resina/balinha 3D premium: gradiente radial rico de volume, luz interna e subsuperfície atravessando a base, aro translúcido com brilho de borda, reflexo principal curvo e nítido acompanhando a curvatura, reflexo secundário menor, bounce suave, sombra de contato e olhos em gradiente gelo sem estourar o branco), **Pelúcia** (feltro/pelúcia densa e matte: milhares de fios vetoriais longos e visíveis de 14–34 px em camadas de subpelo escuro, pelo médio, pontas claras e brilhos discretos, escovados radialmente a partir de uma coroa no topo, com uma camada densa de microfibras contínuas e onduladas de 5–14 px; textura de feltro felpudo, silhueta gordinha com irregularidade sutil, halo generoso de penugem fina de 3–10 px em volta e volume profundo com luz no topo-esquerda, sombra na base/direita e bounce suave; olhos de feltro em almofada matte de creme quente `#F2EADB` com grão sutil, sombra suave e borda felpuda, boca e sobrancelhas em fio costurado ou almofada de feltro; customizados escuros ficam matte sem brilho; blush rosado e limpo; creme automático nos corpos coloridos e tinta escura nos muito claros, sem anel pontilhado nem caracóis), **Vidro** (vidro/acrylic cristalino com espessura: corpo translúcido que deixa o fundo aparecer com refração ondulada, tinta de vidro, aro com dupla luz fresnel e sombra interna, reflexos longos e curvos, faixa diagonal suave, cáustica concentrada na base/lado oposto, microbolhas e ondulação sutil; olhos em tinta azul-marinho `#0B1422` ou branco-gelo pelo maior contraste contra o corpo), **Fosco** (vinil/adesivo/papercut minimalista: cor quase sólida com gradiente mate leve, microgrão de papel quase imperceptível, bisel/contorno interno sutil de 1–2%, brilho curvo mínimo e sombra de contato discreta), **Massinha** (argila/polymer clay artesanal: luz difusa ampla, bisel gordinho, oclusão suave, grão fino procedural, ondulações e marcas sutis de dedo/espátula determinísticas por forma, cores limpas; olhos, boca e sobrancelhas como peças de massinha prensadas em creme quente `#F8F1E4` — ou tinta em corpos muito claros — com sombra de encaixe, sem brilho duro, e blush rosado de verdade). Soft 3D e Pelúcia mantêm o acabamento anterior. As texturas Fosco, Pelúcia e Vidro são inspiradas nos materiais do Open Bot Avatar; a Pelúcia segue o visual felpudo/needle-felted dos personagens do OpenBot ([openbot.run](https://openbot.run/pt)), usados só como referência visual. Implementação própria em SVG vetorial gerado por código, determinística por forma, sem dependências, assets ou código externos.
- **Cor livre:** 14 cores prontas (incluindo Menta, Rosa Pastel, Pêssego, Lavanda, Turquesa e Coral inspiradas na referência), seletor de cor e campo hex (aceita 3 ou 6 dígitos) para o corpo.
- **Rosto editável:** cor dos olhos e da boca separadamente, com opção **Auto** (segue a textura: tinta escura azul-marinho `#0D1828` em corpos claros e creme em corpos escuros no Soft 3D; branco em gradiente no Brilhante; creme ou azul-marinho `#1E2836` na Pelúcia; creme quente `#F8F1E4` ou tinta em corpos muito claros na Massinha; azul-marinho `#0B1422` ou branco-gelo no Vidro, sempre pelo maior contraste; tinta ou creme no Fosco), 4 cores prontas que aplicam aos dois e campo hex para cada um. Quando o contraste com o corpo fica baixo, aparece um aviso com botão **Sugerir cor**.
- **6 estados animados:** Parado (pisca), Ouvindo (ondas), Pensando (bolinhas), Falando (boca mexe), Buscando (olhos varrem e arco gira), Dormindo (olhos fechados e Zzz).
- **5 reações:** Coração, Riso, Uau, Festa e Tontura. Clique no bot da prévia para sortear uma.
- **Fundo:** 6 sólidos (Meia-noite agora é quase preto, `#0B0D10`), 3 gradientes, cor personalizada e transparente.
- **Exportação:** PNG em 512 px ou 1024 px, quadrado inteiro ou círculo com cantos transparentes, e também **SVG** vetorial. O arquivo guarda o quadro visível na hora do clique; pause para escolher uma pose específica.
- **Ajustes lembrados:** forma, textura, cor do corpo, cores dos olhos e da boca, fundo, formato, tamanho e estado ficam salvos no armazenamento local do painel.
- **Prévia leve:** a página monta o SVG pesado uma vez (defs, grão, filtros e milhares de fios da pelúcia) e, a cada quadro, atualiza só o grupo animado (corpo, rosto, sombra e partículas); os filtros e o pelo ficam estáticos na cena.
- **Enquadramento cheio:** o SVG usa um recorte fechado ao redor do personagem (viewBox 680 de 1024), para o avatar exportado preencher o ícone do bot em tamanho parecido com os outros mascotes do Orca.
- **Bilíngue:** a interface segue o idioma do Orca (`orca.locale`): português quando o Orca está em pt-BR/pt-PT e inglês nos demais idiomas, com todos os nomes de formas, texturas, rostos, cores e estilos traduzidos.

O plugin não pede nenhuma capability do Orca: usa só o painel isolado (`sandboxed-ui`) e o diálogo `orca.files.saveAs` para salvar o PNG ou o SVG.

## Instalar para desenvolvimento

```sh
orca plugin dev load ~/Documentos/GitHub/bot-blobs --json
```

Se pedir aprovação, rode de novo com o `--approve <fingerprint>` que o comando devolver. Depois abra o painel **Bot Blobs** na barra lateral direita (`orca plugin open local.bot-blobs --panel studio`). Ao terminar uma sessão de edição, `orca plugin dev unload ~/Documentos/GitHub/bot-blobs --json`.

## Usar como foto do bot

1. Escolha forma, textura, cor, estado, reação e formato.
2. Salve o PNG em **512 px**.
3. Abra as configurações do bot e envie o PNG no seletor de foto. O Orca ainda não expõe API de plugin para trocar o avatar diretamente.

## Desenvolvimento

Sem etapa de build: `.mjs` roda como está. A cena SVG fica em `panel/scene.mjs` (pura, sem DOM) e a interface em `panel/app.mjs`.

```sh
orca plugin validate . --json
orca plugin inspect . --json
orca plugin test . --json
orca plugin check . --json
orca plugin shot local.bot-blobs --panel studio --width 380 --out /tmp/bot-blobs.png --json
```

O ícone `assets/icon.png` e a capa `docs/listing/cover.webp` usam renders do próprio `composeSvg`. A licença é MIT (`LICENSE`). `tests/visual.test.mjs` renderiza as 16 formas nas 6 texturas, closes de material, fundos escuro/claro/transparente, corpo escuro com rosto creme, formatos quadrado/círculo, cor personalizada, casos de Pelúcia e exportações de 512/1024 px no Chrome headless e confere volume, olhos, boca, material, halo, fundo, enquadramento e pixels; se o Chrome não estiver instalado, esse teste é pulado.

---

# Bot Blobs (English)

An Orca plugin for animated bot avatars in the spirit of Bot Inok: glossy 3D blobs, with fully code-generated vector art (no Bot Inok files — that is a paid product by Alan, [@alanomrv](https://x.com/alanomrv)).

![Bot Blobs cover](docs/listing/cover.webp)

## Install from GitHub

Requires Orca Desktop 1.4.246 or later, with plugins enabled in **Settings → Plugins**.

```sh
orca plugin install guihirsch/orca-bot-blobs --json
```

Orca shows the repository, author and requested access (one sandboxed panel, no capabilities). Run the command again with the returned `--approve <fingerprint>`. Then open the **Bot Blobs** panel in the right sidebar.

## Features

- **16 shapes:** 6 classic (Ball, Cube/Squircle, Egg, Blob, Heart and Star), 5 soft (Cloud, Flower, Clover, Ghost and Triangle) and 5 new (Drop, Capsule, Jellyfish, Octopus and Diamond), all chubby, rounded and with refined silhouettes that stay recognisable down to 32 px in every texture.
- **6 ready soft 3D styles on a Midnight background:** Mint Squircle (bean), Pink Cloud (dots), Peach Clover (bean), Lavender Flower (dots), Turquoise Ghost (bean) and Coral Triangle (bean), plus **Shuffle** and **Reset**. The plugin default and Reset open on Soft 3D + Cloud + Bean + mint green + Midnight.
- **Avatar from the bot name:** type a name (e.g. “Orca”, “Office”, “Axis Coordenação”) and click **Generate**; the same name always yields the same avatar and different names get varied characters. Every generated avatar uses the **Soft 3D** texture, new shapes (Cloud, Flower, Clover, Ghost, Triangle, Ball or Amoeba), Bean or Dots faces, pastel colours and a Midnight or Graphite background, always with guaranteed face contrast. Idea inspired by [Winkfold](https://winkfold.akoder.xyz) (MIT), independently implemented.
- **6 face styles:** Classic (pill eyes), Bean (two tall capsule eyes, no mouth at rest — mouth only when talking or reacting), Dots (three dark dots in a row like the reference; the centre dot becomes the mouth while talking and hides while sleeping), Round, Pixel and Cheeky, combinable with any shape, texture, colour and eye/mouth colour.
- **Cursor-aware eyes:** in the preview the eyes gently follow the pointer and return to centre when it leaves; pausing keeps the current gaze. The system *reduce motion* setting starts the panel paused and disables transitions.
- **6 textures:** **Soft 3D** (soft silicone/gel 3D: volume gradient, diffuse top light, inner bevel with rim glow, soft sheen, contact shadow, subtle fine grain and slightly softened eye edges — the main, default texture), **Glossy** (premium resin/gel/candy 3D: rich radial volume gradient, inner light and subsurface glow through the base, translucent rim with edge gleam, crisp curved main reflection following the curvature, smaller secondary reflection, soft bounce, contact shadow and ice-gradient eyes that keep the colour vivid), **Plush** (dense matte plush: thousands of long visible 14–34 px vector fibres layered as dark undercoat, mid coat, light tips and restrained glints, brushed radially from a crown at top centre, plus a dense layer of continuous wavy 5–14 px microfibres; matted felt nap, chubby gently irregular silhouette, generous 3–10 px fine fuzzy halo and deep volume lighting with top-left light, bottom/right shade and a soft bounce; matte felt-pad eyes in warm cream `#F2EADB` with subtle grain, soft shadow and fuzzy rim, plus stitched-thread or felt-pad mouths and brows; dark custom pads stay matte without highlights; clean rosy cheek blush; automatic cream on colourful bodies and dark ink on very light ones, with no dotted rings or inner curls), **Glass** (crystalline glass/acrylic with thickness: translucent body letting the background show through with rippled refraction, glass tint, double-light fresnel rim and inner shade, long curved highlights, soft diagonal reflection band, caustic concentrated at the base/opposite side, micro bubbles and subtle ripple; eyes in navy ink `#0B1422` or ice white chosen for best contrast against the body), **Matte** (minimalist vinyl/sticker/papercut: near-solid colour with a light matte gradient, barely perceptible paper micrograin, subtle 1–2% bevel/inner contour, minimal curved highlight and discreet contact shadow), **Clay** (handmade polymer clay: broad diffuse light, chubby bevel, soft occlusion, fine procedural grain, deterministic per-shape finger/spatula undulations and marks, clean colours; eyes, mouth and brows as pressed clay pieces in warm cream `#F8F1E4` — or ink on very light bodies — with seating shadow and no hard shine, plus truly rosy cheek blush). Soft 3D and Plush keep their previous finish. Matte, Plush and Glass are inspired by Open Bot Avatar materials; Plush follows the needle-felted look of OpenBot characters ([openbot.run](https://openbot.run/en)), used only as visual reference. Original code-generated deterministic vector SVG, with no dependencies, external assets or third-party code.
- **Body colour:** 14 presets (including reference-inspired Mint, Pastel Pink, Peach, Lavender, Turquoise and Coral), colour picker and hex field (3 or 6 digits).
- **Editable face:** separate eye and mouth colours with an **Auto** mode (follows the texture: navy ink `#0D1828` on light bodies and cream on dark bodies in Soft 3D; ice-gradient white in Glossy; cream or navy `#1E2836` in Plush; warm cream `#F8F1E4` or ink on very light bodies in Clay; navy `#0B1422` or ice white in Glass, always picked for best contrast; ink or cream in Matte), 4 quick colours for both and a hex field for each. Low contrast against the body shows a warning with a **Suggest color** button.
- **6 animated states:** Idle (blink), Listening (ripples), Thinking (dots), Talking (moving mouth), Searching (scanning eyes and rotating arc), Sleeping (closed eyes and Zzz).
- **5 reactions:** Heart, Laugh, Wow, Party and Dizzy. Click the preview bot to play a random one.
- **Background:** 6 solids (Midnight is now near-black, `#0B0D10`), 3 gradients, custom colour and transparent.
- **Export:** PNG at 512 or 1024 px, full square or circle with transparent corners, plus vector **SVG**. The file keeps the frame visible when you click save; pause to pick a specific pose.
- **Bilingual UI:** follows Orca's language (`orca.locale`): English everywhere except Portuguese Orca locales, which get pt-BR, with every shape, texture, face, colour and style label translated.
- **Light preview and full framing:** the heavy SVG is built once (defs, grain, filters and thousands of plush fibres) and only the animated group is patched per frame; filters and fur stay static in the scene. A tight viewBox around the character makes exported avatars fill the bot icon like other Orca mascots.
- **No capabilities:** sandboxed UI panel; saving uses only `orca.files.saveAs`.

## Use as a bot picture

1. Pick shape, texture, colour, state, reaction and format.
2. Save the PNG at **512 px**.
3. Open the bot settings and upload the PNG in the picture picker. Orca does not yet expose a plugin API to replace the avatar directly.

## Development

No build step: `.mjs` files run as-is. The SVG scene is in `panel/scene.mjs` (pure, no DOM), translations in `panel/i18n.mjs`, and the UI in `panel/app.mjs`.

```sh
orca plugin validate . --json
orca plugin test . --json
orca plugin check . --json
```

The icon `assets/icon.png` and cover `docs/listing/cover.webp` use renders from `composeSvg`. License: MIT (`LICENSE`). `tests/visual.test.mjs` renders all 16 shapes in all 6 textures, material close-ups, dark/light/transparent backgrounds, a dark body with a cream face, square/circle formats, custom colour, Plush cases and 512/1024 px exports in headless Chrome and checks volume, eyes, mouth, material, halo, background, framing and pixels; it is skipped when Chrome is not installed.

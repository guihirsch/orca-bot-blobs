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

- **6 formas:** Bola, Cubo, Ovo, Ameba, Coração e Estrela.
- **Estilos prontos:** 6 combinações de um clique (Azul Brilhante, Rosa Pelúcia, Verde Massinha, Vidro Ciano, Coral Fosco, Roxo Neon), botão **Sortear** e **Redefinir** para voltar ao padrão.
- **Avatar pelo nome do bot:** digite o nome (ex.: “Orca”, “Escritório”) e clique em **Gerar**; o mesmo nome sempre gera o mesmo avatar (forma, textura, estilo de rosto, cor e fundo determinísticos) e nomes diferentes geram personagens diferentes, já com contraste de rosto garantido. Ideia inspirada no [Winkfold](https://winkfold.akoder.xyz) (MIT), com implementação própria.
- **4 estilos de rosto:** Clássico (olhos em pílula), Redondo (olhos maiores), Pixel (olhos quadradinhos) e Travesso (sobrancelhas e bochechas rosadas), combináveis com qualquer forma, textura, cor e cor de olhos/boca.
- **Olhos que seguem o cursor:** na prévia, os olhos acompanham o ponteiro com suavidade (e voltam ao centro quando ele sai); pausar mantém o olhar. A opção de sistema *reduzir movimento* abre o painel pausado e desliga as transições.
- **5 texturas:** Brilhante (gel glossy), **Pelúcia** (lã feltrada à agulha: fios encaracolados densos em três escalas, silhueta levemente irregular, halo de fios soltos nas bordas, sombreamento fosco e olhos de feltro costurados — creme nos corpos coloridos, escuros nos muito claros), Vidro (translúcido com reflexos e aro grosso), Fosco (chapado) e Massinha (argila fosca com grão fino). As texturas Fosco, Pelúcia e Vidro são inspiradas nos materiais do Open Bot Avatar (MIT); a Pelúcia segue o visual felpudo/needle-felted dos personagens do OpenBot ([openbot.run](https://openbot.run/pt)). Implementação própria em SVG.
- **Cor livre:** 8 cores prontas, seletor de cor e campo hex (aceita 3 ou 6 dígitos) para o corpo.
- **Rosto editável:** cor dos olhos e da boca separadamente, com opção **Auto** (segue a textura: branco no Brilhante/Massinha, creme ou escuro na Pelúcia, tinta escura no Vidro/Fosco), 4 cores prontas que aplicam aos dois e campo hex para cada um. Quando o contraste com o corpo fica baixo, aparece um aviso com botão **Sugerir cor**.
- **6 estados animados:** Parado (pisca), Ouvindo (ondas), Pensando (bolinhas), Falando (boca mexe), Buscando (olhos varrem e arco gira), Dormindo (olhos fechados e Zzz).
- **5 reações:** Coração, Riso, Uau, Festa e Tontura. Clique no bot da prévia para sortear uma.
- **Fundo:** 6 sólidos, 3 gradientes, cor personalizada e transparente.
- **Exportação:** PNG em 512 px ou 1024 px, quadrado inteiro ou círculo com cantos transparentes, e também **SVG** vetorial. O arquivo guarda o quadro visível na hora do clique; pause para escolher uma pose específica.
- **Ajustes lembrados:** forma, textura, cor do corpo, cores dos olhos e da boca, fundo, formato, tamanho e estado ficam salvos no armazenamento local do painel.
- **Prévia leve:** a página monta o SVG pesado uma vez (defs, fios e padrões) e, a cada quadro, atualiza só o grupo animado (corpo, rosto, sombra e partículas).
- **Enquadramento cheio:** o SVG usa um recorte fechado ao redor do personagem (viewBox 680 de 1024), para o avatar exportado preencher o ícone do bot em tamanho parecido com os outros mascotes do Orca.
- **Bilíngue:** a interface segue o idioma do Orca (`orca.locale`): português quando o Orca está em pt-BR/pt-PT e inglês nos demais idiomas.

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

O ícone `assets/icon.png` sai do próprio `composeSvg`. A licença é MIT (`LICENSE`). `tests/visual.test.mjs` renderiza as 5 texturas e uma variação escura no Chrome headless e confere pixels de olho, boca, corpo e fundo; se o Chrome não estiver instalado, esse teste é pulado.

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

- **6 shapes:** Ball, Cube, Egg, Blob, Heart and Star.
- **6 ready styles:** Bright Blue, Plush Pink, Clay Green, Cyan Glass, Matte Coral and Neon Purple, plus **Shuffle** and **Reset**.
- **Avatar from the bot name:** type a name (e.g. “Orca”, “Office”) and click **Generate**; the same name always yields the same avatar (shape, texture, face style, colour, background deterministic) while different names get different characters, with guaranteed face contrast. Idea inspired by [Winkfold](https://winkfold.akoder.xyz) (MIT), independently implemented.
- **4 face styles:** Classic (pill eyes), Round (larger eyes), Pixel (small square eyes) and Cheeky (eyebrows and rosy cheeks), combinable with any shape, texture, colour and eye/mouth colour.
- **Cursor-aware eyes:** in the preview the eyes gently follow the pointer and return to centre when it leaves; pausing keeps the current gaze. The system *reduce motion* setting starts the panel paused and disables transitions.
- **5 textures:** Glossy (jelly gloss), **Plush** (needle-felted wool with curled fibres at three scales, an irregular silhouette, loose fibre halo, matte shading and stitched felt eyes — cream on colourful bodies, dark on very light ones), Glass (translucent with highlights and a thick rim), Matte (flat) and Clay (matte clay with fine grain). Matte, Plush and Glass are inspired by Open Bot Avatar materials (MIT); Plush follows the needle-felted look of OpenBot characters ([openbot.run](https://openbot.run/en)). Original SVG implementation.
- **Body colour:** 8 presets, colour picker and hex field (3 or 6 digits).
- **Editable face:** separate eye and mouth colours with an **Auto** mode (follows the texture), 4 quick colours for both and a hex field for each. Low contrast against the body shows a warning with a **Suggest color** button.
- **6 animated states:** Idle (blink), Listening (ripples), Thinking (dots), Talking (moving mouth), Searching (scanning eyes and rotating arc), Sleeping (closed eyes and Zzz).
- **5 reactions:** Heart, Laugh, Wow, Party and Dizzy. Click the preview bot to play a random one.
- **Background:** 6 solids, 3 gradients, custom colour and transparent.
- **Export:** PNG at 512 or 1024 px, full square or circle with transparent corners, plus vector **SVG**. The file keeps the frame visible when you click save; pause to pick a specific pose.
- **Bilingual UI:** follows Orca's language (`orca.locale`): English everywhere except Portuguese Orca locales, which get pt-BR.
- **Light preview and full framing:** the heavy SVG is built once and only the animated group is patched per frame; a tight viewBox around the character makes exported avatars fill the bot icon like other Orca mascots.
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

The icon `assets/icon.png` comes from `composeSvg`. License: MIT (`LICENSE`). `tests/visual.test.mjs` renders every texture plus a dark variant in headless Chrome and checks eye, mouth, body, background and frame-fill pixels; it is skipped when Chrome is not installed.

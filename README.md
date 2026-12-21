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

O plugin não pede nenhuma capability do Orca: usa só o painel isolado (`sandboxed-ui`) e o diálogo `orca.files.saveAs` para salvar o PNG.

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

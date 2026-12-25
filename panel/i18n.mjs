// Shared translations for the panel and SVG titles. Portuguese is the default;
// any non-Portuguese Orca locale falls back to English.

export const LABELS = {
  shapes: {
    ball: ['Bola', 'Ball'],
    cube: ['Cubo', 'Cube'],
    egg: ['Ovo', 'Egg'],
    blob: ['Ameba', 'Amoeba'],
    heart: ['Coração', 'Heart'],
    star: ['Estrela', 'Star'],
    cloud: ['Nuvem', 'Cloud'],
    flower: ['Flor', 'Flower'],
    clover: ['Trevo', 'Clover'],
    ghost: ['Fantasma', 'Ghost'],
    triangle: ['Triângulo', 'Triangle'],
    drop: ['Gota', 'Drop'],
    capsule: ['Cápsula', 'Capsule'],
    jelly: ['Medusa', 'Jellyfish'],
    octopus: ['Polvo', 'Octopus'],
    diamond: ['Losango', 'Diamond']
  },
  textures: {
    soft: ['Soft 3D', 'Soft 3D'],
    gloss: ['Brilhante', 'Glossy'],
    plush: ['Pelúcia', 'Plush'],
    glass: ['Vidro', 'Glass'],
    flat: ['Fosco', 'Matte'],
    clay: ['Massinha', 'Clay']
  },
  states: {
    idle: ['Parado', 'Idle'],
    listening: ['Ouvindo', 'Listening'],
    thinking: ['Pensando', 'Thinking'],
    talking: ['Falando', 'Talking'],
    searching: ['Buscando', 'Searching'],
    sleeping: ['Dormindo', 'Sleeping']
  },
  reactions: {
    heart: ['Coração', 'Heart'],
    laugh: ['Riso', 'Laugh'],
    wow: ['Uau', 'Wow'],
    party: ['Festa', 'Party'],
    dizzy: ['Tontura', 'Dizzy']
  },
  colors: {
    '#2F8BFF': ['Azul', 'Blue'],
    '#19C2FF': ['Ciano', 'Cyan'],
    '#7C5CFF': ['Roxo', 'Purple'],
    '#FF4F9D': ['Rosa', 'Pink'],
    '#FF7A33': ['Laranja', 'Orange'],
    '#20C97A': ['Verde', 'Green'],
    '#B9E937': ['Limão', 'Lime'],
    '#FF4757': ['Vermelho', 'Red'],
    '#60CC8B': ['Menta', 'Mint'],
    '#F06BA6': ['Rosa Pastel', 'Pastel Pink'],
    '#F29B47': ['Pêssego', 'Peach'],
    '#8D68F4': ['Lavanda', 'Lavender'],
    '#57BFAD': ['Turquesa', 'Turquoise'],
    '#EE7648': ['Coral', 'Coral']
  },
  backgrounds: {
    nevoa: ['Névoa', 'Mist'],
    areia: ['Areia', 'Sand'],
    menta: ['Menta', 'Mint'],
    lilas: ['Lilás', 'Lilac'],
    noite: ['Meia-noite', 'Midnight'],
    grafite: ['Grafite', 'Graphite'],
    aurora: ['Aurora', 'Aurora'],
    porDoSol: ['Pôr do sol', 'Sunset'],
    esmeralda: ['Esmeralda', 'Emerald'],
    custom: ['Personalizado', 'Custom'],
    transparent: ['Transparente', 'Transparent']
  },
  faces: {
    white: ['Branco', 'White'],
    cream: ['Creme', 'Cream'],
    ink: ['Tinta', 'Ink'],
    pink: ['Rosa', 'Pink']
  },
  faceStyles: {
    classic: ['Clássico', 'Classic'],
    bean: ['Feijão', 'Bean'],
    dots: ['Pontos', 'Dots'],
    round: ['Redondo', 'Round'],
    pixel: ['Pixel', 'Pixel'],
    cheeky: ['Travesso', 'Cheeky']
  },
  styles: {
    menta: ['Squircle Menta', 'Mint Squircle'],
    nuvem: ['Nuvem Rosa', 'Pink Cloud'],
    trevo: ['Trevo Pêssego', 'Peach Clover'],
    flor: ['Flor Lavanda', 'Lavender Flower'],
    fantasma: ['Fantasma Turquesa', 'Turquoise Ghost'],
    triangulo: ['Triângulo Coral', 'Coral Triangle']
  }
};

export const MESSAGES = {
  'pt-BR': {
    'blob.title': 'Bot Blob {shape} · {texture} — {moment}',
    reset: 'Redefinir',
    'reset.title': 'Voltar aos ajustes padrão',
    'stage.hint': 'Clique no bot para ver uma reação.',
    'stage.preview': 'Prévia animada do bot: {shape}, textura {texture}, {state}{reaction}',
    'stage.reaction': ', reação {reaction}',
    'play.pause': 'Pausar animação',
    'play.resume': 'Retomar animação',
    'frame.rounded': 'PNG quadrado',
    'frame.circle': 'PNG redondo',
    'section.styles': 'Estilos',
    shuffle: 'Sortear',
    'shuffle.title': 'Aplicar um estilo aleatório',
    'name.label': 'Nome do bot',
    'name.placeholder': 'Ex.: Orca, Escritório',
    'name.generate': 'Gerar',
    'name.title': 'Gerar avatar determinístico pelo nome do bot',
    'section.faceStyle': 'Estilo do rosto',
    'section.shape': 'Forma',
    'section.texture': 'Textura',
    'section.color': 'Cor',
    otherColor: 'Outra cor',
    'color.picker.aria': 'Escolher cor personalizada',
    'color.hex.aria': 'Código hex da cor',
    'section.face': 'Rosto',
    'face.summaryAuto': 'segue a textura',
    'face.summaryCustom': 'personalizado',
    'face.autoAll': 'Automático',
    'face.autoAll.title': 'Voltar olhos e boca ao automático',
    'face.eyes': 'Olhos',
    'face.mouth': 'Boca',
    'face.auto': 'Auto',
    'face.eye.picker': 'Escolher cor dos olhos',
    'face.eye.hex': 'Código hex da cor dos olhos',
    'face.mouth.picker': 'Escolher cor da boca',
    'face.mouth.hex': 'Código hex da cor da boca',
    'face.presets.aria': 'Cores prontas para olhos e boca',
    'face.preset.aria': 'Olhos e boca: {name}',
    'warning.both': 'Pouco contraste nos olhos e na boca com o corpo',
    'warning.eye': 'Pouco contraste nos olhos com o corpo',
    'warning.mouth': 'Pouco contraste na boca com o corpo',
    'face.suggestOne': 'Sugerir cor',
    'face.suggestBoth': 'Sugerir cores',
    'section.state': 'Estado',
    'state.count': '6 estados animados',
    'section.reaction': 'Reação',
    'reaction.count': '5 reações',
    'section.background': 'Fundo',
    'bg.picker': 'Escolher cor de fundo personalizada',
    'bg.hex': 'Código hex do fundo',
    'section.export': 'Exportar',
    'size.aria': 'Tamanho do PNG',
    'save.png': 'Salvar PNG',
    'save.svg': 'Salvar SVG',
    'frame.hint.rounded': 'Salva o quadrado inteiro; o Orca arredonda os cantos.',
    'frame.hint.circle': 'Salva uma imagem redonda, com cantos transparentes.',
    'status.savedPng': 'PNG salvo.',
    'status.savedSvg': 'SVG salvo.',
    'status.saveFailed': 'Não foi possível salvar. {error}',
    'status.noSave': 'Salvar exige o Orca Desktop com frames isolados de plugin.',
    'png.encodeFailed': 'Falha ao codificar o PNG.',
    'png.tooBig': 'PNG acima de 2 MiB.',
    'hex.error': 'Digite uma cor hex de 3 ou 6 dígitos.',
    'details.summary': 'Como usar no bot',
    'details.p1': 'Salve o PNG em 512 px e envie a imagem nas configurações do bot (seletor de foto). O Orca não deixa o plugin trocar o avatar sozinho.',
    'details.p2': 'A animação existe só na prévia: o PNG guarda o quadro visível na hora do clique. Para uma pose específica, pause no estado ou na reação desejada e então salve. O SVG guarda o mesmo quadro em vetor, para outros tamanhos ou edição.',
    'aria.shapes': 'Formas',
    'aria.textures': 'Texturas',
    'aria.colors': 'Cores prontas',
    'aria.backgrounds': 'Fundos prontos',
    'aria.states': 'Estados',
    'aria.reactions': 'Reações',
    'aria.styles': 'Estilos prontos',
    'aria.frameGroup': 'Formato do PNG',
    'aria.faceStyles': 'Estilos do rosto'
  },
  en: {
    'blob.title': 'Bot Blob {shape} · {texture} — {moment}',
    reset: 'Reset',
    'reset.title': 'Restore default settings',
    'stage.hint': 'Click the bot to play a reaction.',
    'stage.preview': 'Animated bot preview: {shape}, {texture} texture, {state}{reaction}',
    'stage.reaction': ', {reaction} reaction',
    'play.pause': 'Pause animation',
    'play.resume': 'Resume animation',
    'frame.rounded': 'Square PNG',
    'frame.circle': 'Round PNG',
    'section.styles': 'Styles',
    shuffle: 'Shuffle',
    'shuffle.title': 'Apply a random style',
    'name.label': 'Bot name',
    'name.placeholder': 'e.g. Orca, Office',
    'name.generate': 'Generate',
    'name.title': 'Generate a deterministic avatar from the bot name',
    'section.faceStyle': 'Face style',
    'section.shape': 'Shape',
    'section.texture': 'Texture',
    'section.color': 'Color',
    otherColor: 'Custom',
    'color.picker.aria': 'Pick a custom color',
    'color.hex.aria': 'Color hex code',
    'section.face': 'Face',
    'face.summaryAuto': 'follows the texture',
    'face.summaryCustom': 'custom',
    'face.autoAll': 'Automatic',
    'face.autoAll.title': 'Reset eyes and mouth to automatic',
    'face.eyes': 'Eyes',
    'face.mouth': 'Mouth',
    'face.auto': 'Auto',
    'face.eye.picker': 'Pick eye color',
    'face.eye.hex': 'Eye color hex code',
    'face.mouth.picker': 'Pick mouth color',
    'face.mouth.hex': 'Mouth color hex code',
    'face.presets.aria': 'Ready colors for eyes and mouth',
    'face.preset.aria': 'Eyes and mouth: {name}',
    'warning.both': 'Low contrast in eyes and mouth against the body',
    'warning.eye': 'Low contrast in eyes against the body',
    'warning.mouth': 'Low contrast in mouth against the body',
    'face.suggestOne': 'Suggest color',
    'face.suggestBoth': 'Suggest colors',
    'section.state': 'State',
    'state.count': '6 animated states',
    'section.reaction': 'Reaction',
    'reaction.count': '5 reactions',
    'section.background': 'Background',
    'bg.picker': 'Pick a custom background color',
    'bg.hex': 'Background hex code',
    'section.export': 'Export',
    'size.aria': 'PNG size',
    'save.png': 'Save PNG',
    'save.svg': 'Save SVG',
    'frame.hint.rounded': 'Saves the full square; Orca rounds the corners itself.',
    'frame.hint.circle': 'Saves a round image with transparent corners.',
    'status.savedPng': 'PNG saved.',
    'status.savedSvg': 'SVG saved.',
    'status.saveFailed': 'Could not save. {error}',
    'status.noSave': 'Saving requires Orca Desktop with isolated plugin frames.',
    'png.encodeFailed': 'Failed to encode PNG.',
    'png.tooBig': 'PNG exceeds 2 MiB.',
    'hex.error': 'Enter a 3- or 6-digit hex color.',
    'details.summary': 'How to use it on a bot',
    'details.p1': 'Save the PNG at 512 px and upload it in the bot settings (picture picker). Orca does not let a plugin replace the avatar by itself.',
    'details.p2': 'The animation lives only in the preview: the PNG keeps the frame visible when you click save. For a specific pose, pause on the desired state or reaction and then save. The SVG keeps the same frame as vector art for other sizes or editing.',
    'aria.shapes': 'Shapes',
    'aria.textures': 'Textures',
    'aria.colors': 'Ready colors',
    'aria.backgrounds': 'Ready backgrounds',
    'aria.states': 'States',
    'aria.reactions': 'Reactions',
    'aria.styles': 'Ready styles',
    'aria.frameGroup': 'PNG format',
    'aria.faceStyles': 'Face styles'
  }
};

export function resolveLocale(tag) {
  return /^pt\b/i.test(String(tag || '')) ? 'pt-BR' : 'en';
}

const cache = new Map();

export function createI18n(localeTag) {
  const locale = resolveLocale(localeTag);
  if (cache.has(locale)) return cache.get(locale);
  const dict = MESSAGES[locale];
  const fallback = MESSAGES['pt-BR'];
  const label = category => id => {
    const row = LABELS[category]?.[id];
    if (!row) return String(id);
    return row[locale === 'pt-BR' ? 0 : 1];
  };
  const api = {
    locale,
    t(key, vars) {
      let text = dict[key] ?? fallback[key] ?? key;
      if (vars) text = text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
      return text;
    },
    shape: label('shapes'),
    texture: label('textures'),
    state: label('states'),
    reaction: label('reactions'),
    color: label('colors'),
    background: label('backgrounds'),
    facePreset: label('faces'),
    faceStyle: label('faceStyles'),
    style: label('styles')
  };
  cache.set(locale, api);
  return api;
}

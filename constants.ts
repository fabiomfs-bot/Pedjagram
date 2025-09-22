import type { Templates } from './types';

export const templates: Templates = {
    decades: {
        name: 'Viajante do Tempo',
        description: 'Veja você através das décadas.',
        icon: '⏳',
        isPolaroid: true,
        prompts: [
            { id: '1950s', base: 'Um retrato clássico e granulado em preto e branco dos anos 1950, com iluminação suave de estúdio e um ar de elegância atemporal.' },
            { id: '1960s', base: 'Uma foto vibrante no estilo da era Mod dos anos 1960, com cores saturadas de Kodachrome, padrões geométricos ousados e um toque de otimismo psicadélico.' },
            { id: '1970s', base: 'Um retrato com tons quentes e terrosos dos anos 1970, com um brilho suave e sonhador, como uma foto de filme desbotada pela luz do sol.' },
            { id: '1980s', base: 'Um retrato de estúdio dos anos 1980 com cores neon ousadas, um penteado dramático e um fundo com raios laser, capturando a energia vibrante da década.' },
            { id: '1990s', base: 'Uma foto no estilo grunge dos anos 1990, com iluminação suave e natural, um clima casual e autêntico, e a estética de uma câmera de filme point-and-shoot.' },
            { id: '2000s', base: 'Uma foto digital nítida e de alto contraste no estilo dos anos 2000, com cores brilhantes, um visual pop moderno e um leve brilho glamoroso.' },
        ]
    },
    styleLookbook: {
        name: "Lookbook de Estilo",
        description: "Sua sessão de fotos de moda pessoal.",
        icon: '👗',
        isPolaroid: false,
        styles: [
            'Clássico / Casual', 'Streetwear', 'Vintage', 'Gótico', 'Preppy', 'Minimalista', 
            'Athleisure', 'Old Money / Luxo Discreto', 'Boêmio (Boho)', 'Business Casual', 
            'Grunge anos 90', 'Cocktail / Formal'
        ],
        prompts: [
            { id: 'Look 1', base: 'uma foto de corpo inteiro, em pé' },
            { id: 'Look 2', base: 'uma foto de meio corpo, sorrindo' },
            { id: 'Look 3', base: 'uma foto espontânea andando' },
            { id: 'Look 4', base: 'uma foto mostrando detalhes do look' },
            { id: 'Look 5', base: 'uma pose sentada' },
            { id: 'Look 6', base: 'um close-up focado nos acessórios' },
        ]
    },
    eightiesMall: {
        name: "Sessão de Fotos anos 80",
        description: "Retratos totalmente demais dos anos 80.",
        icon: '📼',
        isPolaroid: false,
        prompts: [
            { id: 'Sorrindo', base: 'uma pose amigável e sorridente' },
            { id: 'Pensativo', base: 'uma pose pensativa, olhando para longe da câmera' },
            { id: 'Divertido', base: 'uma pose divertida, rindo' },
            { id: 'Sério', base: 'uma pose séria e dramática' },
            { id: 'Mão no Queixo', base: 'posando com a mão no queixo' },
            { id: 'Por Cima do Ombro', base: 'olhando para trás por cima do ombro' },
        ]
    },
    figurines: {
        name: 'Miniatura de Mim',
        description: 'Suas próprias estatuetas colecionáveis.',
        icon: '🧍‍♂️',
        isPolaroid: false,
        prompts: [
            { id: 'Bobblehead', base: 'Uma figura hiper-realista de bobblehead da pessoa com uma cabeça superdimensionada, com reflexos detalhados e textura de vinil, exibida em uma mesa de madeira polida ao lado de um teclado mecânico vintage.' },
            { id: 'Estatueta de Porcelana', base: 'Uma delicada estatueta de porcelana de souvenir da pessoa, com esmalte brilhante e rachaduras finas, pintada com cores brilhantes, sentada em um doily de renda em uma cômoda vintage com poeira sutil.' },
            { id: 'Action Figure Retrô', base: 'Uma action figure de plástico de estilo retrô dos anos 1980 da pessoa, com articulações visíveis e pintura levemente desgastada, posada em uma postura dinâmica em um diorama rochoso com musgo texturizado.' },
            { id: 'Figura de Vinil', base: 'Um brinquedo de arte de vinil colecionável e estilizado da pessoa com características minimalistas e um acabamento fosco, em pé em uma prateleira de metal cheia de outros brinquedos de designer.' },
            { id: 'Boneco de Pelúcia', base: 'Um boneco de pelúcia macio e fofo da pessoa com textura de tecido detalhada e costura visível, sentado em uma cama bem feita com lençóis de algodão amassados.' },
            { id: 'Arte Folclórica em Madeira', base: 'Uma figura de arte folclórica de madeira esculpida à mão da pessoa, com marcas de cinzel visíveis e pintada com detalhes rústicos e charmosos, em pé em um simples bloco de madeira em uma mesa de feira de artesanato coberta com um pano de juta.' },
        ]
    },
    hairStyler: {
        name: 'Estilista de Cabelo',
        description: 'Experimente novos penteados e cores.',
        icon: '💇‍♀️',
        isPolaroid: false,
        prompts: [
            { id: 'Curto', base: 'um penteado curto' },
            { id: 'Médio', base: 'um penteado de comprimento médio' },
            { id: 'Longo', base: 'um penteado longo' },
            { id: 'Liso', base: 'cabelo liso' },
            { id: 'Ondulado', base: 'cabelo ondulado' },
            { id: 'Cacheado', base: 'cabelo cacheado' },
        ]
    },
    impossibleSelfies: {
        name: 'Fotos Impossíveis',
        description: 'Fotos que desafiam a realidade.',
        icon: '🚀',
        isPolaroid: false,
        prompts: [
  { id: 'Soldado Romano em Batalha', base: 'O utilizador vestido como um soldado do Império Romano em plena batalha, com armadura metálica, escudo e gládio, cercado por poeira e lanças. Mantenha a expressão facial e a pose originais.' },
  { id: 'Estudante de Filosofia Grega', base: 'O utilizador como um estudante de filosofia na Grécia Antiga, sentado em degraus de mármore, com pergaminhos e uma tocha acesa ao lado, em meio a outros jovens filósofos. Preserve a luz e o local originais.' },
  { id: 'Tripulação de Pedro Álvares Cabral', base: 'O utilizador como parte da tripulação de Pedro Álvares Cabral, vestindo roupas náuticas do século XVI, com velas e o mar revolto ao fundo. Mantenha a pose e o rosto originais.' },
  { id: 'Discípulo de Cristo', base: 'O utilizador retratado como um dos discípulos de Cristo, com túnica simples e sandálias, reunido com outros seguidores à beira de uma fogueira no deserto. Preserve a postura e o cenário de luz da foto original.' },
  { id: 'Exército de Alexandre o Grande', base: 'O utilizador como um soldado do exército de Alexandre o Grande, com elmo de bronze e lança, marchando sob um céu dramático. Mantenha a pose e a expressão originais.' },
  { id: 'Soldado Alemão Segunda Guerra', base: 'O utilizador vestido como soldado alemão da Segunda Guerra Mundial, com uniforme de época, capacete e trincheiras ao fundo, em meio a fumaça de batalha. Mantenha o ambiente e a postura originais.' },
  { id: 'Guerreiro Maia', base: 'O utilizador como um guerreiro do Império Maia, com pinturas rituais e cocar de plumas, segurando uma lança de obsidiana em meio a ruínas cobertas de selva. Mantenha a pose original.' },
  { id: 'Caçador Neandertal', base: 'O utilizador representado como um caçador neandertal, com peles de animais, segurando uma lança de pedra em uma paisagem glacial. Preserve a expressão e a iluminação originais.' }
]
    },
    headshots: {
        name: "Retratos Profissionais",
        description: "Fotos de perfil profissionais.",
        icon: '💼',
        isPolaroid: false,
        prompts: [
            { id: 'Terno de Negócios', base: 'vestindo um terno de negócios escuro com uma camisa branca impecável' },
            { id: 'Smart Casual', base: 'vestindo um suéter de malha smart-casual sobre uma camisa de colarinho' },
            { id: 'Profissional Criativo', base: 'vestindo uma gola alta escura' },
            { id: 'Look Corporativo', base: 'vestindo uma camisa de botão azul clara' },
            { id: 'Brilhante e Moderno', base: 'vestindo um blazer colorido' },
            { id: 'Descontraído', base: 'vestindo uma camiseta simples de alta qualidade sob uma jaqueta casual' },
        ]
    },
};
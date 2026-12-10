import { useFormContext, useWatch } from 'react-hook-form';
import { Label } from '../ui/Label';
import { useLanguage } from '../../lib/i18n';

const textareaClass = "flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none";

/**
 * Assessment Interview step (shown only when ABA is requested).
 *
 * Backward compatibility rules:
 *  - Every field lives under `aba.interview.*`; old records simply have no such object.
 *  - Nothing is `required`.
 *  - Stored values are English ('yes' | 'no' | 'natural' | 'c-section') in every language.
 */
const IV = 'aba.interview.';

type Item =
  | { kind: 'text'; key: string; rows: number }
  | { kind: 'yesno'; key: string; detail: string }
  | { kind: 'radio'; key: 'deliveryType' };

const SECTIONS: { id: string; items: Item[] }[] = [
  {
    id: 'family',
    items: [
      { kind: 'text', key: 'siblings', rows: 2 },
      { kind: 'text', key: 'familySupport', rows: 2 },
      { kind: 'text', key: 'familyHistory', rows: 3 },
      { kind: 'radio', key: 'deliveryType' },
    ],
  },
  {
    id: 'health',
    items: [
      { kind: 'yesno', key: 'visionTested', detail: 'visionResults' },
      { kind: 'yesno', key: 'hearingTested', detail: 'hearingResults' },
      { kind: 'yesno', key: 'eatingConcerns', detail: 'eatingDetail' },
      { kind: 'text', key: 'adaptiveDevices', rows: 2 },
      { kind: 'text', key: 'seizures', rows: 3 },
    ],
  },
  {
    id: 'language',
    items: [
      { kind: 'text', key: 'commMode', rows: 3 },
      { kind: 'text', key: 'requests', rows: 3 },
      { kind: 'text', key: 'identifyFamily', rows: 2 },
      { kind: 'text', key: 'followDirections', rows: 2 },
      { kind: 'text', key: 'puzzles', rows: 2 },
      { kind: 'text', key: 'play', rows: 3 },
      { kind: 'text', key: 'friends', rows: 3 },
      { kind: 'text', key: 'motor', rows: 3 },
      { kind: 'text', key: 'directQuestions', rows: 2 },
      { kind: 'text', key: 'indirectQuestions', rows: 2 },
      { kind: 'text', key: 'conversation', rows: 3 },
    ],
  },
  {
    id: 'selfHelp',
    items: [
      { kind: 'text', key: 'dressing', rows: 2 },
      { kind: 'text', key: 'teeth', rows: 2 },
      { kind: 'text', key: 'handWashing', rows: 2 },
      { kind: 'text', key: 'chores', rows: 2 },
    ],
  },
  {
    id: 'environment',
    items: [{ kind: 'text', key: 'barriers', rows: 3 }],
  },
  {
    id: 'concerns',
    items: [
      { kind: 'text', key: 'noticeFirst', rows: 2 },
      { kind: 'text', key: 'mostImportant', rows: 3 },
      { kind: 'text', key: 'typicalDay', rows: 3 },
      { kind: 'text', key: 'difficultSituations', rows: 3 },
      { kind: 'text', key: 'worries', rows: 3 },
      { kind: 'text', key: 'settingsOccur', rows: 2 },
      { kind: 'text', key: 'antecedent', rows: 3 },
      { kind: 'text', key: 'response', rows: 3 },
      { kind: 'text', key: 'betterWorse', rows: 3 },
      { kind: 'text', key: 'dailyImpact', rows: 3 },
      { kind: 'text', key: 'struggle', rows: 3 },
      { kind: 'text', key: 'strategies', rows: 3 },
      { kind: 'text', key: 'ifImproved', rows: 3 },
    ],
  },
];

// Short-label questions shown label-left / answer-right on wide screens (saves vertical space).
const INLINE = new Set([
  'siblings', 'familySupport', 'noticeFirst', 'settingsOccur',
  'dressing', 'teeth', 'handWashing', 'chores',
]);

const TEXT = {
  en: {
    yes: 'Yes',
    no: 'No',
    interviewHeading: 'Assessment Interview',
    interviewIntro: "These questions come from our assessment interview. Answer what you can — write N/A for anything that doesn't apply.",
    answered: (n: number, m: number) => `${n} of ${m} answered`,
    sections: {
      family: 'Family & Background',
      health: 'Health, Vision & Hearing',
      language: 'General Language & Skills',
      selfHelp: 'Self-Help Skills (note if independent)',
      environment: 'Environmental & Cultural Factors',
      concerns: 'Parent / Caregiver Concerns',
    },
    deliveryType: 'Was your child delivered:',
    deliveryOptions: { natural: 'Naturally', 'c-section': 'C-section' },
    q: {
      siblings: 'Siblings (names and ages)',
      familySupport: 'Family support (e.g., grandparents)',
      familyHistory: 'Family history',
      visionTested: 'Has vision been tested?',
      visionResults: 'Results',
      hearingTested: 'Has hearing been tested?',
      hearingResults: 'Results',
      eatingConcerns: 'Eating concerns?',
      eatingDetail: 'If yes, describe',
      adaptiveDevices: 'Any adaptive physical devices?',
      seizures: 'Any seizure activity?',
      commMode: 'How does your child communicate?',
      requests: 'Can they ask for what they need?',
      identifyFamily: 'Can they identify family members or simple household furniture, etc.?',
      followDirections: 'Can they follow directions, identify items, and perform motor actions?',
      puzzles: 'Can they do puzzles, match items, and cross midline?',
      play: 'How does your child play?',
      friends: 'Does your child have friends?',
      motor: 'Tell us about gross, fine, and oral motor skills.',
      directQuestions: 'Is your child able to ask direct questions?',
      indirectQuestions: 'Is your child able to ask indirect questions?',
      conversation: 'Can your child sustain a conversation on a non-preferred topic?',
      dressing: 'Dressing',
      teeth: 'Brushing teeth',
      handWashing: 'Washing hands',
      chores: 'Chores',
      barriers: 'List any barriers to progress.',
      noticeFirst: 'When did you first start noticing these concerns?',
      mostImportant: 'What concerns about your child are most important to you right now?',
      typicalDay: 'What does a typical day with your child look like?',
      difficultSituations: 'What situations tend to be the most difficult for your child or your family?',
      worries: 'What behaviors or skills are you most worried about?',
      settingsOccur: 'In what settings do these concerns usually occur (home, school, community)?',
      antecedent: 'What usually happens right before the behavior or difficulty starts?',
      response: 'How do you usually respond when it happens?',
      betterWorse: 'What seems to make the situation better and/or worse?',
      dailyImpact: "How are these concerns affecting your child's daily life?",
      struggle: 'What activities or situations does your child struggle with the most?',
      strategies: 'Have you tried any strategies or supports before?',
      ifImproved: 'If things improved, what would that look like for your child and your family?',
    },
    hint: {
      seizures: 'Include the date of the last seizure, how often they happen, how long they last, and whether a safety plan is in place.',
      commMode: 'For example: non-verbal, 1–2 word phrases, complete sentences, ASL, PECS. If non-verbal, can they imitate sounds? If so, list the sounds.',
      requests: 'Attention, an item, a break, to stop, or information. Can they also describe an event?',
      play: 'Independent, parallel, joint, or cooperative — and for how long?',
      friends: 'Do they take part in community activities (sports, Scouts, church)?',
      directQuestions: 'For example: "What is your name?", "Where do you live?"',
      indirectQuestions: 'For example: "Why?", "When?"',
      conversation: 'Please give details.',
      strategies: 'What worked or didn\'t work? If none, that\'s okay — write N/A.',
      familyHistory: 'Medical or behavioral health.',
      barriers: 'Related to environmental or cultural factors.',
      chores: 'If yes, which ones?',
    },
    ph: {
      siblings: 'e.g. Maria (8), Daniel (3)',
      familySupport: 'e.g. Grandparents help with pick-up and watch him on weekends',
      familyHistory: 'e.g. Anything that runs in the family, such as ADHD, autism, anxiety, or learning differences',
      visionResults: 'e.g. Eye exam in 2024, glasses prescribed / normal',
      hearingResults: 'e.g. Passed newborn screening; hearing test in 2023 was normal',
      eatingDetail: 'e.g. Very picky, only eats about 10 foods, gags on certain textures',
      adaptiveDevices: 'e.g. Glasses, hearing aids, orthotics, communication device, or "None"',
      seizures: 'e.g. None, or: last seizure March 2024, about once a year, 2 minutes, safety plan from neurologist',
      commMode: 'e.g. Uses 1–2 word phrases like "more juice"; imitates sounds such as "ba" and "ma"',
      requests: 'e.g. Says "help" to ask for items; hands us things to ask for a break; can tell us about school in a few words',
      identifyFamily: 'e.g. Points to mom, dad, and grandma; knows table, chair, and couch',
      followDirections: 'e.g. Follows "sit down" and "get your shoes"; needs gestures for 2-step directions',
      puzzles: 'e.g. Does 4-piece puzzles; matches same colors and shapes',
      play: 'e.g. Plays alone with trains for about 10 minutes; plays next to siblings but not with them',
      friends: 'e.g. One friend from school; goes to Sunday school and soccer',
      motor: 'e.g. Runs and climbs well; holds a crayon with a fist grip; chews with mouth open',
      directQuestions: 'e.g. Asks "What\'s that?" but not "What is your name?"',
      indirectQuestions: 'e.g. Asks "why" often; does not yet ask "when" questions',
      conversation: 'e.g. Talks about dinosaurs for a long time; changes the subject when we talk about school',
      noticeFirst: 'e.g. Around age 2, when he stopped adding new words',
      mostImportant: 'e.g. Not talking much, hitting when frustrated, trouble making friends',
      typicalDay: 'e.g. Wakes at 7, school bus at 8, therapy after school, dinner at 6, bed at 8:30',
      difficultSituations: 'e.g. Transitions, grocery stores, loud places, bedtime',
      worries: 'e.g. Hitting siblings, running away in parking lots, not using words to ask for things',
      settingsOccur: 'e.g. Mostly at home and in the car; less at school',
      antecedent: 'e.g. We say "all done" with the tablet, or he is told "no"',
      response: 'e.g. We give him the item, try to redirect, or take him to a quiet room',
      betterWorse: 'e.g. Better with a visual schedule and warnings; worse when tired or hungry',
      dailyImpact: 'e.g. We avoid restaurants; mornings before school are stressful',
      struggle: 'e.g. Getting dressed, brushing teeth, waiting his turn, homework',
      strategies: 'e.g. Sticker chart worked for a week; time-outs did not help. Or write N/A',
      ifImproved: 'e.g. He tells us what he wants, and we can eat out as a family',
      dressing: 'e.g. gets stuck / needs help tying shoes or zipping up a sweater',
      teeth: 'e.g. only lets grandma or a parent do it for the child',
      handWashing: 'e.g. sometimes, but not fully, or forgets',
      chores: 'e.g. laundry, trash, make bed, prepare simple meals',
      barriers: 'e.g. small home, cultural needs we should be aware of, gate / gate code, parking',
    },
  },
  es: {
    yes: 'Sí',
    no: 'No',
    interviewHeading: 'Entrevista de Evaluación',
    interviewIntro: 'Estas preguntas provienen de nuestra entrevista de evaluación. Responda lo que pueda; escriba N/A en lo que no aplique.',
    answered: (n: number, m: number) => `${n} de ${m} respondidas`,
    sections: {
      family: 'Familia y Antecedentes',
      health: 'Salud, Visión y Audición',
      language: 'Habilidades y Lenguaje General',
      selfHelp: 'Habilidades de Autoayuda (indique si es independiente)',
      environment: 'Factores Ambientales y Culturales',
      concerns: 'Preocupaciones de los Padres/Cuidadores',
    },
    deliveryType: 'Fue un parto:',
    deliveryOptions: { natural: 'Natural', 'c-section': 'Cesárea' },
    q: {
      siblings: 'Hermanos/as (nombres y edades)',
      familySupport: 'Apoyo familiar (p. ej., abuelos)',
      familyHistory: 'Historial familiar',
      visionTested: '¿Se ha evaluado la visión?',
      visionResults: 'Resultados',
      hearingTested: '¿Se ha evaluado la audición?',
      hearingResults: 'Resultados',
      eatingConcerns: '¿Preocupaciones alimentarias?',
      eatingDetail: 'Si es así, describa',
      adaptiveDevices: '¿Algún dispositivo físico adaptativo?',
      seizures: '¿Alguna actividad convulsiva?',
      commMode: '¿Cómo se comunica su hijo/a?',
      requests: '¿Puede pedir lo que necesita?',
      identifyFamily: '¿Puede identificar a los miembros de la familia o muebles simples del hogar, etc.?',
      followDirections: '¿Puede seguir instrucciones, identificar objetos y realizar acciones motoras?',
      puzzles: '¿Puede hacer rompecabezas, emparejar objetos y cruzar la línea media?',
      play: '¿Cómo juega su hijo/a?',
      friends: '¿Tiene amigos su hijo/a?',
      motor: 'Cuéntenos sobre las habilidades motoras gruesas, finas y orales.',
      directQuestions: '¿Es capaz su hijo/a de hacer preguntas directas?',
      indirectQuestions: '¿Es capaz de hacer preguntas indirectas?',
      conversation: '¿Puede mantener una conversación sobre un tema no preferido?',
      dressing: 'Vestirse',
      teeth: 'Cepillarse los dientes',
      handWashing: 'Lavarse las manos',
      chores: 'Quehaceres del hogar',
      barriers: 'Liste cualquier barrera para el progreso.',
      noticeFirst: '¿Cuándo comenzó a notar estas preocupaciones por primera vez?',
      mostImportant: '¿Qué preocupaciones sobre su hijo/a son más importantes para usted en este momento?',
      typicalDay: '¿Cómo es un día típico con su hijo/a?',
      difficultSituations: '¿Qué situaciones tienden a ser las más difíciles para su hijo/a o para su familia?',
      worries: '¿Qué comportamientos o habilidades le preocupan más?',
      settingsOccur: '¿En qué entornos suelen ocurrir estas preocupaciones (hogar, escuela, comunidad)?',
      antecedent: '¿Qué suele suceder justo antes de que comience el comportamiento o la dificultad?',
      response: '¿Cómo suele responder cuando ocurre?',
      betterWorse: '¿Qué parece mejorar y/o empeorar la situación?',
      dailyImpact: '¿Cómo están afectando estas preocupaciones la vida diaria de su hijo/a?',
      struggle: '¿Con qué actividades o situaciones tiene más dificultades su hijo/a?',
      strategies: '¿Ha intentado alguna estrategia o apoyo anteriormente?',
      ifImproved: 'Si las cosas mejoraran, ¿cómo se vería eso para su hijo/a y su familia?',
    },
    hint: {
      seizures: 'Incluya la fecha de la última convulsión, con qué frecuencia ocurren, cuánto duran y si hay un plan de seguridad establecido.',
      commMode: 'Por ejemplo: no verbal, frases de 1-2 palabras, oraciones completas, Lenguaje de Señas Americano, PECS. Si es no verbal, ¿puede imitar sonidos? De ser así, liste los sonidos.',
      requests: 'Atención, un objeto, un descanso, parar o información. ¿También puede describir un evento?',
      play: 'De forma independiente, paralela, conjunta o cooperativa, y por cuánto tiempo.',
      friends: '¿Participa en actividades comunitarias (deportes, Scouts, iglesia)?',
      directQuestions: 'Por ejemplo: "¿Cuál es tu nombre?", "¿Dónde vives?"',
      indirectQuestions: 'Por ejemplo: "¿Por qué?", "¿Cuándo?"',
      conversation: 'Por favor dé detalles.',
      strategies: '¿Qué funcionó o no funcionó? Si no ha intentado ninguno, está bien: escriba N/A.',
      familyHistory: 'Médico o de salud conductual.',
      barriers: 'Relacionada con factores ambientales o culturales.',
      chores: 'Si es así, ¿cuáles?',
    },
    ph: {
      siblings: 'p. ej., María (8), Daniel (3)',
      familySupport: 'p. ej., Los abuelos ayudan a recogerlo y lo cuidan los fines de semana',
      familyHistory: 'p. ej., Condiciones que se repiten en la familia, como TDAH, autismo, ansiedad o dificultades de aprendizaje',
      visionResults: 'p. ej., Examen de la vista en 2024, se recetaron lentes / normal',
      hearingResults: 'p. ej., Pasó el examen del recién nacido; la prueba de audición de 2023 fue normal',
      eatingDetail: 'p. ej., Muy selectivo, solo come unos 10 alimentos, le dan arcadas con ciertas texturas',
      adaptiveDevices: 'p. ej., Lentes, audífonos, ortesis, dispositivo de comunicación, o "Ninguno"',
      seizures: 'p. ej., Ninguna, o: última convulsión en marzo de 2024, una vez al año, 2 minutos, plan de seguridad del neurólogo',
      commMode: 'p. ej., Usa frases de 1-2 palabras como "más jugo"; imita sonidos como "ba" y "ma"',
      requests: 'p. ej., Dice "ayuda" para pedir objetos; nos da cosas para pedir un descanso; puede contarnos sobre la escuela en pocas palabras',
      identifyFamily: 'p. ej., Señala a mamá, papá y la abuela; conoce la mesa, la silla y el sofá',
      followDirections: 'p. ej., Sigue "siéntate" y "trae tus zapatos"; necesita gestos para instrucciones de 2 pasos',
      puzzles: 'p. ej., Arma rompecabezas de 4 piezas; empareja colores y formas iguales',
      play: 'p. ej., Juega solo con trenes unos 10 minutos; juega al lado de sus hermanos pero no con ellos',
      friends: 'p. ej., Un amigo de la escuela; va a la escuela dominical y al fútbol',
      motor: 'p. ej., Corre y trepa bien; agarra el crayón con el puño; mastica con la boca abierta',
      directQuestions: 'p. ej., Pregunta "¿Qué es eso?" pero no "¿Cómo te llamas?"',
      indirectQuestions: 'p. ej., Pregunta "¿por qué?" con frecuencia; todavía no hace preguntas de "¿cuándo?"',
      conversation: 'p. ej., Habla de dinosaurios por mucho tiempo; cambia de tema cuando hablamos de la escuela',
      noticeFirst: 'p. ej., Alrededor de los 2 años, cuando dejó de aprender palabras nuevas',
      mostImportant: 'p. ej., Habla poco, golpea cuando se frustra, dificultad para hacer amigos',
      typicalDay: 'p. ej., Se despierta a las 7, autobús a las 8, terapia después de la escuela, cena a las 6, dormir a las 8:30',
      difficultSituations: 'p. ej., Las transiciones, el supermercado, lugares ruidosos, la hora de dormir',
      worries: 'p. ej., Golpear a sus hermanos, salirse corriendo en estacionamientos, no usar palabras para pedir cosas',
      settingsOccur: 'p. ej., Sobre todo en casa y en el carro; menos en la escuela',
      antecedent: 'p. ej., Le decimos "ya terminó" con la tableta, o le decimos que "no"',
      response: 'p. ej., Le damos lo que pide, tratamos de redirigirlo o lo llevamos a un lugar tranquilo',
      betterWorse: 'p. ej., Mejora con un horario visual y avisos; empeora cuando tiene sueño o hambre',
      dailyImpact: 'p. ej., Evitamos los restaurantes; las mañanas antes de la escuela son estresantes',
      struggle: 'p. ej., Vestirse, cepillarse los dientes, esperar su turno, la tarea',
      strategies: 'p. ej., La tabla de estrellas funcionó una semana; los tiempos fuera no ayudaron. O escriba N/A',
      ifImproved: 'p. ej., Nos dice lo que quiere y podemos comer fuera en familia',
      dressing: 'p. ej., se atasca / necesita ayuda para atarse los zapatos o subir el cierre del suéter',
      teeth: 'p. ej., solo le permite a la abuela o a uno de los padres hacerlo por el niño/a',
      handWashing: 'p. ej., a veces, pero no completamente, o se le olvida',
      chores: 'p. ej., lavandería, basura, tender la cama, preparar comidas sencillas',
      barriers: 'p. ej., casa pequeña, necesidades culturales a tener en cuenta, portón/código de acceso, estacionamiento',
    },
  },
  zh: {
    yes: '是',
    no: '否',
    interviewHeading: '評估訪談',
    interviewIntro: '以下問題來自我們的評估訪談。請盡量回答，不適用的項目請填寫「N/A」。',
    answered: (n: number, m: number) => `已回答 ${n} / ${m}`,
    sections: {
      family: '家庭與背景',
      health: '健康、視力與聽力',
      language: '一般語言與能力',
      selfHelp: '自理能力（請註明是否能獨立完成）',
      environment: '環境與文化因素',
      concerns: '家長／照顧者的關注事項',
    },
    deliveryType: '分娩方式：',
    deliveryOptions: { natural: '自然產', 'c-section': '剖腹產' },
    q: {
      siblings: '兄弟姊妹（姓名及年齡）',
      familySupport: '家庭支援（例如：祖父母）',
      familyHistory: '家族病史',
      visionTested: '孩子是否做過視力檢查？',
      visionResults: '結果',
      hearingTested: '孩子是否做過聽力檢查？',
      hearingResults: '結果',
      eatingConcerns: '是否有飲食方面的問題？',
      eatingDetail: '如有，請說明',
      adaptiveDevices: '是否使用任何輔助器具？',
      seizures: '是否有癲癇發作？',
      commMode: '孩子如何溝通？',
      requests: '孩子能否表達自己的需求？',
      identifyFamily: '孩子能否辨認家人或簡單的家具等物品？',
      followDirections: '孩子能否聽從指令、指認物品、做出動作？',
      puzzles: '孩子能否拼拼圖、配對物品、做出跨越身體中線的動作？',
      play: '孩子是怎麼玩的？',
      friends: '孩子有朋友嗎？',
      motor: '請說明孩子的大肌肉、精細動作及口腔動作能力。',
      directQuestions: '孩子能否提出直接的問題？',
      indirectQuestions: '孩子能否提出間接的問題？',
      conversation: '孩子能否就不感興趣的話題持續交談？',
      dressing: '穿衣',
      teeth: '刷牙',
      handWashing: '洗手',
      chores: '家務',
      barriers: '請列出可能影響進展的障礙。',
      noticeFirst: '您最早是什麼時候開始注意到這些問題？',
      mostImportant: '目前您最在意孩子的哪些問題？',
      typicalDay: '與孩子相處的一般一天是什麼樣子？',
      difficultSituations: '哪些情況對孩子或您的家人來說最困難？',
      worries: '您最擔心孩子的哪些行為或能力？',
      settingsOccur: '這些問題通常發生在哪些場合？（家中、學校、社區）',
      antecedent: '在行為或困難出現之前，通常發生了什麼事？',
      response: '發生時您通常如何回應？',
      betterWorse: '什麼情況似乎會讓狀況變好或變差？',
      dailyImpact: '這些問題如何影響孩子的日常生活？',
      struggle: '孩子在哪些活動或情況下最吃力？',
      strategies: '您之前是否嘗試過任何方法或支援？',
      ifImproved: '如果情況好轉，對孩子和家人來說會是什麼樣子？',
    },
    hint: {
      seizures: '請註明最近一次發作的日期、發作頻率、持續時間，以及是否已有安全計畫。',
      commMode: '例如：不說話、1–2 個字詞、完整句子、美國手語 ASL、圖卡溝通 PECS。如果不說話，孩子能否模仿聲音？如能，請列出是哪些聲音。',
      requests: '包括要求關注、物品、休息、停止或資訊。孩子也能描述一件事情嗎？',
      play: '獨自玩、平行玩（並排各玩各的）、共同玩，還是合作玩？可持續多久？',
      friends: '是否參加社區活動（運動、童軍、教會）？',
      directQuestions: '例如：「你叫什麼名字？」「你住在哪裡？」',
      indirectQuestions: '例如：「為什麼？」「什麼時候？」',
      conversation: '請提供細節。',
      strategies: '哪些有效、哪些無效？若沒有也沒關係，請填寫「N/A」。',
      familyHistory: '醫療或行為健康方面。',
      barriers: '與環境或文化因素有關。',
      chores: '如有，是哪些？',
    },
    ph: {
      siblings: '例如：Maria（8 歲）、Daniel（3 歲）',
      familySupport: '例如：祖父母協助接送，週末幫忙照顧',
      familyHistory: '例如：家族中是否有類似情況，如過動症（ADHD）、自閉症、焦慮或學習困難',
      visionResults: '例如：2024 年檢查，已配眼鏡／正常',
      hearingResults: '例如：新生兒篩檢通過；2023 年聽力檢查正常',
      eatingDetail: '例如：非常挑食，只吃約 10 種食物，對某些質地會乾嘔',
      adaptiveDevices: '例如：眼鏡、助聽器、矯正鞋墊、溝通輔具，或「無」',
      seizures: '例如：無；或：最近一次發作為 2024 年 3 月，約每年一次，持續 2 分鐘，已有神經科醫師提供的安全計畫',
      commMode: '例如：會說「多果汁」這類 1–2 個字詞的短句；能模仿「ba」「ma」等聲音',
      requests: '例如：會說「幫忙」來要東西；會把東西遞給我們表示想休息；能用幾個詞告訴我們學校的事',
      identifyFamily: '例如：會指出媽媽、爸爸和奶奶；認得桌子、椅子和沙發',
      followDirections: '例如：聽得懂「坐下」「去拿鞋子」；兩步驟的指令需要手勢提示',
      puzzles: '例如：能拼 4 片拼圖；會配對相同的顏色和形狀',
      play: '例如：獨自玩火車約 10 分鐘；會在兄弟姊妹旁邊玩，但不會一起玩',
      friends: '例如：有一位學校的朋友；參加主日學和足球',
      motor: '例如：跑步和攀爬很好；用拳頭握蠟筆；咀嚼時嘴巴張開',
      directQuestions: '例如：會問「那是什麼？」，但不會問「你叫什麼名字？」',
      indirectQuestions: '例如：常常問「為什麼」；還不會問「什麼時候」',
      conversation: '例如：會長時間談論恐龍；聊到學校時就轉移話題',
      noticeFirst: '例如：大約 2 歲時，不再學新的字詞',
      mostImportant: '例如：說話很少、受挫時會打人、不容易交朋友',
      typicalDay: '例如：7 點起床、8 點搭校車、放學後上治療課、6 點晚餐、8:30 就寢',
      difficultSituations: '例如：換活動、超市、吵鬧的地方、睡前',
      worries: '例如：打兄弟姊妹、在停車場跑開、不會用語言表達需求',
      settingsOccur: '例如：主要在家裡和車上；在學校比較少',
      antecedent: '例如：我們說平板「結束了」，或對他說「不行」',
      response: '例如：把東西給他、嘗試轉移注意力，或帶他到安靜的地方',
      betterWorse: '例如：有視覺時間表和事先提醒會比較好；累了或餓了會更糟',
      dailyImpact: '例如：我們避免去餐廳；上學前的早晨壓力很大',
      struggle: '例如：穿衣服、刷牙、輪流等待、做功課',
      strategies: '例如：貼紙獎勵表有效了一週；暫時隔離沒有幫助。若沒有，請填寫「N/A」',
      ifImproved: '例如：他能告訴我們他想要什麼，我們能全家一起外出用餐',
      dressing: '例如：卡住／需要協助綁鞋帶或拉外套拉鍊',
      teeth: '例如：只讓祖母或父母代為刷牙',
      handWashing: '例如：有時會洗，但不完整，或會忘記',
      chores: '例如：洗衣服、倒垃圾、整理床鋪、準備簡單餐點',
      barriers: '例如：住家空間小、需要留意的文化習慣、大門／門禁密碼、停車',
    },
  },
};

export function StepInterview() {
  const { register, control } = useFormContext();
  const { language } = useLanguage();
  const t = TEXT[language as keyof typeof TEXT] ?? TEXT.en;
  const q = t.q as Record<string, string>;
  const ph = t.ph as Record<string, string>;
  const hint = t.hint as Record<string, string>;

  // Live "N of M answered" counts. Old / empty records simply count 0.
  const iv = (useWatch({ control, name: 'aba.interview' }) ?? {}) as Record<string, unknown>;
  const filled = (k: string) => String(iv[k] ?? '').trim() !== '';
  const isAnswered = (item: Item) =>
    item.kind === 'yesno' ? filled(item.key) || filled(item.detail) : filled(item.key);

  const LabelBlock = ({ k, htmlFor }: { k: string; htmlFor?: string }) => (
    <div>
      <Label htmlFor={htmlFor}>{q[k]}</Label>
      {hint[k] && <p className="mt-0.5 text-xs text-[var(--color-brand-text)]/60">{hint[k]}</p>}
    </div>
  );

  const renderItem = (item: Item) => {
    if (item.kind === 'yesno') {
      return (
        <div
          key={item.key}
          className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.8fr)] gap-x-4 gap-y-2 md:items-start"
        >
          <div className="md:pt-5">
            <LabelBlock k={item.key} />
          </div>
          <div className="flex gap-4 md:pt-5">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="radio" value="yes" {...register(`${IV}${item.key}`)} />
              <span className="text-sm">{t.yes}</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="radio" value="no" {...register(`${IV}${item.key}`)} />
              <span className="text-sm">{t.no}</span>
            </label>
          </div>
          <div>
            <label htmlFor={`iv-${item.detail}`} className="block mb-1 text-xs text-[var(--color-brand-text)]/70">
              {q[item.detail]}
            </label>
            <textarea
              id={`iv-${item.detail}`}
              rows={3}
              placeholder={ph[item.detail]}
              className={textareaClass}
              {...register(`${IV}${item.detail}`)}
            />
          </div>
        </div>
      );
    }

    if (item.kind === 'radio') {
      return (
        <div key={item.key} className="space-y-2">
          <Label>{t.deliveryType}</Label>
          <div className="flex gap-6">
            {(['natural', 'c-section'] as const).map((v) => (
              <label key={v} className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value={v} {...register(`${IV}deliveryType`)} />
                <span className="text-sm">{t.deliveryOptions[v]}</span>
              </label>
            ))}
          </div>
        </div>
      );
    }

    const box = (
      <textarea
        id={`iv-${item.key}`}
        rows={INLINE.has(item.key) ? Math.max(item.rows, 3) : item.rows}
        placeholder={ph[item.key]}
        className={textareaClass}
        {...register(`${IV}${item.key}`)}
      />
    );

    return INLINE.has(item.key) ? (
      <div
        key={item.key}
        className="grid grid-cols-1 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.8fr)] gap-x-4 gap-y-2 md:items-start"
      >
        <LabelBlock k={item.key} htmlFor={`iv-${item.key}`} />
        {box}
      </div>
    ) : (
      <div key={item.key} className="space-y-2">
        <LabelBlock k={item.key} htmlFor={`iv-${item.key}`} />
        {box}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-[var(--color-brand-accent)]/10 p-4 rounded-lg border border-[var(--color-brand-accent)]/20">
        <h3 className="text-lg font-semibold text-[var(--color-brand-primary)] mb-1">{t.interviewHeading}</h3>
        <p className="text-sm text-[var(--color-brand-primary)]">{t.interviewIntro}</p>
      </div>

      {SECTIONS.map((sec, i) => {
        const answered = sec.items.filter(isAnswered).length;
        return (
          <section
            key={sec.id}
            className="overflow-hidden rounded-xl border border-[var(--color-brand-text)]/15 bg-[var(--color-brand-surface)]"
          >
            <header className="flex items-center justify-between gap-3 border-b border-[var(--color-brand-text)]/10 bg-[var(--color-brand-accent)]/10 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-primary)] text-sm font-semibold text-white">
                  {i + 1}
                </span>
                <h4 className="text-base font-semibold text-[var(--color-brand-primary)]">
                  {t.sections[sec.id as keyof typeof t.sections]}
                </h4>
              </div>
              <span className="shrink-0 text-xs text-[var(--color-brand-text)]/70">
                {t.answered(answered, sec.items.length)}
              </span>
            </header>
            <div className="space-y-5 p-4">{sec.items.map(renderItem)}</div>
          </section>
        );
      })}
    </div>
  );
}

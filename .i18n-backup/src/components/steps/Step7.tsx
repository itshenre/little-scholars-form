import { useFormContext } from 'react-hook-form';
import { Label } from '../ui/Label';
import { useLanguage } from '../../lib/i18n';

const textareaClass = "flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none";

/**
 * Field-name rules (backward compatibility):
 *  - Existing ABA fields keep their exact names (aba.aggression, aba.parentGoals, ...).
 *  - Every NEW field from the Assessment Interview Questionnaire lives under
 *    `aba.interview.*`, so old records simply have no `aba.interview` object.
 *  - New fields are all optional (no `required`), and stored values are English
 *    ('yes' | 'no' | 'natural' | 'c-section') regardless of display language.
 */
const IV = 'aba.interview.';

type Section = {
  id: string;
  yesNo?: readonly (readonly [string, string])[]; // [radio field, detail field]
  fields: readonly (readonly [string, number])[]; // [field, textarea rows]
};

const INTERVIEW_SECTIONS: Section[] = [
  {
    id: 'family',
    fields: [['siblings', 2], ['familySupport', 2], ['familyHistory', 3]],
  },
  {
    id: 'health',
    yesNo: [
      ['visionTested', 'visionResults'],
      ['hearingTested', 'hearingResults'],
      ['eatingConcerns', 'eatingDetail'],
    ],
    fields: [['adaptiveDevices', 2], ['seizures', 3]],
  },
  {
    id: 'language',
    fields: [
      ['commMode', 3], ['requests', 3], ['identifyFamily', 2], ['followDirections', 2],
      ['puzzles', 2], ['play', 3], ['friends', 3], ['motor', 3],
      ['directQuestions', 2], ['indirectQuestions', 2], ['conversation', 3],
    ],
  },
  {
    id: 'selfHelp',
    fields: [['dressing', 2], ['teeth', 2], ['handWashing', 2], ['chores', 2]],
  },
  {
    id: 'environment',
    fields: [['barriers', 3]],
  },
  {
    id: 'concerns',
    fields: [
      ['noticeFirst', 2], ['mostImportant', 3], ['typicalDay', 3], ['difficultSituations', 3],
      ['worries', 3], ['settingsOccur', 2], ['antecedent', 3], ['response', 3],
      ['betterWorse', 3], ['dailyImpact', 3], ['struggle', 3], ['strategies', 3],
      ['ifImproved', 3], ['familyAvailability', 2],
    ],
  },
];

// Short-label questions shown label-left / answer-right on wide screens (saves vertical space).
const INLINE = new Set([
  'siblings', 'familySupport', 'noticeFirst', 'settingsOccur', 'familyAvailability',
  'dressing', 'teeth', 'handWashing', 'chores',
]);

const BEHAVIOR_KEYS = [
  'aggression', 'selfInjury', 'tantrums', 'elopement', 'propertyDestruction',
  'noncompliance', 'repetitiveBehaviors', 'selfStimulation', 'pica', 'toiletingIssues',
] as const;

const SKILL_KEYS = [
  'skillCommunication', 'skillSocial', 'skillPlaySkills', 'skillSelfCare',
  'skillAcademic', 'skillToileting', 'skillEmotional', 'skillTransitions',
] as const;

const ENV_KEYS = ['home', 'clinic', 'school', 'community'] as const;

const TEXT = {
  en: {
    infoTitle: 'ABA (Applied Behavior Analysis)',
    infoBody: ' focuses on understanding and improving socially significant behaviors. These questions help our BCBAs design the most effective treatment plan.',
    behaviorsHeading: 'Behaviors of Concern',
    behaviors: {
      aggression: 'Aggression (hitting, biting, kicking)',
      selfInjury: 'Self-injurious behavior',
      tantrums: 'Tantrums / meltdowns',
      elopement: 'Elopement / running away',
      propertyDestruction: 'Property destruction',
      noncompliance: 'Non-compliance / refusal',
      repetitiveBehaviors: 'Repetitive / stereotypic behaviors',
      selfStimulation: 'Self-stimulatory behaviors (stimming)',
      pica: 'Pica (eating non-food items)',
      toiletingIssues: 'Toileting issues',
    },
    behaviorDescription: 'Describe the behaviors of most concern in detail',
    behaviorDescriptionPh: 'Describe the behavior, how often it occurs, what typically triggers it, and how you currently respond...',
    skillsHeading: 'Skills to Build',
    skills: {
      skillCommunication: 'Communication / requesting',
      skillSocial: 'Social skills / peer interaction',
      skillPlaySkills: 'Play skills',
      skillSelfCare: 'Self-care / independence',
      skillAcademic: 'Pre-academic / academic skills',
      skillToileting: 'Toileting / potty training',
      skillEmotional: 'Emotional regulation',
      skillTransitions: 'Coping with transitions',
    },
    goalsHeading: 'Parent Priorities & Goals',
    parentGoals: 'What are your top 3 goals for ABA therapy?',
    parentGoalsPh: '1. Reduce aggression at home\n2. Learn to request needs verbally\n3. ...',
    serviceLocation: 'Where would you like services to occur?',
    envs: { home: 'Home', clinic: 'Clinic', school: 'School', community: 'Community' },
    yes: 'Yes',
    no: 'No',
    interviewHeading: 'Assessment Interview',
    interviewIntro: "These questions come from our assessment interview. Answer what you can — write N/A for anything that doesn't apply.",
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
      familyHistory: 'Family history (medical or behavioral health)',
      visionTested: 'Has vision been tested?',
      visionResults: 'Results',
      hearingTested: 'Has hearing been tested?',
      hearingResults: 'Results',
      eatingConcerns: 'Eating concerns?',
      eatingDetail: 'If yes, describe',
      adaptiveDevices: 'Any adaptive physical devices?',
      seizures: 'Any seizure activity? (include the date of the last seizure, frequency, duration, and whether a safety plan is in place)',
      commMode: 'How does your child communicate? (non-verbal, 1–2 word phrases, complete sentences, ASL, PECS) If non-verbal, can they imitate sounds? If so, list the sounds.',
      requests: 'Can they ask for attention, an item, a break, to stop, or for information? Can they describe an event?',
      identifyFamily: 'Can they identify family members or simple household furniture, etc.?',
      followDirections: 'Can they follow directions, identify items, and perform motor actions?',
      puzzles: 'Can they do puzzles, match items, and cross midline?',
      play: 'How does your child play: independent, parallel, joint, or cooperative? For how long?',
      friends: 'Does your child have friends? Do they take part in community activities (sports, Scouts, church)?',
      motor: 'Tell us about gross, fine, and oral motor skills.',
      directQuestions: 'Is your child able to ask direct questions? (e.g., "What is your name?", "Where do you live?")',
      indirectQuestions: 'Is your child able to ask indirect questions? (e.g., "Why?", "When?")',
      conversation: 'Can your child sustain a conversation on a non-preferred topic? Please give details.',
      dressing: 'Dressing',
      teeth: 'Brushing teeth',
      handWashing: 'Washing hands',
      chores: 'Chores — if yes, which ones?',
      barriers: 'List any barriers to progress related to environmental or cultural factors.',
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
      strategies: "Have you tried any strategies or supports before? What worked or didn't work? (If none, that's okay — write N/A.)",
      ifImproved: 'If things improved, what would that look like for your child and your family?',
      familyAvailability: 'Family availability',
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
      familyAvailability: 'Days and times that work for your family',
    },
  },
  es: {
    infoTitle: 'ABA (Análisis Conductual Aplicado)',
    infoBody: ' se enfoca en comprender y mejorar conductas socialmente importantes. Estas preguntas ayudan a nuestros BCBA a diseñar el plan de tratamiento más eficaz.',
    behaviorsHeading: 'Conductas que Preocupan',
    behaviors: {
      aggression: 'Agresión (golpear, morder, patear)',
      selfInjury: 'Conducta autolesiva',
      tantrums: 'Berrinches / crisis emocionales',
      elopement: 'Fuga / salirse corriendo',
      propertyDestruction: 'Destrucción de propiedad',
      noncompliance: 'No cumplimiento / rechazo',
      repetitiveBehaviors: 'Conductas repetitivas / estereotipadas',
      selfStimulation: 'Conductas autoestimulatorias (stimming)',
      pica: 'Pica (comer objetos no comestibles)',
      toiletingIssues: 'Problemas para ir al baño',
    },
    behaviorDescription: 'Describa en detalle las conductas que más le preocupan',
    behaviorDescriptionPh: 'Describa la conducta, con qué frecuencia ocurre, qué suele desencadenarla y cómo responde usted actualmente...',
    skillsHeading: 'Habilidades por Desarrollar',
    skills: {
      skillCommunication: 'Comunicación / pedir lo que necesita',
      skillSocial: 'Habilidades sociales / interacción con compañeros',
      skillPlaySkills: 'Habilidades de juego',
      skillSelfCare: 'Autocuidado / independencia',
      skillAcademic: 'Habilidades preacadémicas / académicas',
      skillToileting: 'Control de esfínteres / entrenamiento para ir al baño',
      skillEmotional: 'Regulación emocional',
      skillTransitions: 'Manejo de transiciones',
    },
    goalsHeading: 'Prioridades y Metas de los Padres',
    parentGoals: '¿Cuáles son sus 3 metas principales para la terapia ABA?',
    parentGoalsPh: '1. Reducir la agresión en casa\n2. Aprender a pedir lo que necesita verbalmente\n3. ...',
    serviceLocation: '¿Dónde le gustaría que se brinden los servicios?',
    envs: { home: 'Hogar', clinic: 'Clínica', school: 'Escuela', community: 'Comunidad' },
    yes: 'Sí',
    no: 'No',
    interviewHeading: 'Entrevista de Evaluación',
    interviewIntro: 'Estas preguntas provienen de nuestra entrevista de evaluación. Responda lo que pueda; escriba N/A en lo que no aplique.',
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
      familyHistory: 'Historial familiar (médico o de salud conductual)',
      visionTested: '¿Se ha evaluado la visión?',
      visionResults: 'Resultados',
      hearingTested: '¿Se ha evaluado la audición?',
      hearingResults: 'Resultados',
      eatingConcerns: '¿Preocupaciones alimentarias?',
      eatingDetail: 'Si es así, describa',
      adaptiveDevices: '¿Algún dispositivo físico adaptativo?',
      seizures: '¿Alguna actividad convulsiva? (incluir la fecha de la última convulsión, frecuencia, duración y si hay un plan de seguridad establecido)',
      commMode: '¿Cómo se comunica su hijo/a? (no verbal, frases de 1-2 palabras, oraciones completas, Lenguaje de Señas Americano, PECS) Si es no verbal, ¿puede imitar sonidos? De ser así, liste los sonidos.',
      requests: '¿Puede pedir atención, un objeto, un descanso, parar o información? ¿Puede describir un evento?',
      identifyFamily: '¿Puede identificar a los miembros de la familia o muebles simples del hogar, etc.?',
      followDirections: '¿Puede seguir instrucciones, identificar objetos y realizar acciones motoras?',
      puzzles: '¿Puede hacer rompecabezas, emparejar objetos y cruzar la línea media?',
      play: '¿Cómo juega su hijo/a: de forma independiente, paralela, conjunta o cooperativa? ¿Por cuánto tiempo?',
      friends: '¿Tiene amigos su hijo/a? ¿Participa en actividades comunitarias (deportes, Scouts, iglesia)?',
      motor: 'Cuéntenos sobre las habilidades motoras gruesas, finas y orales.',
      directQuestions: '¿Es capaz su hijo/a de hacer preguntas directas? (p. ej., "¿Cuál es tu nombre?", "¿Dónde vives?")',
      indirectQuestions: '¿Es capaz de hacer preguntas indirectas? (p. ej., "¿Por qué?", "¿Cuándo?")',
      conversation: '¿Puede mantener una conversación sobre un tema no preferido? Por favor dé detalles.',
      dressing: 'Vestirse',
      teeth: 'Cepillarse los dientes',
      handWashing: 'Lavarse las manos',
      chores: 'Quehaceres del hogar: si es así, ¿cuáles?',
      barriers: 'Liste cualquier barrera para el progreso relacionada con factores ambientales o culturales.',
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
      strategies: '¿Ha intentado alguna estrategia o apoyo anteriormente? ¿Qué funcionó o no funcionó? (Si no ha intentado ninguno, está bien: escriba N/A.)',
      ifImproved: 'Si las cosas mejoraran, ¿cómo se vería eso para su hijo/a y su familia?',
      familyAvailability: 'Disponibilidad de la familia',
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
      familyAvailability: 'Días y horarios que le convienen a su familia',
    },
  },
  zh: {
    infoTitle: 'ABA（應用行為分析）',
    infoBody: '著重於了解並改善具有社會意義的行為。這些問題可協助我們的 BCBA（認證行為分析師）設計最有效的治療計畫。',
    behaviorsHeading: '需要關注的行為',
    behaviors: {
      aggression: '攻擊行為（打、咬、踢）',
      selfInjury: '自傷行為',
      tantrums: '發脾氣／情緒崩潰',
      elopement: '跑開／走失行為',
      propertyDestruction: '破壞物品',
      noncompliance: '不服從／拒絕',
      repetitiveBehaviors: '重複性／刻板行為',
      selfStimulation: '自我刺激行為（stimming）',
      pica: '異食癖（吃非食物的東西）',
      toiletingIssues: '如廁問題',
    },
    behaviorDescription: '請詳細描述最令您擔心的行為',
    behaviorDescriptionPh: '請描述該行為、發生的頻率、通常的誘因，以及您目前如何回應……',
    skillsHeading: '希望培養的能力',
    skills: {
      skillCommunication: '溝通／表達需求',
      skillSocial: '社交能力／同儕互動',
      skillPlaySkills: '遊戲能力',
      skillSelfCare: '自理／獨立',
      skillAcademic: '學前／學業能力',
      skillToileting: '如廁／如廁訓練',
      skillEmotional: '情緒調節',
      skillTransitions: '應對轉換／改變',
    },
    goalsHeading: '家長的優先事項與目標',
    parentGoals: '您對 ABA 治療最重視的三個目標是什麼？',
    parentGoalsPh: '1. 減少在家中的攻擊行為\n2. 學會用口語表達需求\n3. ……',
    serviceLocation: '您希望在哪裡接受服務？',
    envs: { home: '家中', clinic: '診所', school: '學校', community: '社區' },
    yes: '是',
    no: '否',
    interviewHeading: '評估訪談',
    interviewIntro: '以下問題來自我們的評估訪談。請盡量回答，不適用的項目請填寫「N/A」。',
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
      familyHistory: '家族病史（醫療或行為健康）',
      visionTested: '孩子是否做過視力檢查？',
      visionResults: '結果',
      hearingTested: '孩子是否做過聽力檢查？',
      hearingResults: '結果',
      eatingConcerns: '是否有飲食方面的問題？',
      eatingDetail: '如有，請說明',
      adaptiveDevices: '是否使用任何輔助器具？',
      seizures: '是否有癲癇發作？（請註明最近一次發作的日期、頻率、持續時間，以及是否已有安全計畫）',
      commMode: '孩子如何溝通？（不說話、1–2 個字詞、完整句子、美國手語 ASL、圖卡溝通 PECS）如果不說話，孩子能否模仿聲音？如能，請列出是哪些聲音。',
      requests: '孩子能否要求關注、物品、休息、停止或資訊？能否描述一件事情？',
      identifyFamily: '孩子能否辨認家人或簡單的家具等物品？',
      followDirections: '孩子能否聽從指令、指認物品、做出動作？',
      puzzles: '孩子能否拼拼圖、配對物品、做出跨越身體中線的動作？',
      play: '孩子的遊戲方式是：獨自玩、平行玩（並排各玩各的）、共同玩，還是合作玩？可持續多久？',
      friends: '孩子有朋友嗎？是否參加社區活動（運動、童軍、教會）？',
      motor: '請說明孩子的大肌肉、精細動作及口腔動作能力。',
      directQuestions: '孩子能否提出直接的問題？（例如：「你叫什麼名字？」「你住在哪裡？」）',
      indirectQuestions: '孩子能否提出間接的問題？（例如：「為什麼？」「什麼時候？」）',
      conversation: '孩子能否就不感興趣的話題持續交談？請提供細節。',
      dressing: '穿衣',
      teeth: '刷牙',
      handWashing: '洗手',
      chores: '家務：如有，是哪些？',
      barriers: '請列出與環境或文化因素相關、可能影響進展的任何障礙。',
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
      strategies: '您之前是否嘗試過任何方法或支援？哪些有效、哪些無效？（若沒有也沒關係，請填寫「N/A」。）',
      ifImproved: '如果情況好轉，對孩子和家人來說會是什麼樣子？',
      familyAvailability: '家庭可配合的時間',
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
      familyAvailability: '適合您家庭的日期與時間',
    },
  },
};

export function Step7() {
  const { register } = useFormContext();
  const { language } = useLanguage();
  const t = TEXT[language as keyof typeof TEXT] ?? TEXT.en;
  const q = t.q as Record<string, string>;
  const ph = t.ph as Record<string, string>;

  return (
    <div className="space-y-6">
      <div className="bg-[var(--color-brand-accent)]/10 p-4 rounded-lg border border-[var(--color-brand-accent)]/20">
        <p className="text-sm text-[var(--color-brand-primary)]">
          <strong>{t.infoTitle}</strong>{t.infoBody}
        </p>
      </div>

      {/* Target Behaviors */}
      <div>
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.behaviorsHeading}</h4>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {BEHAVIOR_KEYS.map((key) => (
              <label key={key} className="flex items-center space-x-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded" {...register(`aba.${key}` as any)} />
                <span className="text-sm">{t.behaviors[key]}</span>
              </label>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="behaviorDescription">{t.behaviorDescription}</Label>
            <textarea
              id="behaviorDescription"
              rows={4}
              placeholder={t.behaviorDescriptionPh}
              className={textareaClass}
              {...register('aba.behaviorDescription')}
            />
          </div>
        </div>
      </div>

      {/* Skills to Build */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.skillsHeading}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SKILL_KEYS.map((key) => (
            <label key={key} className="flex items-center space-x-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded" {...register(`aba.${key}` as any)} />
              <span className="text-sm">{t.skills[key]}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Parent Goals */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.goalsHeading}</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="abaParentGoals">{t.parentGoals}</Label>
            <textarea
              id="abaParentGoals"
              rows={4}
              placeholder={t.parentGoalsPh}
              className={textareaClass}
              {...register('aba.parentGoals')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="abaEnvironment">{t.serviceLocation}</Label>
            <div className="flex flex-wrap gap-4 mt-2">
              {ENV_KEYS.map((env) => (
                <label key={env} className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded" {...register(`aba.environment.${env}` as any)} />
                  <span className="text-sm">{t.envs[env]}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Assessment Interview (new, all optional, stored under aba.interview.*) */}
      <div className="border-t-2 border-[var(--color-brand-accent)]/30 pt-6">
        <h3 className="text-xl font-semibold text-[var(--color-brand-primary)] mb-2">{t.interviewHeading}</h3>
        <p className="text-sm text-[var(--color-brand-text)]/70 mb-2">{t.interviewIntro}</p>
      </div>

      {INTERVIEW_SECTIONS.map((sec) => (
        <div key={sec.id} className="border-t border-[var(--color-brand-text)]/10 pt-6">
          <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">
            {t.sections[sec.id as keyof typeof t.sections]}
          </h4>
          <div className="space-y-4">
            {sec.yesNo?.map(([radio, detail]) => (
              <div
                key={radio}
                className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.8fr)] gap-x-4 gap-y-2 md:items-start"
              >
                <div className="md:pt-5">
                  <Label>{q[radio]}</Label>
                </div>
                <div className="flex gap-4 md:pt-5">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" value="yes" {...register(`${IV}${radio}`)} />
                    <span className="text-sm">{t.yes}</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" value="no" {...register(`${IV}${radio}`)} />
                    <span className="text-sm">{t.no}</span>
                  </label>
                </div>
                <div>
                  <label htmlFor={`iv-${detail}`} className="block mb-1 text-xs text-[var(--color-brand-text)]/70">
                    {q[detail]}
                  </label>
                  <textarea
                    id={`iv-${detail}`}
                    rows={3}
                    placeholder={ph[detail]}
                    className={textareaClass}
                    {...register(`${IV}${detail}`)}
                  />
                </div>
              </div>
            ))}

            {sec.fields.map(([key, rows]) =>
              INLINE.has(key) ? (
                <div
                  key={key}
                  className="grid grid-cols-1 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.8fr)] gap-x-4 gap-y-2 md:items-start"
                >
                  <Label htmlFor={`iv-${key}`}>{q[key]}</Label>
                  <textarea
                    id={`iv-${key}`}
                    rows={Math.max(rows, 3)}
                    placeholder={ph[key]}
                    className={textareaClass}
                    {...register(`${IV}${key}`)}
                  />
                </div>
              ) : (
                <div key={key} className="space-y-2">
                  <Label htmlFor={`iv-${key}`}>{q[key]}</Label>
                  <textarea
                    id={`iv-${key}`}
                    rows={rows}
                    placeholder={ph[key]}
                    className={textareaClass}
                    {...register(`${IV}${key}`)}
                  />
                </div>
              )
            )}

            {sec.id === 'family' && (
              <div className="space-y-2">
                <Label>{t.deliveryType}</Label>
                <div className="flex gap-6 mt-1">
                  {(['natural', 'c-section'] as const).map((v) => (
                    <label key={v} className="flex items-center space-x-2 cursor-pointer">
                      <input type="radio" value={v} {...register(`${IV}deliveryType`)} />
                      <span className="text-sm">{t.deliveryOptions[v]}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
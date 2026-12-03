export type GroundingActivityId =
  | 'five-four-three-two-one'
  | 'three-three-three'
  | 'texture'
  | 'nature';

export interface GroundingStep {
  stepNumber: number;
  count: number;
  sense: string;
  promptTitle: string;
  instruction: string;
  examples: string[];
  descriptorChoices?: string[];
  accentBg: string;
}

export interface GroundingActivity {
  id: GroundingActivityId;
  title: string;
  shortLabel: string;
  durationLabel: string;
  summary: string;
  introNote: string;
  accentBg: string;
  accentBorder: string;
  steps: GroundingStep[];
}

export const GROUNDING_STEPS: GroundingStep[] = [
  {
    stepNumber: 1,
    count: 5,
    sense: 'See',
    promptTitle: '5 things you can see',
    instruction:
      'Let your eyes rest gently around your room, desk, or window. Notice five quiet details without rushing.',
    examples: [
      'A notebook corner',
      'Soft light on the wall',
      'A water bottle',
      'Leaves outside',
      'Texture of your bag',
    ],
    accentBg: 'bg-[#EAE8F7]',
  },
  {
    stepNumber: 2,
    count: 4,
    sense: 'Feel',
    promptTitle: '4 things you can feel',
    instruction:
      'Bring attention to physical touch and weight. Notice four sensations against your skin or posture.',
    examples: [
      'Your feet on the floor',
      'Coolness of your desk',
      'Fabric of your sleeve',
      'The chair supporting your back',
    ],
    accentBg: 'bg-[#DDEBF5]',
  },
  {
    stepNumber: 3,
    count: 3,
    sense: 'Hear',
    promptTitle: '3 things you can hear',
    instruction:
      'Pause and listen to the layers of sound around you—both nearby and further away.',
    examples: [
      'Hum of a ceiling fan',
      'Distant traffic or birds',
      'Your own quiet breath',
    ],
    accentBg: 'bg-[#F3E6EF]',
  },
  {
    stepNumber: 4,
    count: 2,
    sense: 'Smell',
    promptTitle: '2 things you can smell',
    instruction:
      'Take one slow breath in through your nose. Notice two subtle scents, or simply the freshness of the air.',
    examples: ['Chai or coffee nearby', 'Rain, soap, or paper'],
    accentBg: 'bg-[#F9E5DA]',
  },
  {
    stepNumber: 5,
    count: 1,
    sense: 'Taste',
    promptTitle: '1 thing you can taste',
    instruction:
      'Notice one taste lingering in your mouth, or take a small sip of water to anchor yourself in the present.',
    examples: ['Clean water', 'Mint, tea, or a neutral taste'],
    accentBg: 'bg-[#9CC5A8]/25',
  },
];

export const GROUNDING_ACTIVITIES: GroundingActivity[] = [
  {
    id: 'five-four-three-two-one',
    title: '5-4-3-2-1 Grounding',
    shortLabel: '5-4-3-2-1',
    durationLabel: '~3 min',
    summary:
      'Notice five sights, four physical sensations, three sounds, two scents, and one taste to reconnect with your surroundings.',
    introNote:
      'Helpful when thoughts race before an exam, presentation, or late at night. Move at your own pace and skip any step if needed.',
    accentBg: 'bg-[#EAE8F7]',
    accentBorder: 'border-[#B9B3E6]',
    steps: GROUNDING_STEPS,
  },
  {
    id: 'three-three-three',
    title: '3-3-3 Grounding',
    shortLabel: '3-3-3 Reset',
    durationLabel: '~2 min',
    summary:
      'A brisk, structured reset: name three things you see, notice three sounds, and gently move three parts of your body.',
    introNote:
      'Designed for quick breaks between classes or study blocks when you want a shorter sensory anchor.',
    accentBg: 'bg-[#DDEBF5]',
    accentBorder: 'border-[#8DB8D8]',
    steps: [
      {
        stepNumber: 1,
        count: 3,
        sense: 'See',
        promptTitle: 'Notice 3 things you can see',
        instruction:
          'Look slowly at three ordinary objects in front of you. Name their colour or shape silently in your mind.',
        examples: ['Edge of a textbook', 'A lamp or window frame', 'Your backpack or pen'],
        accentBg: 'bg-[#DDEBF5]',
      },
      {
        stepNumber: 2,
        count: 3,
        sense: 'Hear',
        promptTitle: 'Notice 3 sounds you can hear',
        instruction:
          'Let your attention widen to three gentle sounds—one close by, one across the room, and one outside.',
        examples: ['Ceiling fan blades', 'Footsteps in the hallway', 'Birds or street hum'],
        accentBg: 'bg-[#EAE8F7]',
      },
      {
        stepNumber: 3,
        count: 3,
        sense: 'Move',
        promptTitle: 'Gently move 3 parts of your body',
        instruction:
          'Release a little stiffness with three small, comfortable movements. Keep every motion gentle.',
        examples: ['Drop your shoulders down', 'Roll your ankles or wiggle toes', 'Unclench your jaw and stretch fingers'],
        descriptorChoices: ['Shoulders', 'Hands & Fingers', 'Neck', 'Ankles', 'Jaw'],
        accentBg: 'bg-[#9CC5A8]/25',
      },
    ],
  },
  {
    id: 'texture',
    title: 'Texture Exploration',
    shortLabel: 'Texture',
    durationLabel: '~2 min',
    summary:
      'Hold or touch a safe, nearby object and observe whether it feels smooth, rough, soft, firm, warm, or cool.',
    introNote:
      'Pick any safe everyday item within reach—a ceramic cup, cotton sleeve, wooden desk, or notebook cover.',
    accentBg: 'bg-[#F9E5DA]',
    accentBorder: 'border-[#EFB99A]',
    steps: [
      {
        stepNumber: 1,
        count: 2,
        sense: 'Surface',
        promptTitle: 'Notice smooth or rough surfaces',
        instruction:
          'Rest your fingertips lightly on a safe nearby object. Trace its surface slowly and notice whether parts feel smooth, textured, or rough.',
        examples: ['Notebook paper', 'Woven fabric of your sleeve', 'Smooth rim of a mug or bottle'],
        descriptorChoices: ['Smooth', 'Rough', 'Textured', 'Even'],
        accentBg: 'bg-[#F9E5DA]',
      },
      {
        stepNumber: 2,
        count: 2,
        sense: 'Firmness',
        promptTitle: 'Notice soft or firm support',
        instruction:
          'Press gently with your palm or fingertips. Observe whether the object yields softly or feels solid and firm.',
        examples: ['Soft pillow or sweater', 'Firm wooden desk', 'Flexible paperback cover'],
        descriptorChoices: ['Soft', 'Firm', 'Cushioned', 'Solid'],
        accentBg: 'bg-[#F3E6EF]',
      },
      {
        stepNumber: 3,
        count: 2,
        sense: 'Temperature',
        promptTitle: 'Notice warm or cool temperature',
        instruction:
          'Where comfortable, notice the temperature under your fingers—cool steel, room-temperature wood, or the warmth of your own hands.',
        examples: ['Cool metal bottle', 'Warm cup of tea', 'Neutral cotton cloth'],
        descriptorChoices: ['Warm', 'Cool', 'Neutral', 'Changing gently'],
        accentBg: 'bg-[#EAE8F7]',
      },
    ],
  },
  {
    id: 'nature',
    title: 'Nature Observation',
    shortLabel: 'Nature',
    durationLabel: '~2–3 min',
    summary:
      'Take an unhurried pause to observe leaves, clouds, trees, sunlight, or the open sky—through a window or outdoors.',
    introNote:
      'Completely optional and self-paced. If you are indoors without a window view, a potted plant or recalling a calm tree outside works too.',
    accentBg: 'bg-[#9CC5A8]/25',
    accentBorder: 'border-[#9CC5A8]',
    steps: [
      {
        stepNumber: 1,
        count: 1,
        sense: 'Focus',
        promptTitle: 'Choose one natural element to watch',
        instruction:
          'Let your eyes settle on one natural detail around you—leaves on a branch, passing clouds, sunlight on a wall, trees, or the open sky.',
        examples: ['Leaves moving in a breeze', 'Drifting afternoon clouds', 'Warm sunlight through a window'],
        descriptorChoices: ['Leaves', 'Clouds', 'Trees', 'Sunlight', 'The Sky'],
        accentBg: 'bg-[#9CC5A8]/25',
      },
      {
        stepNumber: 2,
        count: 2,
        sense: 'Movement & Light',
        promptTitle: 'Notice colour, shadow, and gentle movement',
        instruction:
          'Observe two small visual shifts without trying to analyse them—shades of green or blue, bright edges, or slow swaying.',
        examples: ['Edges of shadow on the ground', 'Slight sway of branches', 'Gradual shift in sky colour'],
        accentBg: 'bg-[#DDEBF5]',
      },
      {
        stepNumber: 3,
        count: 1,
        sense: 'Pause',
        promptTitle: 'Rest your gaze for one slow breath',
        instruction:
          'Keep watching softly as you take one easy breath in and let your shoulders settle on the exhale.',
        examples: ['Soft, wide gaze', 'Unhurried exhale'],
        accentBg: 'bg-[#EAE8F7]',
      },
    ],
  },
];

export function getGroundingActivity(id: GroundingActivityId): GroundingActivity {
  return GROUNDING_ACTIVITIES.find((a) => a.id === id) ?? GROUNDING_ACTIVITIES[0];
}

export function getGroundingProgressPercent(
  stepIndex: number,
  completed: boolean,
  totalSteps: number = GROUNDING_STEPS.length
): number {
  if (completed) return 100;
  const safeTotal = Math.max(1, totalSteps);
  const clamped = Math.max(0, Math.min(safeTotal - 1, stepIndex));
  return Math.round(((clamped + 1) / safeTotal) * 100);
}

/**
 * Danger-sign rules ("red flags") the auditor checks every intake against.
 *
 * Each rule is a small, readable structure: `groups` is a list of alternative
 * sets, and a rule fires only when *every* group has at least one alternative
 * present. That keeps rules specific enough to avoid the false alarms that make
 * this kind of tool useless at a real front desk.
 *
 * Sources are named per rule so a clinician can argue with the rule rather than
 * with the tool. They are public guidance summaries, not a clinical protocol,
 * and the app says so on screen.
 */

export const RED_FLAGS = [
  {
    id: 'chest_pain_cardiac',
    label: 'Chest pain with a cardiac feature',
    severity: 'urgent',
    groups: [
      ['chest pain', 'chest discomfort', 'chest tightness', 'chest heaviness', 'pain in chest'],
      ['sweating', 'sweaty', 'cold sweat', 'breathless', 'breathlessness', 'left arm', 'jaw pain', 'radiating', 'vomiting', 'vomit'],
    ],
    source: 'AHA heart-attack warning signs',
  },
  {
    id: 'breathless_at_rest',
    label: 'Breathlessness at rest or cannot finish a sentence',
    severity: 'urgent',
    groups: [
      ['breathless at rest', 'breathlessness at rest', 'cannot breathe', 'can t breathe', 'cannot speak', 'unable to speak', 'gasping', 'severe breathlessness', 'breathless while sitting', 'breathless on lying down'],
    ],
    source: 'WHO basic emergency triage',
  },
  {
    id: 'stroke_fast',
    label: 'Stroke signs (face, arm, speech)',
    severity: 'urgent',
    groups: [
      ['face droop', 'facial droop', 'face weakness', 'droop', 'slurred speech', 'slurred', 'speech difficulty', 'cannot speak clearly', 'arm weakness', 'one sided weakness', 'weakness on one side', 'cannot lift', 'mouth deviation'],
    ],
    source: 'AHA FAST stroke signs',
  },
  {
    id: 'infant_fever',
    label: 'Fever in an infant under 3 months',
    severity: 'urgent',
    groups: [
      ['infant', 'baby', 'newborn', '1 month', '2 month', '3 month', '2 weeks', '3 weeks', '4 weeks', '5 weeks', '6 weeks', '7 weeks', '8 weeks', '9 weeks', '10 weeks'],
      ['fever', 'temperature', 'hot to touch'],
    ],
    source: 'WHO IMCI young-infant rule',
  },
  {
    id: 'dehydration',
    label: 'Signs of dehydration',
    severity: 'high',
    groups: [
      ['no urine', 'not passing urine', 'very little urine', 'sunken eyes', 'unable to drink', 'not drinking', 'dry mouth', 'no tears', 'skin pinch'],
    ],
    source: 'WHO IMCI dehydration signs',
  },
  {
    id: 'pregnancy_bleeding',
    label: 'Bleeding in pregnancy',
    severity: 'urgent',
    groups: [
      ['pregnant', 'pregnancy', 'weeks pregnant', 'gestation', 'antenatal'],
      ['bleeding', 'blood', 'spotting'],
    ],
    source: 'WHO antenatal danger signs',
  },
  {
    id: 'thunderclap_headache',
    label: 'Sudden worst-ever headache',
    severity: 'urgent',
    groups: [
      ['worst headache', 'sudden severe headache', 'thunderclap', 'headache like never before', 'sudden headache', 'severe headache since this morning'],
    ],
    source: 'NICE suspected subarachnoid haemorrhage',
  },
  {
    id: 'self_harm',
    label: 'Self-harm or suicidal ideation',
    severity: 'urgent',
    groups: [
      ['suicide', 'suicidal', 'kill myself', 'end my life', 'self harm', 'hurt myself', 'want to die', 'no reason to live'],
    ],
    source: 'WHO mhGAP self-harm risk',
  },
  {
    id: 'first_seizure',
    label: 'Seizure or convulsion',
    severity: 'urgent',
    groups: [
      ['seizure', 'fits', 'convulsion', 'convulsions', 'fitting', 'shaking all over', 'upward eye rolling'],
    ],
    source: 'WHO basic emergency triage',
  },
  {
    id: 'anaphylaxis',
    label: 'Allergic reaction with airway or widespread skin signs',
    severity: 'urgent',
    groups: [
      ['tongue swelling', 'swelling of tongue', 'lip swelling', 'throat tight', 'throat closing', 'face swelling', 'hives', 'rash all over', 'widespread rash'],
      ['after eating', 'after food', 'after medicine', 'after tablet', 'after injection', 'peanut', 'shellfish', 'seafood', 'drug reaction'],
    ],
    source: 'WAO anaphylaxis criteria',
  },
  {
    id: 'prolonged_fever',
    label: 'Fever lasting five days or more',
    severity: 'high',
    groups: [
      ['fever', 'temperature'],
      ['5 days', '6 days', '7 days', '8 days', '10 days', '1 week', '2 weeks', 'more than 5 days', 'more than a week', 'one week'],
    ],
    source: 'NICE fever in under 5s / prolonged fever workup',
  },
  {
    id: 'blood_loss',
    label: 'Visible blood loss',
    severity: 'urgent',
    groups: [
      ['blood in vomit', 'vomiting blood', 'blood in stool', 'black stool', 'blood in motion', 'bleeding heavily', 'heavy bleeding', 'clots'],
    ],
    source: 'WHO basic emergency triage',
  },
  {
    id: 'confusion_elderly',
    label: 'New confusion or drowsiness in an older patient',
    severity: 'high',
    groups: [
      ['confused', 'confusion', 'drowsy', 'not responding', 'disoriented', 'unconscious', 'fainted', 'not making sense'],
      ['elderly', '65 year', '70 year', '72 year', '75 year', '78 year', '80 year', '82 year', '85 year', 'old man', 'old woman', 'grandmother', 'grandfather'],
    ],
    source: 'NICE delirium / sepsis in older adults',
  },
  {
    id: 'uncontrolled_bleeding',
    label: 'Bleeding that will not stop',
    severity: 'high',
    groups: [
      ['bleeding'],
      ['not stopping', 'continuous', 'soaking', 'heavy'],
    ],
    source: 'WHO basic emergency triage',
  },
];

export const SEVERITY_WEIGHT = { urgent: 25, high: 15, low: 5 };

export function redFlagById(id) {
  return RED_FLAGS.find((flag) => flag.id === id) ?? null;
}

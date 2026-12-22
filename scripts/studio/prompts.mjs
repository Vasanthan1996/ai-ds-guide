import { questions } from '../../src/studio/questions.mjs'
export const prompts = [
  {
    course: 'intro',
    en: 'Tell me about a recent project. What was one decision you made, and what was the outcome?',
    ta: 'உங்கள் சமீபத்திய திட்டம் ஒன்றைப் பற்றிச் சொல்லுங்கள். நீங்கள் எடுத்த முடிவு என்ன? அதன் விளைவு என்ன?',
  },
  {
    course: 'owner',
    en: 'Which part was your own responsibility? How did you verify it?',
    ta: 'உங்கள் தனிப்பட்ட பொறுப்பு எது? அதை எப்படிச் சரிபார்த்தீர்கள்?',
  },
  {
    course: 'baseline',
    en: 'How would you measure the outcome and choose a baseline?',
    ta: 'விளைவை எப்படி அளப்பீர்கள்? எதை ஒப்பீட்டுக்கு எடுத்துக் கொள்வீர்கள்?',
  },
  {
    course: 'cause',
    en: 'What else could have caused the change you measured? How would you check?',
    ta: 'முடிவு மாற வேறு என்ன காரணம் இருக்கலாம்? எப்படிச் சோதிப்பீர்கள்?',
  },
  ...questions,
]

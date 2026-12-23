// ─── AI Agents Service ─────────────────────────────────────────────────────
// Powered by Google Gemini 1.5 Flash (Free Tier)
// Get your free API key: https://aistudio.google.com

const GEMINI_API_KEY = 'AIzaSyDHuuYz9YkQJVHtbJ1NJ6c7CHqaAglctAM'; // Replace with your key
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;
// ─── Core API caller ───────────────────────────────────────────────────────
async function callGemini(prompt, systemInstruction = '') {
  const isWeb = typeof document !== 'undefined';
  const url = isWeb
    ? `https://corsproxy.io/?${encodeURIComponent(GEMINI_URL)}`
    : GEMINI_URL;

  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    systemInstruction: systemInstruction
      ? { parts: [{ text: systemInstruction }] }
      : undefined,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

// ─── Agent 1: LISTENER AGENT ───────────────────────────────────────────────
// Extracts structured health signals from the user's free-text problem dump
export async function listenerAgent(problemText, userProfile) {
  const system = `You are a compassionate medical listener AI. Extract structured health information from the user's problem description. Always respond in valid JSON only, no markdown.`;

  const prompt = `
User Profile:
- Age: ${userProfile.age}
- Gender: ${userProfile.gender}
- Diet: ${userProfile.dietType}
- Allergies: ${userProfile.allergies?.join(', ') || 'None'}
- Lifestyle: ${userProfile.lifestyle}
- On medication: ${userProfile.onMedication ? 'Yes - ' + userProfile.medicationDetails : 'No'}

User's problem description:
"${problemText}"

Extract and return JSON with this exact structure:
{
  "primaryCondition": "main health issue in simple words",
  "symptoms": ["symptom1", "symptom2"],
  "duration": "how long they've had this",
  "severity": "mild | moderate | severe",
  "affectedAreas": ["body part or system"],
  "triggers": ["what makes it worse"],
  "currentTreatments": ["what they're already doing"],
  "emotionalState": "brief note on how they seem to feel",
  "urgencyFlag": true or false (true if needs immediate doctor attention),
  "summary": "2-sentence compassionate summary of the problem"
}`;

  const raw = await callGemini(prompt, system);
  try {
    const clean = raw.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch {
    return { primaryCondition: 'Health concern', symptoms: [], summary: raw, urgencyFlag: false };
  }
}

// ─── Agent 2: PLANNER AGENT ────────────────────────────────────────────────
// Builds the full natural remedy plan
export async function plannerAgent(listenerOutput, userProfile) {
  const system = `You are an expert naturopathic doctor and nutritionist AI. Create detailed, personalized natural remedy plans using food as medicine. Always respond in valid JSON only, no markdown.`;

  const prompt = `
Create a complete natural food remedy plan for this patient.

Patient Profile:
- Age: ${userProfile.age}, Gender: ${userProfile.gender}
- Diet type: ${userProfile.dietType}
- Allergies: ${userProfile.allergies?.join(', ') || 'None'}
- Lifestyle: ${userProfile.lifestyle}
- On medication: ${userProfile.onMedication ? userProfile.medicationDetails : 'No'}

Health Analysis:
${JSON.stringify(listenerOutput, null, 2)}

Return JSON with this structure:
{
  "planTitle": "catchy name for their plan",
  "planType": "phase-based | day-by-day | milestone-based (choose best for condition)",
  "overview": "2-3 sentence plan overview",
  "minRecoveryDays": number,
  "maxRecoveryDays": number,
  "recoveryNote": "what to expect during recovery",
  "phases": [
    {
      "id": "phase_1",
      "title": "Phase name",
      "duration": "e.g. Days 1-7",
      "goal": "what this phase achieves",
      "foods": [
        {
          "name": "Food name",
          "emoji": "🥗",
          "quantity": "exact amount",
          "frequency": "how often per day",
          "timing": "morning / evening / with meals",
          "benefit": "why this helps specifically",
          "preparation": "how to prepare it"
        }
      ],
      "avoidFoods": ["food to avoid and why"],
      "lifestyleTips": ["tip1", "tip2"],
      "checkpointQuestion": "question to assess progress at end of this phase"
    }
  ],
  "conflictWarnings": ["any food-medication conflict if applicable"],
  "importantDisclaimer": "safety note"
}`;

  const raw = await callGemini(prompt, system);
  try {
    const clean = raw.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch {
    throw new Error('Failed to generate plan. Please try again.');
  }
}

// ─── Agent 3: CHECKIN AGENT ────────────────────────────────────────────────
// Generates daily check-in questions based on current plan phase
export async function checkinAgent(plan, currentPhaseIndex, previousCheckins, dayNumber) {
  const system = `You are a warm, caring health companion AI. Generate personalized daily check-in questions. Always respond in valid JSON only, no markdown.`;

  const currentPhase = plan.phases?.[currentPhaseIndex];
  const lastCheckin  = previousCheckins?.[previousCheckins.length - 1];

  const prompt = `
The user is on Day ${dayNumber} of their health recovery plan.

Current Phase: ${currentPhase?.title || 'Recovery'}
Phase Goal: ${currentPhase?.goal || ''}
Foods they should have had: ${currentPhase?.foods?.map(f => f.name).join(', ')}

Last check-in summary: ${lastCheckin ? JSON.stringify(lastCheckin) : 'First check-in'}

Generate 3 warm, specific daily check-in questions. Return JSON:
{
  "greeting": "warm personalized greeting for Day ${dayNumber}",
  "questions": [
    {
      "id": "q1",
      "text": "specific question about their symptoms or how they feel",
      "type": "scale | yes_no | text",
      "scaleMin": 1,
      "scaleMax": 10,
      "scaleMinLabel": "Very poor",
      "scaleMaxLabel": "Excellent"
    },
    {
      "id": "q2", 
      "text": "question about whether they followed the food plan",
      "type": "yes_no"
    },
    {
      "id": "q3",
      "text": "open question about anything new they noticed",
      "type": "text"
    }
  ],
  "motivationalNote": "short encouraging message"
}`;

  const raw = await callGemini(prompt, system);
  try {
    const clean = raw.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch {
    return {
      greeting: `Good day! Day ${dayNumber} of your healing journey.`,
      questions: [
        { id: 'q1', text: 'How are you feeling overall today?', type: 'scale', scaleMin: 1, scaleMax: 10, scaleMinLabel: 'Very poor', scaleMaxLabel: 'Excellent' },
        { id: 'q2', text: 'Did you follow your food plan today?', type: 'yes_no' },
        { id: 'q3', text: 'Any new changes or observations?', type: 'text' },
      ],
      motivationalNote: 'Every day is a step forward. Keep going!',
    };
  }
}

// ─── Agent 4: ADAPTER AGENT ───────────────────────────────────────────────
// Adapts the plan based on check-in responses
export async function adapterAgent(plan, checkinResponses, dayNumber) {
  const system = `You are a naturopathic doctor AI. Analyze patient check-in responses and provide plan adjustments. Always respond in valid JSON only, no markdown.`;

  const prompt = `
Patient has completed Day ${dayNumber} check-in.

Current Plan Overview: ${plan.overview}
Current Phase: ${plan.phases?.[0]?.title}

Check-in Responses:
${JSON.stringify(checkinResponses, null, 2)}

Analyze and return JSON:
{
  "overallProgress": "improving | stable | declining",
  "progressScore": number between 0-100,
  "analysis": "2-sentence analysis of their progress",
  "adjustments": [
    {
      "type": "add | remove | modify | emphasize",
      "item": "food or habit name",
      "reason": "why this adjustment"
    }
  ],
  "encouragement": "personalized motivational message based on their responses",
  "phaseReadyToAdvance": true or false,
  "doctorVisitRecommended": true or false,
  "doctorVisitReason": "reason if true"
}`;

  const raw = await callGemini(prompt, system);
  try {
    const clean = raw.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch {
    return {
      overallProgress: 'stable',
      progressScore: 50,
      analysis: 'Keep following your plan consistently.',
      adjustments: [],
      encouragement: 'You are doing great! Stay consistent.',
      phaseReadyToAdvance: false,
      doctorVisitRecommended: false,
    };
  }
}

// ─── Agent 5: MARKETPLACE AGENT ───────────────────────────────────────────
// Suggests products to buy based on the plan
export async function marketplaceAgent(plan) {
  const system = `You are a natural health product recommender AI. Suggest specific, buyable products for the user's remedy plan. Always respond in valid JSON only, no markdown.`;

  const allFoods = plan.phases?.flatMap(p => p.foods?.map(f => f.name)) || [];

  const prompt = `
Based on this natural remedy plan, suggest products the user can easily buy.

Foods/ingredients in the plan: ${allFoods.join(', ')}

Return JSON array of up to 8 products:
[
  {
    "name": "Product name",
    "type": "supplement | food | herb | tea | oil | spice",
    "emoji": "🌿",
    "description": "brief description of what it is and why it helps",
    "searchQuery": "exact Amazon/health store search term",
    "averagePrice": "approx price range in USD",
    "priority": "essential | recommended | optional",
    "amazonSearchUrl": "https://www.amazon.com/s?k=search+term+here"
  }
]`;

  const raw = await callGemini(prompt, system);
  try {
    const clean = raw.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch {
    return [];
  }
}

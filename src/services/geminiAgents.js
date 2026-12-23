// 🤖 GEMINI AI SERVICE — All Agents

const GROQ_API_KEY = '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';

async function callGemini(prompt, systemInstruction = '', retries = 3) {
  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const messages = [];
  if (systemInstruction) messages.push({ role: 'system', content: systemInstruction });
  messages.push({ role: 'user', content: prompt });

  for (let i = 0; i < retries; i++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages,
        max_tokens: 2048,
        temperature: 0.7,
      }),
    });

    if (res.status === 429) {
      const wait = (i + 1) * 5000;
      await new Promise(r => setTimeout(r, wait));
      continue;
    }

    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content || '';
  }
}

export async function listenerAgent(userProblemText, userProfile) {
  const systemPrompt = `You are a compassionate health listener AI. 
Your job is to carefully read what the user has written about their health problem and extract key health signals.
Always respond in valid JSON only. No markdown, no extra text.`;

  const prompt = `
User Profile:
- Age: ${userProfile.age}
- Gender: ${userProfile.gender}
- Diet Type: ${userProfile.dietType}
- Allergies: ${userProfile.allergies?.join(', ') || 'None'}
- Lifestyle: ${userProfile.lifestyle}
- Currently on medication: ${userProfile.onMedication ? 'Yes - ' + (userProfile.medicationDetails || 'not specified') : 'No'}

User's Health Problem (their own words):
"${userProblemText}"

Extract and return this JSON:
{
  "primaryCondition": "main health condition in simple terms",
  "symptoms": ["symptom1", "symptom2"],
  "severity": "mild | moderate | severe",
  "duration": "how long they've had this",
  "affectedAreas": ["body area 1"],
  "emotionalState": "brief note on their emotional tone",
  "redFlags": ["any urgent symptoms that need doctor attention"],
  "keyInsights": "2 sentence summary of their situation"
}`;

  const result = await callGemini(prompt, systemPrompt);
  return JSON.parse(result.replace(/```json|```/g, '').trim());
}

export async function plannerAgent(healthInsights, userProfile) {
  const systemPrompt = `You are an expert in natural medicine, Ayurveda, and nutritional therapy.
You create personalized natural food and lifestyle remedy plans.
Always respond in valid JSON only. No markdown, no extra text.
IMPORTANT: Always recommend consulting a doctor for severe conditions.
Consider allergies and diet restrictions strictly.`;

  const prompt = `
User Profile:
- Age: ${userProfile.age}, Gender: ${userProfile.gender}
- Diet: ${userProfile.dietType}
- Allergies: ${userProfile.allergies?.join(', ') || 'None'}
- Lifestyle: ${userProfile.lifestyle}
- On medication: ${userProfile.onMedication ? userProfile.medicationDetails : 'No'}

Health Analysis:
${JSON.stringify(healthInsights, null, 2)}

Create a complete natural remedy plan. Decide the best format (phases/days/milestones) based on the condition severity and type.

Return this JSON:
{
  "planTitle": "personalized plan name",
  "planFormat": "phases | days | milestones",
  "planSummary": "2-3 sentence overview",
  "timeline": {
    "minimum": "e.g. 2 weeks",
    "maximum": "e.g. 6 weeks",
    "explanation": "why this range"
  },
  "stages": [
    {
      "id": "stage_1",
      "title": "Stage title",
      "duration": "e.g. Week 1-2",
      "description": "what happens in this stage",
      "foods": [
        {
          "name": "food name",
          "emoji": "🥗",
          "quantity": "amount per day",
          "timing": "when to consume",
          "benefit": "why this helps",
          "preparation": "how to prepare"
        }
      ],
      "lifestyle": ["lifestyle tip 1", "lifestyle tip 2"],
      "avoid": ["thing to avoid 1"]
    }
  ],
  "foodConflicts": ["any food-medication conflicts if on medication"],
  "doctorNote": "when to consult a doctor - be specific",
  "successMarkers": ["sign of improvement 1", "sign of improvement 2"],
  "dailyCheckInQuestions": ["question 1 to track progress", "question 2", "question 3"]
}`;

  const result = await callGemini(prompt, systemPrompt);
  return JSON.parse(result.replace(/```json|```/g, '').trim());
}

export async function checkInAgent(plan, previousCheckIns, dayNumber) {
  const systemPrompt = `You are a caring health companion doing a daily check-in.
Ask warm, conversational questions about the user's progress.
Be encouraging and empathetic. Respond in valid JSON only.`;

  const lastCheckIn = previousCheckIns[previousCheckIns.length - 1];

  const prompt = `
Plan: ${plan.planTitle} for ${plan.timeline?.minimum} to ${plan.timeline?.maximum}
Day ${dayNumber} of the plan.

Previous check-in summary: ${lastCheckIn ? JSON.stringify(lastCheckIn) : 'First check-in'}

Generate today's check-in conversation. Return JSON:
{
  "greeting": "warm personalized greeting for day ${dayNumber}",
  "questions": [
    {
      "id": "q1",
      "question": "conversational question about their symptoms",
      "type": "scale | yesno | text",
      "options": ["if scale: 1-10 or yesno: Yes/No"]
    },
    {
      "id": "q2",
      "question": "question about whether they followed the food plan",
      "type": "yesno",
      "options": ["Yes, completely", "Partially", "Not today"]
    },
    {
      "id": "q3",
      "question": "question about how they're feeling overall",
      "type": "scale",
      "options": ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]
    }
  ],
  "motivationalNote": "encouraging message based on their journey day"
}`;

  const result = await callGemini(prompt, systemPrompt);
  return JSON.parse(result.replace(/```json|```/g, '').trim());
}

export async function adapterAgent(plan, checkInResponses, allCheckIns) {
  const systemPrompt = `You are a natural health advisor analyzing patient progress.
Based on check-in responses, provide plan adjustments and encouragement.
Respond in valid JSON only.`;

  const prompt = `
Original Plan: ${plan.planTitle}
Total check-ins so far: ${allCheckIns.length}

Latest check-in responses:
${JSON.stringify(checkInResponses, null, 2)}

All previous check-in scores: ${allCheckIns.map(c => c.overallScore || 5).join(', ')}

Analyze and return:
{
  "overallScore": <number 1-10 based on responses>,
  "progressStatus": "improving | stable | concerning",
  "feedback": "personalized feedback on their progress (2-3 sentences)",
  "adjustments": ["specific plan adjustment if needed", "or empty if plan is working"],
  "encouragement": "warm motivational message",
  "planAdaptation": "none | minor | significant",
  "adaptationDetails": "what to change in the plan if needed"
}`;

  const result = await callGemini(prompt, systemPrompt);
  return JSON.parse(result.replace(/```json|```/g, '').trim());
}

export async function marketplaceAgent(plan) {
  const systemPrompt = `You are a natural health product advisor.
Suggest specific products the user can buy to follow their natural remedy plan.
Respond in valid JSON only.`;

  const allFoods = plan.stages?.flatMap(s => s.foods?.map(f => f.name) || []) || [];

  const prompt = `
Health Plan: ${plan.planTitle}
Foods/Remedies in plan: ${allFoods.join(', ')}

Suggest buyable products for this plan. Return JSON:
{
  "products": [
    {
      "id": "p1",
      "name": "product name",
      "category": "herb | supplement | food | tea | oil",
      "emoji": "🌿",
      "description": "what it is and why it's in the plan",
      "howToUse": "brief usage instruction",
      "searchQuery": "exact search term to find on Amazon/iHerb",
      "priceRange": "approx price range in USD",
      "priority": "essential | recommended | optional"
    }
  ],
  "shoppingTip": "general tip for buying natural health products"
}`;

  const result = await callGemini(prompt, systemPrompt);
  return JSON.parse(result.replace(/```json|```/g, '').trim());
}
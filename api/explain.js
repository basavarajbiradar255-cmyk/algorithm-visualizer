/**
 * Vercel Serverless Function: api/explain.js
 * Google Gemini 2.0 Flash AI Tutor Proxy
 */

export default async function handler(req, res) {
  // Set CORS headers for all incoming requests
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, x-gemini-key'
  );

  // Handle preflight OPTIONS request
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST method
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch (err) {
        body = {};
      }
    }

    const { code, language, step, currentStep, question, userQuestion, customApiKey } = body || {};
    const activeStep = step || currentStep || {};
    const activeQuestion = question || userQuestion || null;

    const apiKey = process.env.GEMINI_API_KEY || customApiKey || req.headers['x-gemini-key'] || '';

    // Language-specific hints
    const getLanguageHint = (lang) => {
      const l = String(lang || '').toLowerCase().trim();
      if (l === 'cpp' || l === 'c++' || l === 'c') {
        return 'for C++ mention pointers/pass-by-value';
      }
      if (l === 'rust') {
        return 'for Rust mention ownership/borrowing';
      }
      if (l === 'java') {
        return 'for Java mention primitives vs objects';
      }
      if (l === 'python') {
        return 'for Python mention dynamic typing/mutability';
      }
      if (l === 'go' || l === 'golang') {
        return 'for Go mention slices sharing backing memory';
      }
      return '';
    };

    const langHint = getLanguageHint(language);
    let systemPrompt =
      'You are a friendly programming tutor. The student watches their code execute step by step. Be concise and concrete, reference actual variable values. Max 5 short sentences.';
    if (langHint) {
      systemPrompt += ` Language hint: ${langHint}.`;
    }

    // Build prompt: if "question" exists -> chat mode; otherwise -> explain current step JSON
    let prompt = '';
    const stepJsonStr = typeof activeStep === 'string' ? activeStep : JSON.stringify(activeStep, null, 2);

    if (activeQuestion) {
      prompt = `Here is the student's code in ${language || 'the selected language'}:\n\`\`\`${language || ''}\n${code || ''}\n\`\`\`\n\n`;
      if (activeStep && Object.keys(activeStep).length > 0) {
        prompt += `Current Step State:\n${stepJsonStr}\n\n`;
      }
      prompt += `Student's Question: "${activeQuestion}"\n\nPlease answer the question directly and concisely.`;
    } else {
      prompt = `Here is the student's code in ${language || 'the selected language'}:\n\`\`\`${language || ''}\n${code || ''}\n\`\`\`\n\n`;
      prompt += `Current Step JSON:\n${stepJsonStr}\n\n`;
      prompt += `Please explain this execution step concretely, noting variable updates, pointer shifts, or stack/memory changes.`;
    }

    // If no API key configured, generate a local fallback explanation
    if (!apiKey) {
      const fallbackText = generateLocalExplanation({
        code,
        language,
        step: activeStep,
        question: activeQuestion
      });
      return res.status(200).json({
        explanation: fallbackText,
        text: fallbackText,
        source: 'local-fallback',
        note: 'GEMINI_API_KEY is not set. Using local explanation engine.'
      });
    }

    // Call Google Gemini 2.0 Flash generateContent endpoint
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

    const requestPayload = {
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }]
        }
      ]
    };

    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestPayload)
    });

    if (!response.ok) {
      const errText = await response.text();
      console.warn(`Gemini API returned status ${response.status}: ${errText}`);
      const fallbackText = generateLocalExplanation({
        code,
        language,
        step: activeStep,
        question: activeQuestion
      });
      return res.status(200).json({
        explanation: fallbackText,
        text: fallbackText,
        source: 'local-fallback',
        warning: `Gemini API returned HTTP ${response.status}. Fallback used.`
      });
    }

    const data = await response.json();
    const explanation =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No explanation generated by Gemini.';

    return res.status(200).json({
      explanation,
      text: explanation,
      source: 'gemini-2.0-flash'
    });
  } catch (error) {
    console.error('api/explain.js error:', error);
    const fallbackText = generateLocalExplanation({
      code: req.body?.code,
      language: req.body?.language,
      step: req.body?.step || req.body?.currentStep,
      question: req.body?.question || req.body?.userQuestion
    });
    return res.status(200).json({
      explanation: fallbackText,
      text: fallbackText,
      error: error.message,
      source: 'local-fallback'
    });
  }
}

/**
 * Intelligent offline local explanation fallback
 */
function generateLocalExplanation({ code, language, step, question }) {
  if (question) {
    const line = step?.line || 1;
    const vars = step?.variables || {};
    return `At line ${line}, the program is executing with variables ${JSON.stringify(vars)}. In ${language || 'this language'}, data invariants and scope are maintained as execution progresses.`;
  }

  const line = step?.line || 1;
  const lineContent = (step?.lineContent || '').trim();
  const type = step?.type || 'STEP';
  const vars = step?.changedVars || step?.variables || {};

  let text = `Line ${line}: "${lineContent}". `;
  if (type === 'COMPARE') {
    text += 'Values are being compared to decide the conditional branch or order.';
  } else if (type === 'SWAP') {
    text += 'Elements are swapped in memory to arrange them in sorted order.';
  } else if (type === 'ASSIGN') {
    const keys = Object.keys(vars);
    if (keys.length > 0) {
      text += `Updated variables ${keys.join(', ')} to ${JSON.stringify(vars)}.`;
    } else {
      text += 'Variables in current scope were updated.';
    }
  } else if (type === 'CALL') {
    text += 'Allocating a new stack frame for function invocation.';
  } else if (type === 'RETURN') {
    text += 'Function execution finished, returning value to the caller.';
  } else {
    text += 'Instruction executed and state progressed.';
  }

  return text;
}

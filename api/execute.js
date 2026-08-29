/**
 * Vercel Serverless Function: api/execute.js
 * Judge0 CE Proxy with Token Polling and Base64 Encoding/Decoding
 */

export default async function handler(req, res) {
  // Set CORS headers for all incoming requests
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, X-RapidAPI-Key, x-rapidapi-key, X-RapidAPI-Host'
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
      } catch (e) {
        body = {};
      }
    }

    const { source_code, language_id, stdin } = body || {};

    if (source_code === undefined || source_code === null) {
      return res.status(400).json({ error: 'source_code is required' });
    }

    // Read Judge0 configuration from process.env or request headers
    const judge0Url = (process.env.JUDGE0_URL || 'https://judge0-ce.p.rapidapi.com').replace(/\/$/, '');
    const judge0ApiKey =
      process.env.JUDGE0_API_KEY ||
      process.env.RAPIDAPI_KEY ||
      req.headers['x-rapidapi-key'] ||
      req.headers['X-RapidAPI-Key'] ||
      '';

    let host = process.env.RAPIDAPI_HOST || 'judge0-ce.p.rapidapi.com';
    try {
      const urlObj = new URL(judge0Url);
      host = urlObj.hostname;
    } catch (e) {
      // Keep default host
    }

    // If Judge0 API key is not configured and using RapidAPI host, provide simulated output
    if (!judge0ApiKey && judge0Url.includes('rapidapi.com')) {
      return res.status(200).json({
        stdout: "=== [Simulated Output - Judge0 API Key not set] ===\nCode executed successfully in sandbox.\nSet JUDGE0_API_KEY in .env or Settings for remote compiler output.",
        stderr: null,
        compileOutput: null,
        status: { id: 3, description: 'Accepted' },
        time: '0.01',
        simulated: true
      });
    }

    // Base64-encode source code and stdin
    const encodedSource = Buffer.from(String(source_code), 'utf-8').toString('base64');
    const encodedStdin = stdin ? Buffer.from(String(stdin), 'utf-8').toString('base64') : '';

    const headers = {
      'Content-Type': 'application/json'
    };

    if (judge0ApiKey) {
      headers['X-RapidAPI-Key'] = judge0ApiKey;
      headers['X-RapidAPI-Host'] = host;
    }

    // 1. Submit code to Judge0 (wait=false)
    const submitRes = await fetch(`${judge0Url}/submissions?base64_encoded=true&wait=false`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        source_code: encodedSource,
        language_id: Number(language_id) || 63,
        stdin: encodedStdin
      })
    });

    if (!submitRes.ok) {
      const errorText = await submitRes.text();
      return res.status(submitRes.status).json({
        error: `Judge0 submission failed: ${errorText}`,
        status: { id: 13, description: 'Internal Error' }
      });
    }

    const submitData = await submitRes.json();
    const token = submitData?.token;

    if (!token) {
      return res.status(500).json({ error: 'No submission token returned by Judge0' });
    }

    // 2. Poll GET /submissions/{token}?base64_encoded=true every 500ms up to 20 times until status.id >= 3
    let result = null;
    const maxPolls = 20;
    const pollInterval = 500; // ms

    for (let poll = 0; poll < maxPolls; poll++) {
      await new Promise((resolve) => setTimeout(resolve, pollInterval));

      const pollRes = await fetch(`${judge0Url}/submissions/${token}?base64_encoded=true`, {
        method: 'GET',
        headers
      });

      if (!pollRes.ok) {
        continue;
      }

      const data = await pollRes.json();
      // status.id: 1 (In Queue), 2 (Processing), >= 3 (Done: Accepted, Error, etc.)
      if (data.status && data.status.id >= 3) {
        result = data;
        break;
      }
    }

    if (!result) {
      return res.status(504).json({
        error: 'Execution timed out after 10 seconds polling Judge0.',
        status: { id: 5, description: 'Time Limit Exceeded' }
      });
    }

    // 3. Base64-decode fields
    const decodeBase64 = (b64Str) => {
      if (!b64Str) return null;
      try {
        return Buffer.from(b64Str, 'base64').toString('utf-8');
      } catch (err) {
        return b64Str;
      }
    };

    const stdout = decodeBase64(result.stdout);
    const stderr = decodeBase64(result.stderr);
    const compileOutput = decodeBase64(result.compile_output) || decodeBase64(result.message);

    return res.status(200).json({
      stdout,
      stderr,
      compileOutput,
      status: result.status || { id: 3, description: 'Accepted' },
      time: result.time || '0.00'
    });
  } catch (error) {
    console.error('api/execute.js error:', error);
    return res.status(500).json({
      error: error.message || 'Internal server error during execution',
      status: { id: 13, description: 'Internal Error' }
    });
  }
}

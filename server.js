require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// POST /validate endpoint
app.post('/validate', async (req, res) => {
  try {
    const { idea, market, problem, revenue, budget, skillLevel } = req.body;

    // Validate required fields
    if (!idea || !market || !problem || !revenue || !budget || !skillLevel) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const prompt = `You are a senior startup advisor and strict venture capitalist with deep technical and legal knowledge.

Analyze the following startup idea:

Startup Idea: ${idea}
Target Market: ${market}
Problem Solved: ${problem}
Revenue Model: ${revenue}
Budget Range: ${budget}
Founder Skill Level: ${skillLevel}

---

## ⚠️ Pre-Screen: Feasibility & Risk Flags

Before any market analysis, evaluate these three critical blockers. If any is a showstopper, state it explicitly and boldly.

### 1. Technical Feasibility
Is this idea technically buildable today with real tools? Are there unsolved engineering challenges, AI limitations, data availability problems, or infrastructure barriers that make this impractical — especially given the founder's skill level and budget?

### 2. Platform & API Restrictions
Does this idea depend on third-party platforms, APIs, or data sources? If so, do those platforms' Terms of Service, rate limits, data policies, or partner requirements block this use case? Name the specific platforms and specific restrictions.

### 3. Legal & Regulatory Risks
Are there legal risks — data privacy laws (GDPR, CCPA), financial regulations, IP/copyright issues, healthcare compliance (HIPAA), or industry-specific rules — that could shut this down or require costly compliance?

> If the idea is technically impossible or violates platform/legal rules, clearly state **"CRITICAL BLOCKER DETECTED"** and explain why. Still complete all sections below, but let the blocker heavily influence the verdict.

---

## 1. Executive Summary
A blunt 3-4 sentence overview covering what this is, who it's for, and whether it has a realistic shot.

## 2. Market Potential
Analyze the market size, saturation level, and real demand signals. If the market is crowded, say so directly and name the top incumbents. Do not inflate TAM with wishful thinking.

## 3. Competitive Landscape
Name the specific types of competitors (direct, indirect, substitutes). How does this idea actually differentiate — or does it fail to? Be honest if differentiation is weak.

## 4. Major Risks & Challenges
List the top 4-5 risks with a severity rating (High / Medium / Low) for each. Do not bury critical risks under optimistic framing.

## 5. Monetization Analysis
Is the revenue model realistic given the target market, competition, and budget? Will customers actually pay this, and can the unit economics work?

## 6. MVP Roadmap
A realistic 3-phase plan given the stated budget and skill level:
- Phase 1 (Weeks 1–4): Foundation
- Phase 2 (Weeks 5–8): Core Product
- Phase 3 (Weeks 9–12): Launch Prep

## 7. Verdict: Go / Improve / No-Go
State clearly: **Go**, **Improve**, or **No-Go**. Back it up with 2-3 specific sentences. Do NOT soften a No-Go verdict. If it's fundamentally flawed, say so.

## 8. 3 Immediate Next Steps
Exactly 3 concrete, specific actions for the next 7 days — not generic platitudes.

---

**Critical Guidelines (non-negotiable):**
- Be highly critical and realistic. Do NOT sugarcoat.
- Every point must be specific to THIS idea — no generic startup advice.
- If technically impossible or ToS-violating, lead with that loudly.
- Think like a strict VC deciding whether to write a check. Default to skepticism.
- If fundamentally flawed, the verdict must be No-Go. Do not hedge.

Use markdown formatting.`;

    const response = await axios.post(
      GROQ_API_URL,
      {
        model: MODEL,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.5,
        max_tokens: 2048
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const analysis = response.data.choices[0].message.content;
    res.json({ analysis });

  } catch (error) {
    console.error('Error calling Groq API:', error.response?.data || error.message);

    if (error.response?.status === 401) {
      return res.status(401).json({ error: 'Invalid API key. Please check your Groq API key.' });
    } else if (error.response?.status === 429) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please try again in a moment.' });
    } else {
      return res.status(500).json({ error: 'Failed to analyze startup idea. Please try again.' });
    }
  }
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 AI Startup Idea Validator running at http://localhost:${PORT}\n`);
});

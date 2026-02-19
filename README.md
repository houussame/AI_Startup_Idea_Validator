# AI Startup Idea Validator 🚀

An AI-powered startup advisor that analyzes your business ideas using the **Groq API** and **LLaMA 3 70B**. Get blunt, realistic, and professional feedback on your startup concept in seconds.

## 🌟 Overview

The AI Startup Idea Validator acts as a strict venture capitalist and senior startup advisor. It analyzes your idea across several dimensions:
- **Technical Feasibility**: Can it actually be built?
- **Legal & Platform Risks**: Are there regulatory or API blockers?
- **Market Potential**: Is there real demand?
- **Monetization**: Is the revenue model sustainable?
- **MVP Roadmap**: A practical 3-phase plan to launch.

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- A Groq API Key (Get one at [console.groq.com](https://console.groq.com/))

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory and add your Groq API key:
   ```env
   GROQ_API_KEY=your_api_key_here
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 💡 Try This Example

Copy and paste the following into the validator to see a **High-Potential B2B Idea** analysis:

| Field | Value |
| :--- | :--- |
| **Startup Idea** | AI tool that monitors SaaS product usage data and predicts customer churn 30 days in advance, then automatically suggests retention actions. |
| **Target Market** | Mid-sized SaaS companies (20–200 employees) |
| **Problem Being Solved** | Companies lose customers without early warning and react too late. |
| **Revenue Model** | $299/month subscription per company |
| **Budget Range** | High |
| **Technical Skill Level** | Advanced |

## 🛠️ Tech Stack
- **Backend**: Node.js, Express
- **Frontend**: Vanilla HTML5, CSS3, JavaScript
- **AI Engine**: Groq API (LLaMA-3 70B)
- **Formatting**: Marked.js for markdown rendering

---
*Disclaimer: AI analysis is for informational purposes only. Always conduct your own due diligence before starting a business.*

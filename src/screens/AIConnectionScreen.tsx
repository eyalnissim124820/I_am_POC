import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import type { CognitiveAbility } from '../types';
import '../styles/AIConnection.css';

const PROMPT_TEXT = `Please analyze my conversation history with you and provide a structured summary covering:

1. **Tasks I most frequently ask you to perform** — List the top 5 task categories (e.g., writing emails, solving math problems, making decisions, creative writing, coding, research).

2. **Cognitive abilities I appear to be outsourcing** — For each of the following 6 abilities, rate how much I rely on you (High / Medium / Low):
   - Writing & Spelling
   - Decision-Making
   - Memory & Learning
   - Critical Thinking
   - Problem Solving
   - Self-Expression & Communication

3. **Estimated frequency** — How often I seem to use you for each ability (daily, weekly, occasionally).

4. **Dependency level** — For each ability, estimate whether I could likely perform the task without you (Yes / Partially / No).

5. **Notable patterns** — Any interesting patterns in how I interact with you (e.g., I always ask you to rewrite my text, I rarely question your answers, I use you as a memory aid).

Please format your response as a clean, structured text summary.`;

export default function AIConnectionScreen() {
  const { user, saveCognitiveProfile, skipAIConnection } = useApp();
  const navigate = useNavigate();

  const [copied, setCopied] = useState(false);
  const [response, setResponse] = useState('');
  const [activeStep, setActiveStep] = useState(1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [showSkipSheet, setShowSkipSheet] = useState(false);

  const isReturning = user?.profileType === 'analyzed';

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(PROMPT_TEXT);
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = PROMPT_TEXT;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAnalyze = async () => {
    if (!response.trim()) return;
    setIsAnalyzing(true);
    setError('');

    // Simulate analysis with a delay
    await new Promise((r) => setTimeout(r, 2500));

    if (response.trim().length < 50) {
      setIsAnalyzing(false);
      setError(
        "Something went wrong. Make sure you pasted the full response from your AI and try again."
      );
      return;
    }

    // Generate profile from the response (simulated)
    const profile: CognitiveAbility[] = generateProfile(response);
    saveCognitiveProfile(profile);
    navigate('/personal-analysis', { replace: true });
  };

  const handleSkip = () => {
    skipAIConnection();
    navigate('/home', { replace: true });
  };

  return (
    <div className="ai-connection-screen">
      {showSkipSheet && (
        <div className="bottom-sheet-overlay" onClick={() => setShowSkipSheet(false)}>
          <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
            <h2>Skip for now?</h2>
            <p>
              Your training will be generic until you connect your AI. You can do this anytime from
              your profile.
            </p>
            <button className="btn btn-secondary" onClick={handleSkip}>
              Continue without connecting
            </button>
            <button className="btn btn-primary" onClick={() => setShowSkipSheet(false)}>
              Go back
            </button>
          </div>
        </div>
      )}

      <div className="ai-connection-content">
        <h1>{isReturning ? 'Update your profile' : "Let's see how you use AI."}</h1>
        <p className="ai-subtitle">
          We built a prompt for you. Paste it into any AI tool you use — ChatGPT, Claude, Gemini,
          anything. Run it, copy the response, and paste it back here. That's it.
        </p>

        <div className="step-indicator">
          <div className={`step ${activeStep >= 1 ? 'active' : ''}`}>
            <span className="step-number">1</span>
            <span className="step-label">Copy this prompt and paste it in your AI</span>
          </div>
          <div className={`step ${activeStep >= 2 ? 'active' : ''}`}>
            <span className="step-number">2</span>
            <span className="step-label">Paste the response back here</span>
          </div>
        </div>

        <button
          className={`btn btn-primary copy-btn ${copied ? 'copied' : ''}`}
          onClick={handleCopyPrompt}
        >
          {copied ? 'Copied!' : 'Copy prompt'}
        </button>

        <div className="response-section">
          <label>Then paste the response here:</label>
          <textarea
            className="response-textarea"
            placeholder="Paste the response from your AI here..."
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            onFocus={() => setActiveStep(2)}
            disabled={isAnalyzing}
            rows={8}
          />
        </div>

        {error && <p className="ai-error">{error}</p>}

        {isAnalyzing ? (
          <div className="analyzing-state">
            <div className="spinner" />
            <p>Building your cognitive profile...</p>
          </div>
        ) : (
          <>
            <button
              className="btn btn-primary"
              onClick={handleAnalyze}
              disabled={!response.trim()}
            >
              Analyze my results
            </button>
            <button className="btn-link" onClick={() => setShowSkipSheet(true)}>
              Skip for now
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function generateProfile(response: string): CognitiveAbility[] {
  // Simulated profile generation based on response content
  const text = response.toLowerCase();
  const abilities: CognitiveAbility[] = [
    {
      name: 'Writing & Spelling',
      score: text.includes('writing') || text.includes('high') ? 25 : 55,
      level: 'At risk',
      insight: "You've been outsourcing most of your writing to AI.",
    },
    {
      name: 'Decision-Making',
      score: text.includes('decision') ? 30 : 60,
      level: 'Moderate',
      insight: 'A lot of your choices are being guided by AI lately.',
    },
    {
      name: 'Memory & Learning',
      score: text.includes('memory') ? 28 : 52,
      level: 'Moderate',
      insight: "You're using AI as your primary recall tool.",
    },
    {
      name: 'Critical Thinking',
      score: text.includes('critical') ? 35 : 65,
      level: 'Moderate',
      insight: 'You tend to accept AI outputs without questioning them.',
    },
    {
      name: 'Problem Solving',
      score: text.includes('problem') || text.includes('solving') ? 20 : 58,
      level: 'At risk',
      insight: "You're letting AI do the heavy lifting on problem breakdown.",
    },
    {
      name: 'Self-Expression & Communication',
      score: text.includes('communication') || text.includes('expression') ? 32 : 70,
      level: 'Stable',
      insight: 'Your personal voice is still present in your communication.',
    },
  ];

  // Recalculate levels
  return abilities.map((a) => ({
    ...a,
    level: a.score < 40 ? 'At risk' : a.score < 70 ? 'Moderate' : 'Stable',
  }));
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import type { SegmentationData } from '../types';
import '../styles/Onboarding.css';

const INTRO_SCREENS = [
  {
    headline: "You still think for yourself. Let's keep it that way.",
    subtext:
      "AI is doing more of your thinking every day. I Am trains the cognitive abilities worth keeping.",
  },
  {
    headline: 'Your training is built around you.',
    subtext:
      "We analyze how you use AI to find exactly which skills need work. No generic brain games. Just the reps that matter for you.",
  },
  {
    headline: 'A few questions first.',
    subtext:
      "Tell us a little about yourself. It takes 2 minutes and shapes everything that follows.",
  },
];

const AI_TOOLS = ['ChatGPT', 'Claude', 'Gemini', 'Copilot', 'Grammarly', 'Other'];
const FREQUENCY_OPTIONS = [
  'Multiple times a day',
  'Once a day',
  'A few times a week',
  'Occasionally',
];
const TASK_OPTIONS = [
  'Writing emails or messages',
  'Solving problems or making decisions',
  'Math, data, or analysis',
  'Learning or research',
  'Creative work',
  'Coding',
  'Other',
];
const GOAL_OPTIONS = [
  'I want to stay sharp as I use AI more',
  "I've noticed my thinking feels different lately",
  "I want to understand what I'm outsourcing",
  "I'm curious — I want to try it",
];

type Step = 'intro' | 'name' | 'segmentation' | 'complete';

export default function OnboardingScreen() {
  const { user, setUserName, saveSegmentation, completeOnboarding } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>('intro');
  const [introIndex, setIntroIndex] = useState(0);
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [nameError, setNameError] = useState('');
  const [segStep, setSegStep] = useState(0);
  const [segData, setSegData] = useState<SegmentationData>({
    aiTools: [],
    usageFrequency: '',
    tasksOutsourced: [],
    trainingGoal: '',
  });

  const handleIntroNext = () => {
    if (introIndex < INTRO_SCREENS.length - 1) {
      setIntroIndex(introIndex + 1);
    } else {
      setStep('name');
    }
  };

  const handleIntroSkip = () => {
    setStep('name');
  };

  const handleNameSubmit = () => {
    if (!firstName.trim()) {
      setNameError('We need something to call you.');
      return;
    }
    setUserName(firstName.trim());
    setStep('segmentation');
  };

  const toggleMultiSelect = (
    key: 'aiTools' | 'tasksOutsourced',
    value: string
  ) => {
    setSegData((prev) => {
      const arr = prev[key];
      return {
        ...prev,
        [key]: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value],
      };
    });
  };

  const canAdvanceSeg = (): boolean => {
    switch (segStep) {
      case 0:
        return segData.aiTools.length > 0;
      case 1:
        return segData.usageFrequency !== '';
      case 2:
        return segData.tasksOutsourced.length > 0;
      case 3:
        return segData.trainingGoal !== '';
      default:
        return false;
    }
  };

  const handleSegNext = () => {
    if (segStep < 3) {
      setSegStep(segStep + 1);
    } else {
      saveSegmentation(segData);
      completeOnboarding();
      setStep('complete');
    }
  };

  const handleSegBack = () => {
    if (segStep > 0) {
      setSegStep(segStep - 1);
    } else {
      setStep('name');
    }
  };

  const handleConnectAI = () => {
    navigate('/ai-connection');
  };

  if (step === 'intro') {
    const screen = INTRO_SCREENS[introIndex];
    return (
      <div className="onboarding-screen">
        <div className="onboarding-header">
          <button className="btn-skip" onClick={handleIntroSkip}>
            Skip
          </button>
        </div>
        <div className="onboarding-content">
          <h1>{screen.headline}</h1>
          <p>{screen.subtext}</p>
        </div>
        <div className="onboarding-footer">
          <div className="dot-indicator">
            {INTRO_SCREENS.map((_, i) => (
              <span key={i} className={`dot ${i === introIndex ? 'active' : ''}`} />
            ))}
          </div>
          <button className="btn btn-primary" onClick={handleIntroNext}>
            Next
          </button>
        </div>
      </div>
    );
  }

  if (step === 'name') {
    return (
      <div className="onboarding-screen">
        <div className="onboarding-content">
          <h1>First, what should we call you?</h1>
          <div className="input-group">
            <label>First name</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                setNameError('');
              }}
              placeholder="Your first name"
              autoFocus
            />
            {nameError && <span className="input-error">{nameError}</span>}
          </div>
        </div>
        <div className="onboarding-footer">
          <button className="btn btn-primary" onClick={handleNameSubmit}>
            Continue
          </button>
        </div>
      </div>
    );
  }

  if (step === 'segmentation') {
    return (
      <div className="onboarding-screen">
        <div className="onboarding-header">
          <button className="btn-back" onClick={handleSegBack}>
            ←
          </button>
          <span className="seg-counter">Question {segStep + 1} of 4</span>
        </div>
        <div className="onboarding-content">
          {segStep === 0 && (
            <>
              <h1>Which AI tools do you use?</h1>
              <p className="seg-subtext">Select all that apply.</p>
              <div className="option-grid">
                {AI_TOOLS.map((tool) => (
                  <button
                    key={tool}
                    className={`option-chip ${segData.aiTools.includes(tool) ? 'selected' : ''}`}
                    onClick={() => toggleMultiSelect('aiTools', tool)}
                  >
                    {tool}
                  </button>
                ))}
              </div>
            </>
          )}
          {segStep === 1 && (
            <>
              <h1>How often do you use AI?</h1>
              <div className="option-list">
                {FREQUENCY_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    className={`option-row ${segData.usageFrequency === opt ? 'selected' : ''}`}
                    onClick={() => setSegData((prev) => ({ ...prev, usageFrequency: opt }))}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}
          {segStep === 2 && (
            <>
              <h1>What do you mostly use AI for?</h1>
              <p className="seg-subtext">Select all that apply.</p>
              <div className="option-grid">
                {TASK_OPTIONS.map((task) => (
                  <button
                    key={task}
                    className={`option-chip ${segData.tasksOutsourced.includes(task) ? 'selected' : ''}`}
                    onClick={() => toggleMultiSelect('tasksOutsourced', task)}
                  >
                    {task}
                  </button>
                ))}
              </div>
            </>
          )}
          {segStep === 3 && (
            <>
              <h1>What brings you to I Am?</h1>
              <p className="seg-subtext">Pick the one that feels most true.</p>
              <div className="option-list">
                {GOAL_OPTIONS.map((goal) => (
                  <button
                    key={goal}
                    className={`option-row ${segData.trainingGoal === goal ? 'selected' : ''}`}
                    onClick={() => setSegData((prev) => ({ ...prev, trainingGoal: goal }))}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="onboarding-footer">
          <button className="btn btn-primary" onClick={handleSegNext} disabled={!canAdvanceSeg()}>
            {segStep === 3 ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>
    );
  }

  // complete
  return (
    <div className="onboarding-screen">
      <div className="onboarding-content center">
        <h1>Good. Now let's see how you actually use AI.</h1>
        <p>
          Connect your AI chat history and we'll build your personal cognitive profile.
        </p>
      </div>
      <div className="onboarding-footer">
        <button className="btn btn-primary" onClick={handleConnectAI}>
          Connect my AI
        </button>
      </div>
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { ABILITY_COLORS } from '../types';
import '../styles/Games.css';

interface ExerciseItem {
  id: number;
  type: 'scramble' | 'spell' | 'identify';
  prompt: string;
  correctAnswer: string;
  timeLimit: number;
}

const EXERCISES: Record<string, ExerciseItem[]> = {
  'Writing & Expression': [
    {
      id: 1,
      type: 'spell',
      prompt: 'Spell this word from memory: "accommodate"',
      correctAnswer: 'accommodate',
      timeLimit: 30,
    },
    {
      id: 2,
      type: 'spell',
      prompt: 'Spell this word from memory: "necessary"',
      correctAnswer: 'necessary',
      timeLimit: 30,
    },
    {
      id: 3,
      type: 'spell',
      prompt: 'Spell this word from memory: "occurrence"',
      correctAnswer: 'occurrence',
      timeLimit: 30,
    },
    {
      id: 4,
      type: 'scramble',
      prompt: 'Unscramble these words into a coherent sentence: "the / quickly / fox / brown / jumps / lazy / over / dog / the"',
      correctAnswer: 'the quick brown fox jumps over the lazy dog',
      timeLimit: 60,
    },
    {
      id: 5,
      type: 'identify',
      prompt: 'Which sentence was likely written by a human (not AI)?\n\nA) "The implementation leverages cutting-edge paradigms to deliver holistic solutions."\n\nB) "We tried three different approaches before finding one that actually worked."',
      correctAnswer: 'b',
      timeLimit: 45,
    },
  ],
  'Memory & Recall': [
    {
      id: 1,
      type: 'spell',
      prompt: 'Without looking it up: What is the capital of Portugal?',
      correctAnswer: 'lisbon',
      timeLimit: 15,
    },
    {
      id: 2,
      type: 'spell',
      prompt: 'Without looking it up: What year did the first iPhone launch?',
      correctAnswer: '2007',
      timeLimit: 15,
    },
    {
      id: 3,
      type: 'spell',
      prompt: 'Without looking it up: What is the chemical symbol for gold?',
      correctAnswer: 'au',
      timeLimit: 15,
    },
  ],
  'Math & Analytical Thinking': [
    {
      id: 1,
      type: 'scramble',
      prompt: 'You have 8 identical-looking balls. One is slightly heavier. Using a balance scale, what is the minimum number of weighings needed to find the heavy ball?',
      correctAnswer: '2',
      timeLimit: 60,
    },
    {
      id: 2,
      type: 'spell',
      prompt: 'What is 17 x 13? Calculate mentally.',
      correctAnswer: '221',
      timeLimit: 30,
    },
    {
      id: 3,
      type: 'identify',
      prompt: 'If a shirt costs $25 after a 20% discount, what was the original price?\n\nA) $30.00\nB) $31.25\nC) $32.50',
      correctAnswer: 'b',
      timeLimit: 45,
    },
  ],
  'Decision Making': [
    {
      id: 1,
      type: 'identify',
      prompt: "You need to choose a restaurant for a team dinner. What's the most important first step?\n\nA) Ask AI for the best-rated restaurant nearby\nB) Consider dietary restrictions and preferences of team members\nC) Pick the closest one to save time",
      correctAnswer: 'b',
      timeLimit: 30,
    },
    {
      id: 2,
      type: 'identify',
      prompt: "A friend asks for advice on a career change. What approach exercises your decision-making most?\n\nA) Help them list pros and cons together\nB) Tell them to ask ChatGPT\nC) Share what you would do in their situation based on your experience",
      correctAnswer: 'a',
      timeLimit: 30,
    },
    {
      id: 3,
      type: 'scramble',
      prompt: 'Put these decision-making steps in the right order:\n1. Evaluate outcomes\n2. Identify the problem\n3. Choose the best option\n4. Generate alternatives\n5. Gather information',
      correctAnswer: '2,5,4,3,1',
      timeLimit: 60,
    },
  ],
  'Social Connection': [
    {
      id: 1,
      type: 'identify',
      prompt: 'A colleague seems upset after a meeting. What is the most socially intelligent response?\n\nA) Send them a ChatGPT-drafted supportive message\nB) Walk over and ask if they want to grab coffee\nC) Give them space and pretend you did not notice',
      correctAnswer: 'b',
      timeLimit: 30,
    },
    {
      id: 2,
      type: 'scramble',
      prompt: 'In your own words, write a genuine apology to a friend for cancelling plans last minute. Be specific and honest.',
      correctAnswer: '_open',
      timeLimit: 90,
    },
  ],
  'Self-Expression': [
    {
      id: 1,
      type: 'scramble',
      prompt: 'In your own words, describe what makes you unique in one sentence. Be honest and specific — no AI-sounding language.',
      correctAnswer: '_open',
      timeLimit: 90,
    },
    {
      id: 2,
      type: 'identify',
      prompt: 'Which response sounds more like a real person?\n\nA) "I appreciate the opportunity to contribute to this dialogue."\nB) "Honestly, I\'m not sure I agree but let me think about it."',
      correctAnswer: 'b',
      timeLimit: 30,
    },
  ],
};

type Phase = 'intro' | 'exercise' | 'summary';

export default function GamesScreen() {
  const { user, completeSession, getRecommendedAbility } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const abilityName =
    (location.state as { ability?: string })?.ability || getRecommendedAbility();
  const exercises = EXERCISES[abilityName] || EXERCISES['Writing & Expression'];
  const abilityColors = ABILITY_COLORS[abilityName] || { tint: '#F5F3EE', light: '#9A9590', primary: '#534D44' };

  const [phase, setPhase] = useState<Phase>('intro');
  const [currentExercise, setCurrentExercise] = useState(0);
  const [answer, setAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(exercises[0]?.timeLimit || 30);
  const [, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [showExitSheet, setShowExitSheet] = useState(false);
  const [showTransition, setShowTransition] = useState(false);
  const [sessionResult, setSessionResult] = useState<ReturnType<typeof completeSession> | null>(null);
  const [timerWarning, setTimerWarning] = useState(false);

  const exercise = exercises[currentExercise];

  const handleSubmit = useCallback(() => {
    if (!exercise || feedback) return;
    const userAnswer = answer.trim().toLowerCase();
    let isCorrect = false;

    if (exercise.correctAnswer === '_open') {
      isCorrect = answer.trim().length >= 10;
    } else {
      isCorrect = userAnswer === exercise.correctAnswer.toLowerCase();
    }

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setScore((s) => s + 20);
      setFeedback('correct');
    } else {
      setFeedback('incorrect');
    }

    setTimeout(() => {
      setFeedback(null);
      if (currentExercise < exercises.length - 1) {
        setCurrentExercise((c) => c + 1);
        setAnswer('');
        setTimeLeft(exercises[currentExercise + 1]?.timeLimit || 30);
        setTimerWarning(false);
      } else {
        finishSession();
      }
    }, isCorrect ? 1000 : 2000);
  }, [exercise, answer, feedback, currentExercise, exercises.length]);

  useEffect(() => {
    if (phase !== 'exercise' || feedback) return;
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    if (timeLeft <= 10) setTimerWarning(true);
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, phase, feedback, handleSubmit]);

  const finishSession = () => {
    setShowTransition(true);
    setTimeout(() => {
      const finalScore = Math.round(
        ((correctCount + (answer.trim().length > 0 ? 1 : 0)) / exercises.length) * 100
      );
      const result = completeSession(abilityName, finalScore);
      setSessionResult(result);
      setShowTransition(false);
      setPhase('summary');
    }, 1500);
  };

  if (!user) {
    navigate('/home', { replace: true });
    return null;
  }

  if (showTransition) {
    return (
      <div className="session-transition">
        <h1>Session done. That was real.</h1>
      </div>
    );
  }

  if (phase === 'intro') {
    const abilityLevel =
      user.cognitiveProfile.find((a) => a.name === abilityName)?.level || 'Moderate';
    return (
      <div className="games-screen">
        <div className="session-intro">
          <div className="intro-meta">
            <span className={`level-badge ${abilityLevel.toLowerCase().replace(' ', '-')}`}>
              {abilityLevel}
            </span>
            <span className="session-level">Level 1</span>
          </div>
          <h1 style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: '28px', fontWeight: 400 }}>{abilityName}</h1>
          <p className="intro-type">Cognitive Training</p>
          <p className="intro-instruction">
            {getInstructionText(abilityName)}
          </p>
          <span className="intro-duration">~5 min</span>
          <button className="btn btn-primary btn-large" onClick={() => setPhase('exercise')} style={{ background: abilityColors.primary }}>
            Begin
          </button>
          <button className="btn-link" onClick={() => navigate('/home')}>
            Not now
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'summary' && sessionResult) {
    const feedbackLine =
      sessionResult.tier === 'strong'
        ? 'You wrote that yourself. Every word.'
        : sessionResult.tier === 'mid'
          ? 'Solid session. The struggle is the work.'
          : "That was hard. Good. That's exactly the point.";

    return (
      <div className="games-screen">
        <div className="session-summary">
          <h2 className="summary-feedback">{feedbackLine}</h2>

          <div className="summary-section">
            <span className="summary-label">Points earned</span>
            <span className="summary-value points-animation">+{sessionResult.pointsEarned} pts</span>
          </div>

          <div className="summary-section">
            <span className="summary-label">Streak</span>
            <span className="summary-value">
              {user.streakCount} day streak
              {sessionResult.streakExtended && user.sessionsCompleted === 1
                ? ' — Streak started. Come back tomorrow.'
                : ''}
            </span>
          </div>

          <div className="summary-section">
            <span className="summary-label">Total points</span>
            <span className="summary-value">{user.points} pts total</span>
          </div>

          <div className="summary-section">
            <span className="summary-label">Your {abilityName} level</span>
            {sessionResult.leveledUp ? (
              <div className="level-up-badge">
                Level up! You reached a new level in {abilityName}.
              </div>
            ) : (
              <div className="xp-progress">
                <div className="xp-bar-small">
                  <div
                    className="xp-fill"
                    style={{
                      width: `${Math.min(100, (user.currentXP / user.xpToNextLevel) * 100)}%`,
                    }}
                  />
                </div>
                <span className="xp-gained">+{sessionResult.xpEarned} XP this session</span>
              </div>
            )}
          </div>

          <button
            className="btn btn-primary"
            onClick={() => {
              setPhase('intro');
              setCurrentExercise(0);
              setAnswer('');
              setScore(0);
              setCorrectCount(0);
              setTimeLeft(exercises[0]?.timeLimit || 30);
              setTimerWarning(false);
              setSessionResult(null);
            }}
          >
            Do another session
          </button>
          <button className="btn-link" onClick={() => navigate('/home')}>
            Back to home
          </button>
        </div>
      </div>
    );
  }

  // Exercise phase
  return (
    <div className="games-screen">
      {showExitSheet && (
        <div className="bottom-sheet-overlay" onClick={() => setShowExitSheet(false)}>
          <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
            <h2>Leave this session?</h2>
            <p>Your progress won't be saved.</p>
            <button className="btn btn-secondary" onClick={() => navigate('/home')}>
              Leave
            </button>
            <button className="btn btn-primary" onClick={() => setShowExitSheet(false)}>
              Keep going
            </button>
          </div>
        </div>
      )}

      <div className="exercise-header">
        <span className="exercise-ability">{abilityName}</span>
        <span className="exercise-level">Level 1</span>
        <button className="btn-close" onClick={() => setShowExitSheet(true)}>
          ✕
        </button>
      </div>

      <div className="exercise-progress">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${((currentExercise + 1) / exercises.length) * 100}%`, background: abilityColors.primary }}
          />
        </div>
        <span className="progress-text">
          {currentExercise + 1} / {exercises.length}
        </span>
      </div>

      <div className="exercise-content">
        {exercise && (
          <>
            <div className={`exercise-timer ${timerWarning ? 'warning' : ''}`}>
              {timeLeft}s
            </div>
            <p className="exercise-prompt">{exercise.prompt}</p>
            <textarea
              className="exercise-input"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer..."
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              autoCapitalize="off"
              disabled={feedback !== null}
            />
            {feedback === 'correct' && (
              <div className="feedback correct">Right. Keep going.</div>
            )}
            {feedback === 'incorrect' && (
              <div className="feedback incorrect">
                Wrong answer. But you tried it yourself. That's the whole point.
              </div>
            )}
            {!feedback && (
              <button
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={!answer.trim()}
              >
                Submit
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function getInstructionText(abilityName: string): string {
  const instructions: Record<string, string> = {
    'Writing & Expression': "Spell words from memory, unscramble sentences, and identify human writing. No autocorrect. No second guessing.",
    'Memory & Recall': "Answer from memory. No searching, no AI, no second tabs. Just what you know.",
    'Math & Analytical Thinking': "Solve problems mentally. Work through the logic yourself — no calculators, no shortcuts.",
    'Decision Making': "Evaluate scenarios and make choices. Trust your judgment, not an algorithm.",
    'Social Connection': "Respond to social situations with genuine human empathy. Write in your own voice.",
    'Self-Expression': "Express yourself authentically. Say what you mean, in your own words.",
  };
  return instructions[abilityName] || "Train your cognitive skills with targeted exercises. Think carefully before answering.";
}

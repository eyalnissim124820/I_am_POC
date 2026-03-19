import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import type { CognitiveAbility } from '../types';
import '../styles/PersonalAnalysis.css';

export default function PersonalAnalysisScreen() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [showTransition, setShowTransition] = useState(true);
  const [selectedAbility, setSelectedAbility] = useState<CognitiveAbility | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowTransition(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (!user) {
    navigate('/welcome', { replace: true });
    return null;
  }

  const sortedAbilities = [...user.cognitiveProfile].sort((a, b) => a.score - b.score);
  const atRiskCount = sortedAbilities.filter((a) => a.level === 'At risk').length;
  const mostAtRisk = sortedAbilities[0];
  const isGeneric = user.profileType === 'generic';

  const summaryLine =
    atRiskCount > 0
      ? `You're outsourcing ${atRiskCount} out of 6 cognitive abilities at a significant level. Let's get to work.`
      : "You're in good shape. Training keeps it that way.";

  if (showTransition) {
    return (
      <div className="analysis-transition">
        <h1>Here's what we found, {user.firstName || 'friend'}.</h1>
      </div>
    );
  }

  return (
    <div className="analysis-screen">
      {selectedAbility && (
        <div className="bottom-sheet-overlay" onClick={() => setSelectedAbility(null)}>
          <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
            <h2>{selectedAbility.name}</h2>
            <p className="ability-explanation">
              {getAbilityExplanation(selectedAbility.name)}
            </p>
            <div className="ability-detail-score">
              <span className={`level-badge ${selectedAbility.level.toLowerCase().replace(' ', '-')}`}>
                {selectedAbility.level}
              </span>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/games', { state: { ability: selectedAbility.name } })}
            >
              Train this first
            </button>
          </div>
        </div>
      )}

      <div className="analysis-content">
        <h1>Your cognitive profile.</h1>
        <p className="analysis-subtitle">
          Based on how you use AI, here's where your mind is working hardest — and where it's being
          carried.
        </p>

        {isGeneric && (
          <div className="generic-banner" onClick={() => navigate('/ai-connection')}>
            This profile is based on general data, not your usage. Connect your AI for a profile
            built around you.
          </div>
        )}

        <div className="abilities-list">
          {sortedAbilities.map((ability, index) => (
            <div
              key={ability.name}
              className={`ability-card ${index === 0 && !isGeneric ? 'most-at-risk' : ''}`}
              onClick={() => setSelectedAbility(ability)}
            >
              {index === 0 && !isGeneric && <span className="risk-badge">Most at risk</span>}
              <div className="ability-header">
                <h3>{ability.name}</h3>
                <span className={`level-badge ${ability.level.toLowerCase().replace(' ', '-')}`}>
                  {ability.level}
                </span>
              </div>
              <div className="score-bar">
                <div
                  className="score-fill"
                  style={{ width: `${ability.score}%` }}
                  data-level={ability.level.toLowerCase().replace(' ', '-')}
                />
              </div>
              {!isGeneric && ability.insight && (
                <p className="ability-insight">{ability.insight}</p>
              )}
            </div>
          ))}
        </div>

        <p className="analysis-summary">{isGeneric ? '' : summaryLine}</p>

        {user.lastAnalyzedDate && (
          <p className="last-updated">
            Last updated: {new Date(user.lastAnalyzedDate).toLocaleDateString()}
          </p>
        )}
      </div>

      <div className="analysis-footer">
        <button
          className="btn btn-primary btn-large"
          onClick={() =>
            navigate('/games', {
              state: { ability: mostAtRisk?.name || 'Self-Expression & Communication' },
            })
          }
        >
          Start training
        </button>
      </div>
    </div>
  );
}

function getAbilityExplanation(name: string): string {
  const explanations: Record<string, string> = {
    'Writing & Spelling':
      'Writing and spelling are foundational cognitive skills that connect thought to expression. When AI handles your writing, the neural pathways responsible for vocabulary recall, grammar intuition, and creative composition gradually weaken from disuse.',
    'Decision-Making':
      'Decision-making involves weighing options, considering consequences, and committing to a course of action. Outsourcing decisions to AI reduces your practice in evaluating trade-offs and trusting your own judgment.',
    'Memory & Learning':
      'Memory and learning involve encoding, storing, and retrieving information. When AI becomes your external memory, your brain has fewer opportunities to strengthen recall pathways and build lasting knowledge structures.',
    'Critical Thinking':
      "Critical thinking is the ability to analyze information objectively and form reasoned judgments. Accepting AI outputs without scrutiny weakens your capacity to evaluate sources, detect bias, and reason independently.",
    'Problem Solving':
      'Problem solving requires breaking complex challenges into manageable parts and working through them systematically. When AI solves problems for you, the mental muscles for creative and analytical problem decomposition atrophy.',
    'Self-Expression & Communication':
      'Self-expression is your unique voice — the way you communicate ideas, emotions, and perspectives. Over-reliance on AI-generated text can homogenize your communication style and diminish your authentic voice.',
  };
  return explanations[name] || '';
}

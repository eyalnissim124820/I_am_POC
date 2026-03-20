import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import type { CognitiveAbility } from '../types';
import { ABILITY_COLORS } from '../types';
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

  const getAbilityColor = (name: string) => {
    return ABILITY_COLORS[name] || { tint: '#F5F3EE', light: '#9A9590', primary: '#534D44' };
  };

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
          {sortedAbilities.map((ability, index) => {
            const colors = getAbilityColor(ability.name);
            return (
              <div
                key={ability.name}
                className={`ability-card ${index === 0 && !isGeneric ? 'most-at-risk' : ''}`}
                onClick={() => setSelectedAbility(ability)}
                style={index === 0 && !isGeneric ? { borderColor: colors.primary, background: colors.tint } : {}}
              >
                {index === 0 && !isGeneric && <span className="risk-badge" style={{ background: colors.primary }}>Most at risk</span>}
                <div className="ability-header">
                  <h3>{ability.name}</h3>
                  <span className={`level-badge ${ability.level.toLowerCase().replace(' ', '-')}`}>
                    {ability.level}
                  </span>
                </div>
                <div className="score-bar">
                  <div
                    className="score-fill"
                    style={{ width: `${ability.score}%`, background: colors.primary }}
                  />
                </div>
                {!isGeneric && ability.insight && (
                  <p className="ability-insight">{ability.insight}</p>
                )}
              </div>
            );
          })}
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
              state: { ability: mostAtRisk?.name || 'Self-Expression' },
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
    'Writing & Expression':
      'Writing and expression are foundational cognitive skills that connect thought to language. When AI handles your writing, the neural pathways responsible for vocabulary recall, grammar intuition, and creative composition gradually weaken from disuse.',
    'Memory & Recall':
      'Memory and recall involve encoding, storing, and retrieving information. When AI becomes your external memory, your brain has fewer opportunities to strengthen recall pathways and build lasting knowledge structures.',
    'Math & Analytical Thinking':
      'Analytical thinking requires breaking down complex data, spotting patterns, and drawing logical conclusions. Outsourcing this to AI reduces your ability to reason through quantitative problems independently.',
    'Decision Making':
      'Decision making involves weighing options, considering consequences, and committing to a course of action. Outsourcing decisions to AI reduces your practice in evaluating trade-offs and trusting your own judgment.',
    'Social Connection':
      'Social connection depends on authentic communication — reading people, choosing words with empathy, navigating nuance. When AI drafts your messages, the human texture of your relationships can erode.',
    'Self-Expression':
      'Self-expression is your unique voice — the way you communicate ideas, emotions, and perspectives. Over-reliance on AI-generated text can homogenize your communication style and diminish your authentic voice.',
  };
  return explanations[name] || '';
}

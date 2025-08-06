import React, { useState, useCallback } from 'react';
import Navbar from './components/Navbar';
import PasswordInput from './components/PasswordInput';
import RulesList from './components/RulesList';
import AboutModal from './components/AboutModal';
import { validatePassword, getNextRule } from './utils/gameLogic';
import { Rule, ValidationResult } from './types/game';

function App() {
  const [password, setPassword] = useState('');
  const [rules, setRules] = useState<Rule[]>([
    { id: 1, text: 'Password must have at least 8 characters', passed: false }
  ]);
  const [gameEnded, setGameEnded] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [validationFeedback, setValidationFeedback] = useState<ValidationResult | null>(null);
  const [isGeneratingRule, setIsGeneratingRule] = useState(false);

  const handlePasswordChange = useCallback((value: string) => {
    setPassword(value);
    setValidationFeedback(null);
  }, []);

  const handleSubmit = useCallback(async () => {
    const result = validatePassword(password, rules);
    setValidationFeedback(result);

    if (result.success && result.allPassed) {
      // All rules passed, try to add a new rule
      setIsGeneratingRule(true);
      setValidationFeedback({
        success: true,
        allPassed: true,
        failedRules: [],
        message: '🎯 Generating next challenge...'
      });
      
      try {
        const newRule = await getNextRule(rules, password);
        
        if (newRule) {
          const updatedRules = [newRule, ...rules.map(rule => ({ ...rule, passed: true }))];
          setRules(updatedRules);
          
          // Check if the current password fails the new rule
          const newValidation = validatePassword(password, updatedRules);
          setValidationFeedback({
            success: false,
            allPassed: false,
            failedRules: newValidation.failedRules,
            message: newRule.explanation ? 
              `🟡 New rule unlocked! ${newRule.explanation}` : 
              '🟡 New rule unlocked! Your password no longer meets all requirements.'
          });
        } else {
          // No more rules can be generated
          setGameEnded(true);
          setValidationFeedback({
            success: true,
            allPassed: true,
            failedRules: [],
            message: "🎉 That looks like a good enough password!"
          });
        }
      } catch (error) {
        console.error('Error generating new rule:', error);
        setValidationFeedback({
          success: false,
          allPassed: false,
          failedRules: [],
          message: '⚠️ Error generating new rule. Please try again.'
        });
      } finally {
        setIsGeneratingRule(false);
      }
    } else {
      // Update rule status
      setRules(prevRules => 
        prevRules.map(rule => ({
          ...rule,
          passed: !result.failedRules.includes(rule.id)
        }))
      );
    }
  }, [password, rules]);

  const handleReset = useCallback(() => {
    setPassword('');
    setRules([
      { id: 1, text: 'Password must have at least 8 characters', passed: false }
    ]);
    setGameEnded(false);
    setValidationFeedback(null);
    setIsGeneratingRule(false);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-100 to-stone-200">
      <Navbar 
        onReset={handleReset}
        onAbout={() => setShowAbout(true)}
      />
      
      <main className="container mx-auto px-4 pt-24">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-stone-800 mb-2">
              Create the Strongest Password
            </h1>
            <p className="text-stone-600">
              Satisfy all rules to unlock new challenges
            </p>
          </div>

          <PasswordInput
            value={password}
            onChange={handlePasswordChange}
            onSubmit={handleSubmit}
            validationResult={validationFeedback}
            disabled={gameEnded || isGeneratingRule}
          />

          {validationFeedback && (
            <div className={`mt-4 p-4 rounded-lg border-l-4 ${
              validationFeedback.success 
                ? 'bg-green-50 border-green-400 text-green-800'
                : 'bg-red-50 border-red-400 text-red-800'
            }`}>
              <div className="flex items-center gap-2">
                <p className="font-medium">{validationFeedback.message}</p>
                {isGeneratingRule && (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-green-600 border-t-transparent"></div>
                )}
              </div>
            </div>
          )}

          <RulesList 
            rules={rules}
            failedRules={validationFeedback?.failedRules || []}
          />

          {gameEnded && (
            <div className="mt-6 text-center">
              <div className="bg-olive-100 border border-olive-300 rounded-lg p-6">
                <h2 className="text-xl font-bold text-olive-800 mb-2">
                  🏆 Congratulations!
                </h2>
                <p className="text-olive-700 mb-4">
                  You've created a password that meets all possible requirements!
                </p>
                <button
                  onClick={handleReset}
                  className="bg-olive-600 hover:bg-olive-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Play Again
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <AboutModal 
        isOpen={showAbout}
        onClose={() => setShowAbout(false)}
      />
    </div>
  );
}

export default App;
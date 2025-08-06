import React from 'react';
import { CheckCircle, XCircle, Clock, Sparkles } from 'lucide-react';
import { Rule } from '../types/game';

interface RulesListProps {
  rules: Rule[];
  failedRules: number[];
}

const RulesList: React.FC<RulesListProps> = ({ rules, failedRules }) => {
  const getRuleIcon = (rule: Rule) => {
    if (failedRules.includes(rule.id)) {
      return <XCircle className="w-5 h-5 text-red-500" />;
    } else if (rule.passed) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    } else {
      return <Clock className="w-5 h-5 text-stone-400" />;
    }
  };

  const getRuleClassName = (rule: Rule) => {
    const baseClass = "flex items-start gap-3 p-4 rounded-lg border transition-all duration-200";
    
    if (failedRules.includes(rule.id)) {
      return `${baseClass} bg-red-50 border-red-200 shadow-sm`;
    } else if (rule.passed) {
      return `${baseClass} bg-green-50 border-green-200`;
    } else {
      return `${baseClass} bg-white border-stone-200 hover:border-stone-300`;
    }
  };

  return (
    <div className="mt-8">
      <h2 className="text-xl font-semibold text-stone-800 mb-4">
        Password Rules ({rules.length})
      </h2>
      
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {rules.map((rule, index) => (
          <div
            key={rule.id}
            className={getRuleClassName(rule)}
          >
            <div className="flex-shrink-0 mt-0.5">
              {getRuleIcon(rule)}
            </div>
            <div className="flex-1">
              <p className={`text-sm ${
                failedRules.includes(rule.id) 
                  ? 'text-red-800 font-medium' 
                  : rule.passed 
                    ? 'text-green-800' 
                    : 'text-stone-700'
              }`}>
                <span className="font-medium text-stone-500 mr-2">
                  #{rules.length - index}
                </span>
                {rule.isGenerated && (
                  <Sparkles className="w-4 h-4 inline mr-1 text-purple-500" />
                )}
                {rule.text}
              </p>
              {rule.explanation && rule.isGenerated && (
                <p className="text-xs text-stone-500 mt-1 italic">
                  {rule.explanation}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {rules.length === 0 && (
        <div className="text-center py-8 text-stone-500">
          <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No rules yet. Start by creating a password!</p>
        </div>
      )}
    </div>
  );
};

export default RulesList;
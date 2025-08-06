import React from 'react';
import { X, Shield, Target, Zap, Users } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between rounded-t-xl">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-olive-600" />
            <h2 className="text-xl font-bold text-stone-800">About StrongestPass</h2>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-stone-800 mb-3">What is StrongestPass?</h3>
            <p className="text-stone-600 leading-relaxed">
              StrongestPass is an interactive password security game that challenges you to create 
              increasingly complex passwords. With each successful validation, new rules are unlocked, 
              pushing your creativity and understanding of password security to new limits.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
                <Target className="w-5 h-5 text-olive-600" />
                How It Works
              </h3>
              <ul className="space-y-2 text-stone-600 text-sm">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-olive-600 rounded-full mt-2 flex-shrink-0"></span>
                  Start with a simple 8-character minimum rule
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-olive-600 rounded-full mt-2 flex-shrink-0"></span>
                  Meet all current rules to unlock the next challenge
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-olive-600 rounded-full mt-2 flex-shrink-0"></span>
                  Each new rule makes your password stronger
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-olive-600 rounded-full mt-2 flex-shrink-0"></span>
                  Continue until you've created the ultimate password
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
                <Zap className="w-5 h-5 text-olive-600" />
                Features
              </h3>
              <ul className="space-y-2 text-stone-600 text-sm">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-olive-600 rounded-full mt-2 flex-shrink-0"></span>
                  Progressive difficulty system
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-olive-600 rounded-full mt-2 flex-shrink-0"></span>
                  Real-time validation feedback
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-olive-600 rounded-full mt-2 flex-shrink-0"></span>
                  Smart rule generation without contradictions
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-olive-600 rounded-full mt-2 flex-shrink-0"></span>
                  Clean, minimalistic interface
                </li>
              </ul>
            </div>
          </div>

          <div className="bg-olive-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2 mb-3">
              <Users className="w-5 h-5 text-olive-600" />
              Why Password Security Matters
            </h3>
            <p className="text-stone-600 text-sm leading-relaxed">
              Strong passwords are your first line of defense against cyber threats. By playing 
              StrongestPass, you'll develop an intuitive understanding of what makes passwords 
              secure while having fun with increasingly creative challenges.
            </p>
          </div>

          <div className="text-center pt-4 border-t border-stone-200">
            <p className="text-stone-500 text-sm">
              Built with security in mind • No passwords are stored or transmitted
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutModal;
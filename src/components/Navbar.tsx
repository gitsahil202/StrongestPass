import React from 'react';
import { Shield, RotateCcw, Info } from 'lucide-react';

interface NavbarProps {
  onReset: () => void;
  onAbout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onReset, onAbout }) => {
  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-b border-stone-200 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Shield className="w-8 h-8 text-olive-600" />
          <span className="text-xl font-bold text-stone-800">StrongestPass</span>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={onReset}
            className="flex items-center space-x-2 px-4 py-2 text-stone-600 hover:text-olive-600 hover:bg-olive-50 rounded-lg transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Session</span>
          </button>
          
          <button
            onClick={onAbout}
            className="flex items-center space-x-2 px-4 py-2 text-stone-600 hover:text-olive-600 hover:bg-olive-50 rounded-lg transition-colors"
          >
            <Info className="w-4 h-4" />
            <span>About Us</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
import { Rule, ValidationResult } from '../types/game';
import { ruleGenerator } from '../services/geminiService';

// Comprehensive rule definitions with validation functions
const RULE_DEFINITIONS = [
  {
    text: 'Password must have at least 8 characters',
    validate: (password: string) => password.length >= 8
  },
  {
    text: 'Password must contain at least one uppercase letter',
    validate: (password: string) => /[A-Z]/.test(password)
  },
  {
    text: 'Password must contain at least one lowercase letter',
    validate: (password: string) => /[a-z]/.test(password)
  },
  {
    text: 'Password must contain at least one number',
    validate: (password: string) => /\d/.test(password)
  },
  {
    text: 'Password must contain at least 2 special characters (!@#$%^&*)',
    validate: (password: string) => (password.match(/[!@#$%^&*]/g) || []).length >= 2
  },
  {
    text: 'Password must have consecutive special characters',
    validate: (password: string) => /[!@#$%^&*]{2,}/.test(password)
  },
  {
    text: 'Password must not contain more than 2 consecutive identical characters',
    validate: (password: string) => !/(.)\1{2,}/.test(password)
  },
  {
    text: 'Password must contain at least 3 different types of characters',
    validate: (password: string) => {
      let types = 0;
      if (/[a-z]/.test(password)) types++;
      if (/[A-Z]/.test(password)) types++;
      if (/\d/.test(password)) types++;
      if (/[!@#$%^&*]/.test(password)) types++;
      return types >= 3;
    }
  },
  {
    text: 'Password must be at least 12 characters long',
    validate: (password: string) => password.length >= 12
  },
  {
    text: 'Password must contain at least 3 numbers',
    validate: (password: string) => (password.match(/\d/g) || []).length >= 3
  },
  {
    text: 'The sum of all digits in the password must equal 15',
    validate: (password: string) => {
      const digits = password.match(/\d/g) || [];
      const sum = digits.reduce((acc, digit) => acc + parseInt(digit), 0);
      return sum === 15;
    }
  },
  {
    text: 'Password must start with an uppercase letter',
    validate: (password: string) => /^[A-Z]/.test(password)
  },
  {
    text: 'Password must end with a special character',
    validate: (password: string) => /[!@#$%^&*]$/.test(password)
  },
  {
    text: 'Password must contain the word "strong" (case insensitive)',
    validate: (password: string) => /strong/i.test(password)
  },
  {
    text: 'Password must not contain common sequences (123, abc, qwe)',
    validate: (password: string) => !/123|abc|qwe|789|def|rty/i.test(password)
  },
  {
    text: 'Password must have exactly 4 vowels (a,e,i,o,u)',
    validate: (password: string) => (password.match(/[aeiouAEIOU]/g) || []).length === 4
  },
  {
    text: 'Password must contain at least one character from each: !@#$ and %^&*',
    validate: (password: string) => /[!@#$]/.test(password) && /[%^&*]/.test(password)
  },
  {
    text: 'Password length must be a prime number',
    validate: (password: string) => {
      const len = password.length;
      if (len < 2) return false;
      for (let i = 2; i <= Math.sqrt(len); i++) {
        if (len % i === 0) return false;
      }
      return true;
    }
  },
  {
    text: 'Password must contain alternating uppercase and lowercase letters',
    validate: (password: string) => {
      const letters = password.match(/[a-zA-Z]/g) || [];
      if (letters.length < 2) return false;
      for (let i = 1; i < letters.length; i++) {
        const prev = letters[i-1];
        const curr = letters[i];
        if ((prev === prev.toLowerCase() && curr === curr.toLowerCase()) ||
            (prev === prev.toUpperCase() && curr === curr.toUpperCase())) {
          return false;
        }
      }
      return true;
    }
  },
  {
    text: 'Password must contain today\'s month number',
    validate: (password: string) => {
      const currentMonth = (new Date().getMonth() + 1).toString();
      return password.includes(currentMonth);
    }
  }
];

export function validatePassword(password: string, rules: Rule[]): ValidationResult {
  const failedRules: number[] = [];
  
  rules.forEach(rule => {
    let isValid = false;
    
    if (rule.isGenerated && rule.validateFunction) {
      // Use dynamic validation function for AI-generated rules
      try {
        const validationFn = new Function('password', rule.validateFunction);
        isValid = validationFn(password);
      } catch (error) {
        console.error('Error executing validation function for rule', rule.id, error);
        isValid = false;
      }
    } else {
      // Use predefined rules for non-generated rules
      const ruleIndex = rule.id - 1;
      if (ruleIndex >= 0 && ruleIndex < RULE_DEFINITIONS.length) {
        const ruleDefinition = RULE_DEFINITIONS[ruleIndex];
        isValid = ruleDefinition.validate(password);
      }
    }
    
    if (!isValid) {
      failedRules.push(rule.id);
    }
  });

  const allPassed = failedRules.length === 0;
  
  return {
    success: allPassed,
    allPassed,
    failedRules,
    message: allPassed 
      ? '✅ All rules satisfied!' 
      : `❌ ${failedRules.length} rule${failedRules.length === 1 ? '' : 's'} failed`
  };
}

export async function getNextRule(currentRules: Rule[], password: string): Promise<Rule | null> {
  const nextRuleIndex = currentRules.length;
  
  // First, try to use predefined rules if available
  if (nextRuleIndex < RULE_DEFINITIONS.length) {
    const candidateRule = RULE_DEFINITIONS[nextRuleIndex];
    
    // Check if adding this rule would create a contradiction with existing rules
    const testRules = [...currentRules, { 
      id: nextRuleIndex + 1, 
      text: candidateRule.text, 
      passed: false 
    }];
    
    // Test if the new rule makes the current password fail (ensuring progression)
    const validation = validatePassword(password, testRules);
    if (!validation.failedRules.includes(nextRuleIndex + 1)) {
      // The password still passes the new rule, try next rule
      const nextRule = await getNextRule([...currentRules, { 
        id: nextRuleIndex + 1, 
        text: candidateRule.text, 
        passed: true 
      }], password);
      return nextRule;
    }
    
    // Check for contradictions by trying to create a password that satisfies all rules
    if (wouldCreateContradiction(testRules)) {
      // Skip this rule and try generating a dynamic one
    } else {
      return {
        id: nextRuleIndex + 1,
        text: candidateRule.text,
        passed: false
      };
    }
  }
  
  // Generate dynamic rule using Gemini
  try {
    const generatedRule = await ruleGenerator.generateNextRule(currentRules, password);
    
    if (!generatedRule) {
      return null;
    }
    
    // Create the rule object
    const newRule: Rule = {
      id: currentRules.length + 1,
      text: generatedRule.text,
      passed: false,
      validateFunction: generatedRule.validateFunction,
      explanation: generatedRule.explanation,
      isGenerated: true
    };
    
    // Validate compatibility
    const isCompatible = await ruleGenerator.validateRuleCompatibility(generatedRule, currentRules);
    
    if (!isCompatible) {
      console.log('Generated rule is incompatible, trying again...');
      // Could implement retry logic here, but for now return null
      return null;
    }
    
    return newRule;
  } catch (error) {
    console.error('Error generating dynamic rule:', error);
    return null;
  }
}

function wouldCreateContradiction(rules: Rule[]): boolean {
  // This is a simplified contradiction check
  // In a more advanced version, you could implement more sophisticated logic
  
  // Check for obvious contradictions
  const ruleTexts = rules.map(r => r.text.toLowerCase());
  
  // Example: if we have both "must be at least 20 characters" and "must be at most 10 characters"
  const minLengthRules = ruleTexts.filter(text => text.includes('at least') && text.includes('characters'));
  const maxLengthRules = ruleTexts.filter(text => text.includes('at most') && text.includes('characters'));
  
  if (minLengthRules.length > 0 && maxLengthRules.length > 0) {
    return true;
  }
  
  // Check for digit sum contradictions
  const digitSumRules = ruleTexts.filter(text => text.includes('sum of') && text.includes('digits'));
  if (digitSumRules.length > 1) {
    return true;
  }
  
  return false;
}
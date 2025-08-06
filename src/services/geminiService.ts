import { GoogleGenerativeAI } from '@google/generative-ai';
import { Rule } from '../types/game';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');

export interface GeneratedRule {
  text: string;
  validateFunction: string;
  explanation?: string;
}

export class GeminiRuleGenerator {
  private model;

  constructor() {
    this.model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });
  }

  async generateNextRule(existingRules: Rule[], currentPassword: string): Promise<GeneratedRule | null> {
    const existingRuleTexts = existingRules.map(rule => rule.text);
    
    const prompt = this.createRuleGenerationPrompt(existingRuleTexts, currentPassword);
    
    try {
      const result = await this.model.generateContent(prompt);
      const response = result.response.text();
      
      return this.parseRuleResponse(response);
    } catch (error) {
      console.error('Error generating rule with Gemini:', error);
      return null;
    }
  }

  private createRuleGenerationPrompt(existingRules: string[], currentPassword: string): string {
    return `You are a creative password game rule generator. Generate a single new password rule that is:

1. QUIRKY and FUN - be creative and playful
2. CHALLENGING but SOLVABLE - should make the current password fail initially
3. NON-CONTRADICTORY - must not conflict with existing rules
4. CLEAR and SPECIFIC - users should understand exactly what to do

EXISTING RULES:
${existingRules.map((rule, index) => `${index + 1}. ${rule}`).join('\n')}

CURRENT PASSWORD: "${currentPassword}"

CONSTRAINTS:
- The new rule should make the current password fail (so there's a challenge)
- Don't repeat or contradict existing rules
- Be creative - use word play, cultural references, math, patterns, etc.
- Make it achievable with some thought

RESPONSE FORMAT (JSON):
{
  "text": "The rule description that users will see",
  "validateFunction": "JavaScript function body that returns true/false. Use 'password' as the parameter name. Example: 'return password.length > 10;'",
  "explanation": "Optional brief explanation of why this rule is fun/interesting"
}

EXAMPLES OF QUIRKY RULES:
- "Password must contain the current year"
- "The number of vowels must equal the number of consonants"
- "Password must contain a palindrome of at least 3 characters"
- "The password must contain the name of a color"
- "Every 3rd character must be a number"
- "Password must contain both a planet name and a number"
- "The sum of ASCII values of all characters must be divisible by 7"

Generate ONE new rule now:`;
  }

  private parseRuleResponse(response: string): GeneratedRule | null {
    try {
      // Extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error('No JSON found in response:', response);
        return null;
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      if (!parsed.text || !parsed.validateFunction) {
        console.error('Missing required fields in response:', parsed);
        return null;
      }

      // Validate the function syntax
      try {
        new Function('password', parsed.validateFunction);
      } catch (error) {
        console.error('Invalid function syntax:', parsed.validateFunction, error);
        return null;
      }

      return {
        text: parsed.text,
        validateFunction: parsed.validateFunction,
        explanation: parsed.explanation
      };
    } catch (error) {
      console.error('Error parsing rule response:', error, response);
      return null;
    }
  }

  // Test if the generated rule would create contradictions
  async validateRuleCompatibility(
    newRule: GeneratedRule, 
    existingRules: Rule[]
  ): Promise<boolean> {
    const prompt = `Analyze if this new password rule would create logical contradictions with existing rules:

NEW RULE: "${newRule.text}"
VALIDATION: ${newRule.validateFunction}

EXISTING RULES:
${existingRules.map((rule, index) => `${index + 1}. ${rule.text}`).join('\n')}

Question: Could a password theoretically exist that satisfies ALL these rules (both existing and new)?

Respond with just: "COMPATIBLE" or "INCOMPATIBLE"

If INCOMPATIBLE, briefly explain the contradiction.`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = result.response.text().trim().toUpperCase();
      
      return response.startsWith('COMPATIBLE');
    } catch (error) {
      console.error('Error validating rule compatibility:', error);
      // Default to compatible if we can't validate
      return true;
    }
  }
}

export const ruleGenerator = new GeminiRuleGenerator();
import { GrammarCheckResult, GrammarMatch } from '../types';

export async function checkGrammar(text: string): Promise<GrammarCheckResult> {
  if (!text || !text.trim()) {
    return {
      hasIssues: false,
      correctedText: text,
      matches: []
    };
  }

  try {
    const res = await fetch('https://api.languagetool.org/v2/check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json'
      },
      body: new URLSearchParams({
        text,
        language: 'pt-BR'
      })
    });

    if (!res.ok) {
      throw new Error(`Status ${res.status}`);
    }

    const data = await res.json();
    const rawMatches = data.matches || [];

    if (rawMatches.length === 0) {
      return {
        hasIssues: false,
        correctedText: text,
        matches: []
      };
    }

    const matches: GrammarMatch[] = rawMatches.map((m: any) => ({
      message: m.message,
      shortMessage: m.shortMessage || '',
      offset: m.offset,
      length: m.length,
      replacements: m.replacements ? m.replacements.slice(0, 3) : [],
      rule: {
        id: m.rule?.id || '',
        description: m.rule?.description || '',
        issueType: m.rule?.issueType || 'misspelling'
      }
    }));

    // Generate auto-corrected version
    let corrected = text;
    const sorted = [...rawMatches].sort((a, b) => b.offset - a.offset);

    for (const match of sorted) {
      if (match.replacements && match.replacements.length > 0) {
        const suggestion = match.replacements[0].value;
        corrected =
          corrected.slice(0, match.offset) +
          suggestion +
          corrected.slice(match.offset + match.length);
      }
    }

    return {
      hasIssues: corrected !== text,
      correctedText: corrected,
      matches
    };
  } catch (error) {
    console.warn('Erro ao conectar ao LanguageTool:', error);
    return {
      hasIssues: false,
      correctedText: text,
      matches: []
    };
  }
}

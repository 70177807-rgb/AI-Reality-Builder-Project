import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  ParsedWizardRequirementsSchema,
  parseNaturalLanguageRequirements,
} from '@/lib/ai/services';

const RequestSchema = z.object({
  transcript: z.string().trim().min(3, 'Please enter or speak your home requirements.'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedInput = RequestSchema.safeParse(body);
    if (!parsedInput.success) {
      return NextResponse.json(
        { error: parsedInput.error.issues[0]?.message || 'Invalid transcript.' },
        { status: 400 }
      );
    }

    const { transcript } = parsedInput.data;

    // Optional server-side Gemini LLM enrichment if GEMINI_API_KEY is configured on backend
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const baseline = parseNaturalLanguageRequirements(transcript);
        const prompt = `Extract Pakistani residential plot & home requirements from this English/Roman Urdu request into JSON matching keys of: ${JSON.stringify(
          baseline
        )}. User input: "${transcript}". Return ONLY raw JSON.`;
        const llmRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: 'application/json' },
            }),
          }
        );
        if (llmRes.ok) {
          const llmData = await llmRes.json();
          const rawJson = llmData?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawJson) {
            const validated = ParsedWizardRequirementsSchema.safeParse(
              JSON.parse(rawJson)
            );
            if (validated.success) {
              return NextResponse.json({
                ok: true,
                engine: 'gemini-2.5-flash',
                parsed: validated.data,
              });
            }
          }
        }
      } catch {
        // Gracefully fall through to deterministic bilingual parser
      }
    }

    const result = parseNaturalLanguageRequirements(transcript);
    return NextResponse.json({
      ok: true,
      engine: 'bilingual-architectural-nlp',
      parsed: result,
    });
  } catch (err) {
    console.error('[PARSE REQUIREMENTS ERROR]', err);
    return NextResponse.json(
      { error: 'Unable to parse requirements.' },
      { status: 500 }
    );
  }
}

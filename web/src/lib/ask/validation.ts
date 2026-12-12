export const MAX_QUESTION_LENGTH = 100;
// Real keys run long: Anthropic keys are about 108 characters and OpenAI
// project keys over 160, so the cap only stops pasted junk.
export const MAX_KEY_LENGTH = 256;
export const MAX_MODEL_LENGTH = 128;

const characters = new Intl.Segmenter(undefined, { granularity: "grapheme" });

export function validateQuestion(question: string): "empty" | "tooLong" | null {
  if (!question.trim()) return "empty";
  if (Array.from(characters.segment(question)).length > MAX_QUESTION_LENGTH) return "tooLong";
  return null;
}

export function validateKey(key: string, needsKey: boolean): "missing" | "whitespace" | "tooLong" | null {
  if (!needsKey) return null;
  if (!key) return "missing";
  if (/\s/u.test(key)) return "whitespace";
  if (Array.from(characters.segment(key)).length > MAX_KEY_LENGTH) return "tooLong";
  return null;
}

export function validateModel(model: string): "empty" | "tooLong" | null {
  if (!model.trim()) return "empty";
  if (Array.from(characters.segment(model)).length > MAX_MODEL_LENGTH) return "tooLong";
  return null;
}

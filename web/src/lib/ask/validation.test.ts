import { strict as assert } from "node:assert";
import { test } from "node:test";

import { startConversation } from "./providers.ts";
import { validateKey, validateModel, validateQuestion } from "./validation.ts";

test("questions must contain text and at most 100 characters", () => {
  assert.equal(validateQuestion(" \n "), "empty");
  assert.equal(validateQuestion("a".repeat(100)), null);
  assert.equal(validateQuestion("a".repeat(101)), "tooLong");
  assert.equal(validateQuestion("👩‍💻".repeat(100)), null);
  assert.equal(validateQuestion("👩‍💻".repeat(101)), "tooLong");
});

test("providers requiring a key reject missing keys, whitespace and keys over 256 characters", () => {
  assert.equal(validateKey("", true), "missing");
  assert.equal(validateKey("key with spaces", true), "whitespace");
  assert.equal(validateKey("key\n", true), "whitespace");
  assert.equal(validateKey("key-value", true), null);
  assert.equal(validateKey(`sk-ant-api03-${"x".repeat(95)}`, true), null); // Anthropic length
  assert.equal(validateKey("x".repeat(256), true), null);
  assert.equal(validateKey("x".repeat(257), true), "tooLong");
  assert.equal(validateKey("", false), null);
});

test("model names must contain text and be at most 128 characters", () => {
  assert.equal(validateModel(" \n "), "empty");
  assert.equal(validateModel("m".repeat(128)), null);
  assert.equal(validateModel("m".repeat(129)), "tooLong");
});

test("invalid inputs cannot start a provider conversation", () => {
  const settings = { provider: "openai", key: "valid-key", model: "model" } as const;
  assert.throws(() => startConversation(settings, "", "x".repeat(101), []), /100 characters/);
  assert.throws(() => startConversation({ ...settings, key: "bad key" }, "", "Question?", []), /whitespace/);
  assert.throws(() => startConversation({ ...settings, key: "" }, "", "Question?", []), /key is required/);
  assert.throws(() => startConversation({ ...settings, key: "x".repeat(257) }, "", "Question?", []), /256 characters/);
  assert.throws(() => startConversation({ ...settings, model: "m".repeat(129) }, "", "Question?", []), /128 characters/);
  assert.doesNotThrow(() => startConversation({ provider: "ollama", key: "", model: "model" }, "", "Question?", []));
});

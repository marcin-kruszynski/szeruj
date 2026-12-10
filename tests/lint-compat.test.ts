import assert from "node:assert/strict";
import test from "node:test";
import { ESLint } from "eslint";

test("the Next.js preset runs its React, accessibility and import rules on ESLint 10", async () => {
  const eslint = new ESLint();
  const [component] = await eslint.lintText(
    `import { memo, useState } from "react";
     export default memo(() => {
       if (Math.random()) useState(0);
       return <img src="/image.png" />;
     });`,
    { filePath: "components/fixture.tsx" }
  );
  const componentRules = new Set(component.messages.map((message) => message.ruleId));
  for (const rule of [
    "react/display-name",
    "react-hooks/rules-of-hooks",
    "jsx-a11y/alt-text",
    "@next/next/no-img-element",
  ]) {
    assert.ok(componentRules.has(rule), `Expected a diagnostic from ${rule}`);
  }

  const [script] = await eslint.lintText("export default { name: 'fixture' };", {
    filePath: "scripts/fixture.mjs",
  });
  assert.ok(script.messages.some((message) => message.ruleId === "import/no-anonymous-default-export"));
});

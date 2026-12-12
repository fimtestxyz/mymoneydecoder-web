import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import {
  NextActions,
  TopLeverPanel,
  WhatIfPanel,
  WhatIfSlider,
} from "./ResultInsightsB";

describe("ResultInsightsB panels", () => {
  it("renders lever verdict, accessible slider, reset and ranked actions", () => {
    const html = renderToString(
      <div>
        <TopLeverPanel title="Spend S$500 less closes S$150,000">
          <p>Compared at the same S$500 a month.</p>
        </TopLeverPanel>
        <WhatIfPanel
          headlineLabel="Scenario Freedom Age"
          headlineValue="Age 55"
          headlineDetail="Freedom Number S$3,000,000."
          isModified
          onReset={() => {}}
        >
          <WhatIfSlider
            id="test-slider"
            label="Invest extra each month"
            valueDisplay="S$500/mo"
            min={0}
            max={2000}
            step={100}
            value={500}
            onChange={() => {}}
          />
        </WhatIfPanel>
        <NextActions
          actions={[
            {
              title: "One",
              detail: "First.",
              href: "/tools/fire",
              linkLabel: "Planner",
            },
            {
              title: "Two",
              detail: "Second.",
              href: "/articles/fat-fire-vs-lean-fire",
              linkLabel: "Read",
            },
            {
              title: "Three",
              detail: "Third.",
              href: "/tools/passive-income",
              linkLabel: "Passive",
            },
            {
              title: "Four (must not render)",
              detail: "Fourth.",
              href: "/tools/net-worth",
              linkLabel: "Net worth",
            },
          ]}
        />
      </div>,
    );
    expect(html).toContain("Your biggest lever");
    expect(html).toContain('for="test-slider"');
    expect(html).toContain('type="range"');
    expect(html).toContain("h-11"); // 44px touch target
    expect(html).toContain("Reset what-if");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("tabular-nums");
    expect(html).not.toContain("Four (must not render)");
  });

  it("every article slug linked from Group B results exists", () => {
    const slugs = [
      "how-much-wealth-retire-singapore",
      "when-you-have-enough-money-what-are-you-optimising-for",
      "fat-fire-vs-lean-fire",
      "how-to-optimise-500k-cash-singapore",
      "financially-independent-without-a-salary",
      "do-you-really-need-3-million-to-retire-singapore",
      "emergency-fund-size-singapore",
    ];
    for (const slug of slugs) {
      expect(
        existsSync(path.join(process.cwd(), "content/articles", `${slug}.mdx`)),
        slug,
      ).toBe(true);
    }
  });
});

// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ArticlesIndexPage from "@/app/(marketing)/articles/page";
import ArticlesIndex from "./ArticlesIndex";
import { getAllArticleMeta } from "@/lib/mdx";

afterEach(() => cleanup());

describe("articles index redesign", () => {
  it("renders featured lead, editors' picks, reading paths and full library", () => {
    render(<ArticlesIndexPage />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Money, decoded for the life you want.",
      }),
    ).toBeTruthy();
    expect(screen.getByText(/Lead story/)).toBeTruthy();
    expect(
      screen.getAllByText("S$500,000 cash: rates as at 10 Dec 2026, compared fairly")
        .length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Editors’ picks/)).toBeTruthy();
    expect(screen.getByText("Start with the foundations")).toBeTruthy();
    expect(screen.getByText("Life after enough")).toBeTruthy();
    expect(screen.getByText("Browse all 18 articles")).toBeTruthy();
    expect(screen.getByText(/Showing 18 of 18 articles/)).toBeTruthy();
    // No second newsletter form is added by the index itself.
    expect(document.querySelectorAll('input[type="email"]')).toHaveLength(0);
  });

  it("search matches card copy, and clear restores the library", () => {
    render(<ArticlesIndex articles={getAllArticleMeta()} />);
    const search = screen.getByLabelText("Search articles");
    fireEvent.change(search, { target: { value: "cap is not the tax" } });
    expect(screen.getByText(/Showing 1 of 18 articles/)).toBeTruthy();
    expect(
      screen.getByText("Max out SRS? The cap is not the tax saved"),
    ).toBeTruthy();

    fireEvent.change(search, { target: { value: "zzzz-no-match" } });
    expect(screen.getByText(/No articles match/)).toBeTruthy();
    fireEvent.click(
      screen.getAllByRole("button", { name: /Clear search & filters/ })[0],
    );
    expect(screen.getByText(/Showing 18 of 18 articles/)).toBeTruthy();
  });
});

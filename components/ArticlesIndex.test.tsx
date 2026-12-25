// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ArticlesIndexPage from "@/app/(marketing)/articles/page";
import ArticlesIndex from "./ArticlesIndex";
import { getAllArticleMeta } from "@/lib/mdx";

afterEach(() => cleanup());

describe("articles index navigation", () => {
  it("renders start here, goal tiles and the full library", () => {
    const articles = getAllArticleMeta();
    render(<ArticlesIndexPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Money decoded, in plain words.",
      }),
    ).toBeTruthy();
    expect(screen.getByText("Start here")).toBeTruthy();
    expect(screen.getByText("Find an article")).toBeTruthy();
    // Goal tile + sticky chip both carry the topic name.
    expect(
      screen.getAllByRole("button", { name: /FIRE & Freedom/ }).length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      screen.getByText(
        new RegExp(`Showing ${articles.length} of ${articles.length} articles`),
      ),
    ).toBeTruthy();
    expect(document.querySelectorAll('input[type="email"]')).toHaveLength(0);
  });

  it("search matches word by word, and clear restores the library", () => {
    const articles = getAllArticleMeta();
    render(<ArticlesIndex articles={articles} />);

    const search = screen.getByLabelText("Search articles");
    fireEvent.change(search, { target: { value: "passive income" } });
    expect(
      screen.queryByText(
        new RegExp(`Showing ${articles.length} of ${articles.length} articles`),
      ),
    ).toBeNull();

    fireEvent.change(search, { target: { value: "zzzz-no-match" } });
    expect(screen.getByText(/No articles match/)).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(`Show all ${articles.length} articles`),
      }),
    );
    expect(
      screen.getByText(
        new RegExp(`Showing ${articles.length} of ${articles.length} articles`),
      ),
    ).toBeTruthy();
  });
});

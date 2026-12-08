import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StudentBento, type StudentBentoData } from "./student-bento";

import { nextCategory, prActivity } from "@/lib/student-home-data";

const now = new Date("2026-12-08T10:00:00Z");

const full: StudentBentoData = {
  readiness: {
    total: 64.5,
    category: "Almost",
    next: nextCategory(64.5, { ready: 70, almost: 50 }),
  },
  leetcode: { linked: true, rank: 12, scopeCount: 48, streak: 9, contests: 4 },
  github: {
    linked: true,
    ...prActivity(
      [
        new Date("2026-12-07T09:00:00Z"),
        new Date("2026-12-02T09:00:00Z"),
        new Date("2026-10-01T09:00:00Z"),
      ],
      now,
    ),
  },
  deadline: {
    id: "8c5a5a7e-1d1e-4b3c-9d7a-2f2b0f3e4a11",
    title: "Smart India Hackathon",
    organiser: "Ministry of Education",
    deadlineAt: new Date("2026-12-13T18:29:00Z"),
    daysLeft: 6,
  },
  products: 2,
};

const empty: StudentBentoData = {
  readiness: null,
  leetcode: { linked: false, rank: null, scopeCount: 48, streak: null, contests: null },
  github: { linked: false, ...prActivity([], now) },
  deadline: null,
  products: 0,
};

describe("StudentBento", () => {
  it("shows every tile with sample data, in phone reading order", () => {
    render(<StudentBento data={full} />);
    const tiles = within(screen.getByTestId("student-bento")).getAllByRole("link");
    expect(tiles.map((tile) => tile.getAttribute("href"))).toEqual([
      "/app/me/readiness",
      "/app/programming/leetcode",
      `/app/opportunities/item/${full.deadline!.id}`,
      "/app/open-source",
      "/app/programming/leetcode",
      "/app/products?mine=1",
    ]);
    expect(tiles[0]).toHaveTextContent("64.5 / 100");
    expect(tiles[0]).toHaveTextContent("5.5 points to Ready");
    expect(tiles[1]).toHaveTextContent("#12 of 48");
    expect(tiles[2]).toHaveTextContent("6 days left");
    expect(tiles[3]).toHaveTextContent("3 in 12 weeks");
    expect(screen.getAllByText(/^Week of /)).toHaveLength(12);
    expect(tiles[4]).toHaveTextContent("9 days");
    expect(tiles[5]).toHaveTextContent("2");
  });

  it("gives every empty tile a verb-first link", () => {
    render(<StudentBento data={empty} />);
    const links = within(screen.getByTestId("student-bento")).getAllByRole("link");
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Add your first project", "/app/me/work/new?kind=project"],
      ["Link your LeetCode", "/app/me/profile#links-heading"],
      ["Browse opportunities", "/app/opportunities"],
      ["Link your GitHub", "/app/me/profile#links-heading"],
      ["Link your GitHub", "/app/me/profile#links-heading"],
      ["Add your product", "/app/products/new"],
    ]);
  });
});

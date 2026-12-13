import { describe, expect, it } from "vitest";
import { containedRect, hotspotArea, hotspotPoints } from "./references-model";

describe("hotspotPoints", () => {
  it("reads a pin, and an area from w and h", () => {
    const { points, problems } = hotspotPoints([
      { x: 10, y: 20, title: "Pin" },
      { x: "50%", y: 50, w: 20, h: "10", title: "Area", text: "Look here" },
    ]);
    expect(problems).toEqual([]);
    expect(points.map((p) => p.area)).toEqual([null, { w: 20, h: 10 }]);
    expect(points[1]?.text).toBe("Look here");
  });

  it("reports a point with only one of w and h", () => {
    const { points, problems } = hotspotPoints([{ x: 10, y: 20, w: 5, title: "Half" }, { x: 1, y: 1, title: "Next" }]);
    expect(problems).toEqual(["Point 1 (Half) needs both w and h in % (0–100) to outline an area"]);
    expect(points.map((p) => [p.number, p.title])).toEqual([[1, "Next"]]);
  });

  it("skips a still-streaming last point that has w but not yet h", () => {
    const { points, problems } = hotspotPoints([{ x: 10, y: 20, title: "Done" }, { x: 30, y: 40, w: 10, title: "Streaming" }]);
    expect(problems).toEqual([]);
    expect(points).toHaveLength(1);
  });

  it("treats a zero-sized area as a pin", () => {
    expect(hotspotPoints([{ x: 10, y: 20, w: 0, h: 0, title: "Zero" }]).points[0]?.area).toBeNull();
  });
});

describe("hotspotArea", () => {
  it("centres the area on x, y and cuts it at the image's edges", () => {
    const [inside, edge] = hotspotPoints([
      { x: 50, y: 50, w: 20, h: 10, title: "Inside" },
      { x: 5, y: 95, w: 20, h: 20, title: "Edge" },
    ]).points;
    expect(hotspotArea(inside!)).toEqual({ left: 40, top: 45, width: 20, height: 10 });
    expect(hotspotArea(edge!)).toEqual({ left: 0, top: 85, width: 15, height: 15 });
  });
});

describe("containedRect", () => {
  it("letterboxes a wide image top and bottom", () => {
    expect(containedRect(400, 220, 1600, 400)).toEqual({ left: 0, top: 60, width: 400, height: 100 });
  });

  it("pillarboxes a tall image left and right", () => {
    expect(containedRect(400, 220, 500, 1000)).toEqual({ left: 145, top: 0, width: 110, height: 220 });
  });

  it("waits for a measured frame and image", () => {
    expect(containedRect(0, 220, 100, 100)).toBeNull();
  });
});

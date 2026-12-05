import { describe, expect, it } from "vitest";
import { COURSES, courseTabs, courseUrl, findCourse, isCourseTab, tabModules } from "./catalog";

describe("course catalog", () => {
  it("every course has the shared tabs in a fixed order", () => {
    for (const c of COURSES) {
      const tabs = courseTabs(c);
      expect(tabs[0]).toBe("overview");
      expect(tabs).toEqual(expect.arrayContaining(["lessons", "materials", "map", "tests"]));
      expect(tabs.at(-1)).toBe("tests");
    }
  });

  it("vocabulary only for language courses", () => {
    for (const c of COURSES) {
      expect(courseTabs(c).includes("vocab")).toBe(c.area === "languages");
    }
  });

  it("puts course-specific modules first", () => {
    const english = findCourse("english");
    if (!english) throw new Error();
    expect(tabModules(english, "tests")[0]?.key).toBe("cefrTest");
  });

  it("builds urls and validates tabs", () => {
    expect(courseUrl("english")).toBe("/courses/english");
    expect(courseUrl("english", "vocab")).toBe("/courses/english/vocab");
    expect(isCourseTab("map")).toBe(true);
    expect(isCourseTab("nope")).toBe(false);
    expect(findCourse("nope")).toBeUndefined();
  });
});

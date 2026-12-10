import { describe, it, expect, vi } from "vitest";
import { watchOnScreen } from "./useOnScreen";

function fakeEnv() {
  let view: (visible: boolean) => void = () => {};
  let page: () => void = () => {};
  const state = { hidden: false, released: 0 };
  return {
    state,
    env: {
      observe: (_el: Element, cb: (visible: boolean) => void) => {
        view = cb;
        return () => void state.released++;
      },
      isPageHidden: () => state.hidden,
      onPageVisibility: (cb: () => void) => {
        page = cb;
        return () => void state.released++;
      },
    },
    setInView: (v: boolean) => view(v),
    setPageHidden: (h: boolean) => {
      state.hidden = h;
      page();
    },
  };
}

describe("watchOnScreen", () => {
  it("is on screen only while in view and the tab is visible", () => {
    const fake = fakeEnv();
    const onChange = vi.fn();
    watchOnScreen(fake.env, {} as Element, "0px", onChange);

    fake.setInView(true);
    expect(onChange).toHaveBeenLastCalledWith(true);
    fake.setPageHidden(true);
    expect(onChange).toHaveBeenLastCalledWith(false);
    fake.setPageHidden(false);
    expect(onChange).toHaveBeenLastCalledWith(true);
    fake.setInView(false);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("releases both listeners", () => {
    const fake = fakeEnv();
    watchOnScreen(fake.env, {} as Element, "0px", () => {})();
    expect(fake.state.released).toBe(2);
  });
});

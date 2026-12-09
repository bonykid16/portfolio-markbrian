import { act, renderHook } from "@testing-library/react";
import { usePlayhead } from "@/hooks/usePlayhead";

beforeEach(() => vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] }));
afterEach(() => vi.useRealTimers());

test("advances while playing", () => {
  const { result } = renderHook(() => usePlayhead(48, true));
  act(() => vi.advanceTimersByTime(1000));
  expect(result.current.time).toBeGreaterThan(0.8);
  expect(result.current.time).toBeLessThan(1.2);
});

test("stays put when not playing", () => {
  const { result } = renderHook(() => usePlayhead(48, false));
  act(() => vi.advanceTimersByTime(1000));
  expect(result.current.time).toBe(0);
});

test("stays at 0 with no clips", () => {
  const { result } = renderHook(() => usePlayhead(0, true));
  act(() => vi.advanceTimersByTime(1000));
  expect(result.current.time).toBe(0);
});

test("seek, toggle and pause", () => {
  const { result } = renderHook(() => usePlayhead(48, false));
  act(() => result.current.seek(7));
  expect(result.current.time).toBe(7);
  act(() => result.current.toggle());
  expect(result.current.playing).toBe(true);
  act(() => result.current.pause());
  expect(result.current.playing).toBe(false);
});

test("does not advance while inactive (hero scrolled out of view)", () => {
  const { result, rerender } = renderHook(({ active }) => usePlayhead(48, true, active), {
    initialProps: { active: false },
  });
  act(() => vi.advanceTimersByTime(1000));
  expect(result.current.time).toBe(0);
  expect(result.current.playing).toBe(true);
  rerender({ active: true });
  act(() => vi.advanceTimersByTime(1000));
  expect(result.current.time).toBeGreaterThan(0.8);
});

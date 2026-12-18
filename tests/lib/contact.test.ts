import { submitContact, validateContact, type ContactInput } from "@/lib/contact";

const base: ContactInput = {
  name: "Ana",
  email: "ana@example.com",
  budget: "",
  message: "Hi",
  botcheck: false,
};

test("valid input has no errors", () => {
  expect(validateContact({ ...base })).toEqual({});
});

test("required fields", () => {
  expect(validateContact({ ...base, name: " ", email: "", message: "" })).toEqual({
    name: "Enter your name.",
    email: "Enter your email.",
    message: "Write a short message about your project.",
  });
});

test("bad email", () => {
  expect(validateContact({ ...base, email: "ana@" }).email).toBe(
    "Enter an email like name@example.com.",
  );
});

test("posts to web3forms and returns ok", async () => {
  const f = vi.fn().mockResolvedValue({ json: async () => ({ success: true }) });
  expect(await submitContact({ ...base }, "KEY", f)).toEqual({ ok: true });
  expect(f).toHaveBeenCalledWith(
    "https://api.web3forms.com/submit",
    expect.objectContaining({ method: "POST" }),
  );
  const body = JSON.parse(f.mock.calls[0][1].body);
  expect(body).toMatchObject({
    access_key: "KEY",
    name: "Ana",
    email: "ana@example.com",
    subject: "New project inquiry from Ana",
  });
  expect(body).not.toHaveProperty("service");
});

test("failure cases return ok:false", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const neverCalled = vi.fn();
  expect(await submitContact({ ...base }, undefined, neverCalled)).toEqual({ ok: false });
  expect(neverCalled).not.toHaveBeenCalled();
  expect(
    await submitContact({ ...base }, "KEY", vi.fn().mockRejectedValue(new Error("offline"))),
  ).toEqual({ ok: false });
  expect(
    await submitContact(
      { ...base },
      "KEY",
      vi.fn().mockResolvedValue({ json: async () => ({ success: false }) }),
    ),
  ).toEqual({ ok: false });
});

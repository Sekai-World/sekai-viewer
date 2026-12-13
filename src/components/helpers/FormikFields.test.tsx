// @vitest-environment jsdom

import React from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import MenuItem from "@mui/material/MenuItem";
import { Field, Form, Formik } from "formik";
import { afterEach, describe, expect, it } from "vitest";
import { Select, TextField } from "./FormikFields";

const required = (value: unknown) =>
  value === "" || (Array.isArray(value) && value.length === 0)
    ? "required"
    : undefined;

describe("Formik TextField", () => {
  afterEach(cleanup);

  it("shows its helper text until a touched field fails validation", async () => {
    render(
      <Formik initialValues={{ email: "" }} onSubmit={() => {}}>
        <Form>
          <Field
            component={TextField}
            name="email"
            label="Email"
            helperText="hint"
            validate={required}
          />
        </Form>
      </Formik>
    );
    const input = screen.getByLabelText("Email");
    expect(screen.getByText("hint")).toBeTruthy();
    fireEvent.blur(input);
    await waitFor(() => expect(screen.getByText("required")).toBeTruthy());
    expect(input.getAttribute("aria-invalid")).toBe("true");
    fireEvent.change(input, { target: { value: "a@b.c" } });
    await waitFor(() => expect(screen.getByText("hint")).toBeTruthy());
  });

  it("is disabled while the form submits", async () => {
    let finish = () => {};
    render(
      <Formik
        initialValues={{ email: "x" }}
        onSubmit={() => new Promise<void>((resolve) => (finish = resolve))}
      >
        <Form>
          <Field component={TextField} name="email" label="Email" />
          <button type="submit">go</button>
        </Form>
      </Formik>
    );
    fireEvent.click(screen.getByText("go"));
    await waitFor(() =>
      expect(
        (screen.getByLabelText("Email") as HTMLInputElement).disabled
      ).toBe(true)
    );
    await act(async () => finish());
    await waitFor(() =>
      expect(
        (screen.getByLabelText("Email") as HTMLInputElement).disabled
      ).toBe(false)
    );
  });
});

describe("Formik Select", () => {
  afterEach(cleanup);

  const renderSelect = () =>
    render(
      <Formik initialValues={{ langs: [] as number[] }} onSubmit={() => {}}>
        {({ values }) => (
          <Form>
            <Field
              component={Select}
              name="langs"
              label="Languages"
              labelId="langs-label"
              multiple
              validate={required}
            >
              <MenuItem value={1}>English</MenuItem>
              <MenuItem value={2}>日本語</MenuItem>
            </Field>
            <output data-testid="value">{JSON.stringify(values.langs)}</output>
          </Form>
        )}
      </Formik>
    );

  it("renders a labelled select and stores picked values", async () => {
    renderSelect();
    expect(screen.getAllByText("Languages").length).toBeGreaterThan(0);
    fireEvent.mouseDown(screen.getByRole("combobox"));
    const listbox = await screen.findByRole("listbox");
    fireEvent.click(within(listbox).getByText("日本語"));
    await waitFor(() =>
      expect(screen.getByTestId("value").textContent).toBe("[2]")
    );
  });

  it("marks the field touched on close and shows the error", async () => {
    renderSelect();
    fireEvent.mouseDown(screen.getByRole("combobox"));
    await screen.findByRole("listbox");
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
    await waitFor(() => expect(screen.getByText("required")).toBeTruthy());
  });
});

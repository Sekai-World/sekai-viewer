import type { KeyboardEvent } from "react";

/**
 * Keyboard handler for a non-button element that acts as a button: Enter or
 * Space clicks it, so the element's existing onClick runs with a real click
 * event.
 *
 * @param event - The keydown event on the clickable element.
 */
export function clickOnActivationKey(event: KeyboardEvent<HTMLElement>) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    event.currentTarget.click();
  }
}

"use client";

import type { ClipboardEvent } from "react";
import { isValidRecipientAddress } from "@/lib/stellar";
import { checkRecipientNotSender } from "@/lib/validation";
import { RecipientPicker } from "@/components/create/RecipientPicker";

export interface RecipientInputProps {
  value: string;
  onChange: (value: string) => void;
  /** The connected wallet's address, used to reject streaming to yourself. */
  senderAddress?: string | null;
}

/** Recipient address field with inline Stellar G-address validation (56 chars, base32, starts with 'G'). */
export function RecipientInput({ value, onChange, senderAddress = null }: RecipientInputProps) {
  const touched = value.length > 0;
  const isValidAddress = isValidRecipientAddress(value);
  const selfCheck = checkRecipientNotSender(value, senderAddress);
  const isValid = isValidAddress && selfCheck.ok;

  const showAddressError = touched && !isValidAddress;
  const showSelfError = touched && isValidAddress && !selfCheck.ok;
  const hasError = showAddressError || showSelfError;
  const messageId = "recipient-error";

  // Browsers keep line breaks and spaces copied along with an address. Strip them at the paste
  // boundary and insert only the trimmed text, leaving the characters inside the address (and
  // their case, which the checksum depends on) exactly as they were copied.
  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData?.getData("text") ?? "";
    const cleaned = pasted.trim();
    if (cleaned === pasted) return;

    e.preventDefault();
    const input = e.currentTarget;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    onChange(input.value.slice(0, start) + cleaned + input.value.slice(end));
  }

  return (
    <div>
      <label className="label" htmlFor="recipient">
        Recipient address
      </label>
      <input
        id="recipient"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value.trim())}
        onPaste={handlePaste}
        placeholder="G..."
        spellCheck={false}
        autoComplete="off"
        aria-invalid={hasError}
        aria-describedby={hasError ? messageId : undefined}
        className={`input-field font-mono text-sm ${touched && !isValid ? "border-danger focus:border-danger focus:ring-danger" : ""}`}
      />
      {showAddressError && (
        <p id={messageId} className="mt-1.5 text-xs text-danger">
          Enter a valid Stellar account address — 56 characters, starting with &quot;G&quot;.
        </p>
      )}
      {showSelfError && (
        <p id={messageId} className="mt-1.5 text-xs text-danger">
          {selfCheck.reason}
        </p>
      )}
      {touched && isValid && <p className="mt-1.5 text-xs text-primary">Valid Stellar address.</p>}
      <RecipientPicker onSelect={onChange} />
    </div>
  );
}

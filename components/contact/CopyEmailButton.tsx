import { CopyFilled } from "@fluentui/react-icons";
import { useState } from "react";

export default function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button type="button" className="btn" onClick={copy}>
      <CopyFilled fontSize={18} aria-hidden="true" />
      {copied ? "Copied!" : `${email}`}
    </button>
  );
}

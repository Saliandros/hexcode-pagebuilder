import { useState } from "react";
import { isValidDestinationUrl } from "../tools/isValidDestinationUrl.js";

export default function useSaveLayout({ sections, postId, saveUrl, saveNonce, selectSection }) {
  const [saveState, setSaveState] = useState({ status: "idle" });
  // Klik på Gem og skriv videre → editoren har nu en nyere version end den, der blev sendt.
  // Vis kun “Gemt”, hvis listen stadig er den samme, når svaret kommer tilbage.
  const saveStatus =
    saveState.status === "saved" && saveState.sections !== sections
      ? "idle"
      : saveState.status;

  async function saveLayout() {
    if (!saveUrl || saveState.status === "saving") return;
    const invalid = sections.find((item) =>
      ["link", "button"].includes(item.type) && !isValidDestinationUrl(item.url),
    );
    if (invalid) {
      selectSection(invalid.id, invalid.type);
      setSaveState({ status: "error", message: "Ret den markerede webadresse før du gemmer." });
      return;
    }

    // Vi husker, hvordan siden så ud, da du trykkede på Gem.
    const submittedSections = sections;
    setSaveState({ status: "saving" });

    try {
      // AJAX → fetch sender layoutet til WordPress uden at genindlæse editoren.
      const response = await fetch(saveUrl, {
        method: "POST",
        body: new URLSearchParams({
          action: "hexcode_save_layout",
          post_id: postId,
          nonce: saveNonce,
          sections: JSON.stringify(submittedSections),
        }),
      });

      // Læs svaret fra WordPress for at se, om layoutet blev gemt.
      const result = await response.json();

      if (!response.ok || result?.success !== true) {
        setSaveState({ status: "error", message: result?.data?.message });
        return;
      }

      setSaveState({ status: "saved", sections: submittedSections });
    } catch {
      setSaveState({ status: "error" });
    }
  }

  return { saveLayout, saveStatus, saveMessage: saveState.message };
}

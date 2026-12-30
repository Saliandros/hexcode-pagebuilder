import React from "react";
import { Check, CircleAlert, LoaderCircle, Save, X } from "lucide-react";
import hexcodeLogo from "../../assets/img/logo/HexCode Logo.png";

const actionClasses = "grid size-10 shrink-0 place-items-center rounded-md bg-[#414b57] text-white transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function Toolbar({
  onOpenGlobalSettings,
  pageTitle,
  returnUrl,
  onSave,
  saveStatus = "idle",
  saveMessage,
}) {
  // Klik på Gem → saveStatus styrer både ikon og besked.
  // Først når WordPress har bekræftet gemningen, vises fluebenet.
  const saveFeedback = {
    saving: "Gemmer…",
    saved: "Gemt",
    error: saveMessage || "Kunne ikke gemme. Prøv igen.",
  }[saveStatus];
  const SaveIcon = { saving: LoaderCircle, saved: Check, error: CircleAlert }[saveStatus] ?? Save;
  return (
    <header className="relative z-20 grid shrink-0 grid-cols-[minmax(5.5rem,1fr)_minmax(0,1fr)_minmax(5.5rem,1fr)] items-center gap-2 border-b border-[#3b434d] bg-[#252a31] px-3 py-2">
      <button
        type="button"
        onClick={onOpenGlobalSettings}
        aria-label="Globale indstillinger for webstedet"
        className="group inline-flex h-10 items-center rounded-md bg-slate-100 px-2 min-w-0 max-w-full justify-self-start
          transition-colors duration-200 motion-reduce:transition-none
          hover:bg-[#a704ec] hover:text-white
          focus-visible:bg-[#a704ec] focus-visible:text-white
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a704ec]"
      >
        <img
          src={hexcodeLogo}
          alt=""
          className="size-10 shrink-0 object-contain"
        />

        <span
          aria-hidden="true"
          className="max-w-0 overflow-hidden whitespace-nowrap text-sm
            transition-[max-width] duration-200 motion-reduce:transition-none
            group-hover:max-w-64 group-focus-visible:max-w-64"
        >
          <span className="pl-2 font-['Montserrat_Variable',sans-serif] font-medium">
            Globale indstillinger for webstedet
          </span>
        </span>
      </button>

      <h1 className="truncate text-center text-lg font-medium text-slate-100">
        {pageTitle}
      </h1>
      <menu aria-label="Sidehandlinger" className="flex items-center justify-self-end gap-2">
        <li className="flex">
          <button
            type="button"
            aria-label="Gem"
            title="Gem"
            disabled={!onSave || saveStatus === "saving"}
            onClick={onSave}
            className={`${actionClasses} hover:bg-green-700 focus-visible:bg-green-700`}
          >
            <SaveIcon
              aria-hidden="true"
              size={20}
              className={saveStatus === "saving" ? "motion-safe:animate-spin" : undefined}
            />
          </button>
        </li>
        <li className="flex">
          {saveStatus === "saving" ? (
            <button
              type="button"
              disabled
              aria-label="Tilbage til WordPress"
              title="Tilbage til WordPress"
              className={`${actionClasses} cursor-not-allowed opacity-50`}
            >
              <X aria-hidden="true" size={20} />
            </button>
          ) : (
            <a
              href={returnUrl}
              aria-label="Tilbage til WordPress"
              title="Tilbage til WordPress"
              className={`${actionClasses} hover:bg-red-700 focus-visible:bg-red-700`}
            >
              <X aria-hidden="true" size={20} />
            </a>
          )}
        </li>
      </menu>
      <p
        role="status"
        className={`absolute top-full right-3 mt-2 max-w-[calc(100%-1.5rem)] rounded-md px-3 py-2 text-sm text-white shadow ${
          !saveFeedback ? "sr-only" : saveStatus === "error" ? "bg-red-800" : "bg-slate-800"
        }`}
      >
        {saveFeedback}
      </p>
    </header>
  );
}

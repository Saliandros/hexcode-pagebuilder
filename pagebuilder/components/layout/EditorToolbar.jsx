import React from "react";
import { X } from "lucide-react";
import hexcodeLogo from "../../../assets/img/logo/HexCode Logo.png";

// Samler genvejen til globale indstillinger og krydset tilbage til WordPress.
// I denne version er begge genveje en del af layoutet.
export default function EditorToolbar({
  onOpenGlobalSettings,
  pageTitle,
  returnUrl,
}) {
  return (
    // Globale indstillinger.
    // Lilla Baggrund [#a704ec] og Hvid Tekst - Slide Out effekt som viser tekst når man hover.
    <header className="grid shrink-0 grid-cols-3 items-center gap-2 border-b border-[#3b434d] bg-[#252a31] px-3 py-2">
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

      <p className="truncate text-center text-lg font-medium text-slate-100">
        {pageTitle}
      </p>
      {/* Tilbage til WordPress. Det grå kryds får en lys baggrund, når musen føres over knappen. */}
      {/* WordPress leverer adressen til sidelisten, som krydset fører tilbage til. */}
      <a
        href={returnUrl}
        aria-label="Tilbage til WordPress"
        title="Tilbage til WordPress"
        className="ml-auto grid size-10 place-items-center rounded-md
        bg-[#414b57] text-white
        transition-colors duration-150 motion-reduce:transition-none
        hover:bg-red-700 hover:text-white
        focus-visible:bg-red-700
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <X aria-hidden="true" size={20} />
      </a>
    </header>
  );
}

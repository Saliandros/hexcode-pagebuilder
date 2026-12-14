import React from "react";

// I editoren åbner et klik indstillingerne. PHP laver det aktive link på siden.
export default function LinkAndButtonEditor({ element, selected, onSelect }) {
  const isButton = element.type === "button";
  const style = isButton ? {
    backgroundColor: element.backgroundColor,
    color: element.textColor,
    border: `${element.borderWidth}px solid ${element.borderColor}`,
    borderRadius: element.radius,
    padding: `${element.paddingY}px ${element.paddingX}px`,
    fontSize: element.fontSize,
    lineHeight: 1.4,
  } : { color: "#1d4ed8", textDecoration: "underline" };

  return (
    <div className="min-w-0">
      <button
        type="button"
        className={`max-w-full cursor-pointer wrap-anywhere outline-offset-2 hover:outline-1 hover:outline-purple-400 ${selected ? "outline-2 outline-[#a704ec]" : ""}`}
        style={style}
        onClick={onSelect}
        title={isButton ? "Rediger knap" : "Rediger link"}
      >
        {element.text.trim() || (isButton ? "Knap" : "Link")}
      </button>
    </div>
  );
}

/**
 * End of the Core descent: the payoff card.
 *
 * When the visitor reaches the final layer the stage flips into this card,
 * which closes the story (you reached the core), offers the two things a
 * reached-the-end visitor most wants (jump to contact, copy the stack), and
 * hands them a share link that deep-links back to this exact depth.
 */
import { useId, useState } from "react";
import { coreLayers } from "@/lib/core-progress";
import { copyText } from "@/lib/clipboard";

const stack = [
  "Azure",
  "AKS",
  "Kubernetes",
  "Dynatrace",
  "GitHub Actions",
  "Azure DevOps",
  "Terraform",
  "Observability",
];

interface CoreEndcardProps {
  active: boolean;
  layerIndex: number;
  shareUrl: string;
  onCopyLayer: (url: string) => Promise<boolean>;
  onJumpToContact: () => void;
}

export default function CoreEndcard({ active, layerIndex, shareUrl, onCopyLayer, onJumpToContact }: CoreEndcardProps) {
  const [copiedStack, setCopiedStack] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const titleId = useId();
  const layer = coreLayers[layerIndex];

  const handleCopyStack = async () => {
    const ok = await copyText(stack.join(" · "));
    if (!ok) return;
    setCopiedStack(true);
    window.setTimeout(() => setCopiedStack(false), 1800);
  };

  const handleCopyLink = async () => {
    const ok = await onCopyLayer(shareUrl);
    if (!ok) return;
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <aside
      className={`core-endcard${active ? " core-endcard--active" : ""}`}
      aria-hidden={!active}
      aria-labelledby={titleId}
      inert={!active ? true : undefined}
    >
      <p className="core-endcard__kicker">
        <span>Depth 05 / 05</span>
        <span className="core-endcard__dot" aria-hidden="true" />
        <span>{layer.label} reached</span>
      </p>
      <h2 className="core-endcard__title" id={titleId}>
        You reached the core.
      </h2>
      <p className="core-endcard__body">
        Five layers down: edge, network, cluster, pods, and the observability truth at the middle.
        That&apos;s how I read systems, and it&apos;s how I run them.
      </p>
      <div className="core-endcard__actions">
        <button type="button" className="core-endcard__primary" onClick={onJumpToContact}>
          Start a conversation <span aria-hidden="true">↓</span>
        </button>
        <button type="button" className="core-endcard__ghost" onClick={handleCopyStack}>
          {copiedStack ? "Stack copied ✓" : "Copy my stack"}
        </button>
        <button type="button" className="core-endcard__ghost" onClick={handleCopyLink}>
          {copiedLink ? "Link copied ✓" : `Share ${layer.label} ↗`}
        </button>
      </div>
      <p className="core-endcard__stack" aria-hidden="true">
        {stack.join(" · ")}
      </p>
    </aside>
  );
}

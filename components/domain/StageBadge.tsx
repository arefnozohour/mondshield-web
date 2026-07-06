import { Badge } from "@/components/ui/Badge";
import { STAGE_CONFIG } from "@/lib/stages/stageConfig";
import type { StageLevel } from "@/lib/api/domainTypes";

export function StageBadge({ stage, className = "" }: { stage: StageLevel; className?: string }) {
  const config = STAGE_CONFIG[stage];
  return (
    <Badge variant="accent" className={className}>
      {config.name}
    </Badge>
  );
}

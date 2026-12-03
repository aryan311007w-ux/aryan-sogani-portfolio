import { MotionReveal } from "@/components/editorial/MotionReveal";
import type { CompletedAchievementItem } from "@/lib/content/selectors";
import type { Competition } from "@/lib/schemas";
import { AchievementEntry } from "./AchievementEntry";
import { CompetitionTimeline } from "./CompetitionTimeline";

interface CompetitionsSectionProps {
  achievements: readonly CompletedAchievementItem[];
  publicCompetitions: readonly Competition[];
}

export function CompetitionsSection({
  achievements,
  publicCompetitions,
}: CompetitionsSectionProps) {
  const competitionById = new Map(publicCompetitions.map((c) => [c.id, c]));
  const participationEntries = publicCompetitions.filter(
    (c) => c.participationStatus === "participant"
  );

  return (
    <MotionReveal>
      <div className="space-y-10">
        <div>
          <h3 className="tabular-telemetry mb-4 text-xs font-semibold tracking-widest text-accent uppercase">
            Recognition ({achievements.length})
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {achievements.map((item) => (
              <AchievementEntry
                key={item.id}
                achievement={item}
                competition={competitionById.get(item.id)}
              />
            ))}
          </div>
        </div>

        <div>
          <h3 className="tabular-telemetry mb-4 text-xs font-semibold tracking-widest text-ink-muted uppercase">
            Participation ({participationEntries.length})
          </h3>
          <CompetitionTimeline entries={participationEntries} />
        </div>
      </div>
    </MotionReveal>
  );
}

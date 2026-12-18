interface StatProgressBarProps {
  current: number;
  target: number;
  neutralOnly?: boolean;
}

export function StatProgressBar({
  current,
  target,
  neutralOnly = false,
}: StatProgressBarProps) {
  if (neutralOnly) {
    return (
      <div className="skd-progress-track !bg-[#E2E8F0]" aria-hidden="true" />
    );
  }

  const ratio = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
  const meetsTarget = current >= target;

  return (
    <div
      className="skd-progress-track"
      role="progressbar"
      aria-valuenow={current}
      aria-valuemin={0}
      aria-valuemax={target}
    >
      <div
        className="skd-progress-fill"
        style={{
          width: `${ratio}%`,
          backgroundColor: meetsTarget ? "#166534" : "#1E40AF",
        }}
      />
    </div>
  );
}


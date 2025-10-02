interface ScoreDisplayProps {
  score: number;
}

export default function ScoreDisplay({ score }: ScoreDisplayProps) {
  return (
    <div className="scoreDisplay">
      <span>🎯 점수: {score}</span>
    </div>
  );
}

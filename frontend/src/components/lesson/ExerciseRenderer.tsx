import React from "react";
import { Exercise } from "../../types/api";
import { MultipleChoice } from "./MultipleChoice";
import { WordBank } from "./WordBank";
import { MatchPairs } from "./MatchPairs";
import { FillInBlank } from "./FillInBlank";
import { TypeAnswer } from "./TypeAnswer";

interface ExerciseRendererProps {
  exercise: Exercise;
  userAnswer: any;
  onChangeAnswer: (answer: any) => void;
  onSubmit: () => void;
  disabled: boolean;
}

export const ExerciseRenderer: React.FC<ExerciseRendererProps> = ({
  exercise,
  userAnswer,
  onChangeAnswer,
  onSubmit,
  disabled,
}) => {
  switch (exercise.type) {
    case "multiple_choice":
      return (
        <MultipleChoice
          exercise={exercise}
          selectedAnswer={typeof userAnswer === "string" ? userAnswer : null}
          onSelect={(opt) => onChangeAnswer(opt)}
          disabled={disabled}
        />
      );

    case "translate":
      return (
        <WordBank
          exercise={exercise}
          selectedWords={Array.isArray(userAnswer) ? userAnswer : []}
          onChange={(words) => onChangeAnswer(words)}
          disabled={disabled}
        />
      );

    case "match_pairs":
      return (
        <MatchPairs
          exercise={exercise}
          pairsMatched={Array.isArray(userAnswer) ? userAnswer : []}
          onUpdatePairs={(pairs) => onChangeAnswer(pairs)}
          disabled={disabled}
        />
      );

    case "fill_in_blank":
      return (
        <FillInBlank
          exercise={exercise}
          userAnswer={typeof userAnswer === "string" ? userAnswer : ""}
          onChange={(val) => onChangeAnswer(val)}
          disabled={disabled}
        />
      );

    case "type_answer":
      return (
        <TypeAnswer
          exercise={exercise}
          userAnswer={typeof userAnswer === "string" ? userAnswer : ""}
          onChange={(val) => onChangeAnswer(val)}
          onSubmit={onSubmit}
          disabled={disabled}
        />
      );

    default:
      return (
        <div style={{ textAlign: "center", padding: "32px", color: "var(--duo-red)", fontWeight: 700 }}>
          Unsupported exercise type: {exercise.type}
        </div>
      );
  }
};

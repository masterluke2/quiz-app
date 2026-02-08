import React, { createContext, useContext, useState } from "react";
import { questions as rawQuestions } from "../questions.js";

export type QuestionType = "multiple" | "truefalse" | "checkbox";

export type Choices = Record<string, string>;

export interface BaseQuestion {
  id: number;
  type: QuestionType;
  question: string;
  choices: Choices;
}

export interface MultipleOrTFQuestion extends BaseQuestion {
  type: "multiple" | "truefalse";
  answer: string;
}

export interface CheckboxQuestion extends BaseQuestion {
  type: "checkbox";
  answer: string[];
}

export type Question = MultipleOrTFQuestion | CheckboxQuestion;

const initialQuestions = rawQuestions as Question[];

interface QuizContextValue {
  questions: Question[];
  setQuestions: React.Dispatch<React.SetStateAction<Question[]>>;
  timerSeconds: number;
  setTimerSeconds: React.Dispatch<React.SetStateAction<number>>;
}

const QuizContext = createContext<QuizContextValue | undefined>(undefined);

export function QuizProvider({ children }: { children: React.ReactNode }) {
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [timerSeconds, setTimerSeconds] = useState<number>(60); 

  return (
    <QuizContext.Provider
      value={{ questions, setQuestions, timerSeconds, setTimerSeconds }}
    >
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const ctx = useContext(QuizContext);
  if (!ctx) {
    throw new Error("useQuiz must be used inside QuizProvider");
  }
  return ctx;
}
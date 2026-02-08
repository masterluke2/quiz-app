import React, { useEffect, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Question, useQuiz } from "../QuizContext";

type ScreenName = "Home" | "Quiz" | "Result";
type AnswerValue = string | string[];

export default function PreviewQuizScreen() {
  const { questions, timerSeconds } = useQuiz();

  const [screen, setScreen] = useState<ScreenName>("Home");
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, AnswerValue>>({});
  const [currentScore, setCurrentScore] = useState<number>(0);
  const [highestScore, setHighestScore] = useState<number>(0);

  const [timeLeft, setTimeLeft] = useState<number>(timerSeconds);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  const totalQuestions = questions.length;
  const currentQuestion: Question = questions[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalQuestions - 1;

  useEffect(() => {
    if (screen === "Home") {
      setTimeLeft(timerSeconds);
      setIsTimerRunning(false);
    }
  }, [timerSeconds, screen]);

  const startQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    setCurrentScore(0);
    setScreen("Quiz");

    if (timerSeconds > 0) {
      setTimeLeft(timerSeconds);
      setIsTimerRunning(true);
    } else {
      setIsTimerRunning(false);
    }
  };

  const handleSelectChoice = (choiceKey: string) => {
    const q = currentQuestion;

    setAnswers((prev) => {
      const prevForThis = prev[q.id];

      if (q.type === "checkbox") {
        let newArr = Array.isArray(prevForThis) ? [...prevForThis] : [];
        if (newArr.includes(choiceKey)) {
          newArr = newArr.filter((c) => c !== choiceKey);
        } else {
          newArr.push(choiceKey);
        }
        return { ...prev, [q.id]: newArr };
      } else {
        return { ...prev, [q.id]: choiceKey };
      }
    });
  };

  const isChoiceSelected = (choiceKey: string): boolean => {
    const ans = answers[currentQuestion.id];
    if (currentQuestion.type === "checkbox") {
      return Array.isArray(ans) && ans.includes(choiceKey);
    }
    return ans === choiceKey;
  };

  const isCurrentQuestionAnswered = (): boolean => {
    const ans = answers[currentQuestion.id];
    if (!ans) return false;

    if (currentQuestion.type === "checkbox") {
      return Array.isArray(ans) && ans.length > 0;
    }

    return typeof ans === "string" && ans.length > 0;
  };

  const calculateScore = (): number => {
    let score = 0;

    for (const q of questions) {
      const userAns = answers[q.id];
      if (!userAns) continue;

      if (q.type === "checkbox") {
        const correct = q.answer;
        if (
          Array.isArray(userAns) &&
          userAns.length === correct.length &&
          userAns.every((a) => correct.includes(a))
        ) {
          score += 1;
        }
      } else {
        if (userAns === q.answer) {
          score += 1;
        }
      }
    }
    return score;
  };

  const finishQuiz = () => {
    const score = calculateScore();
    setCurrentScore(score);
    setHighestScore((prev) => (score > prev ? score : prev));
    setScreen("Result");
    setIsTimerRunning(false);
  };

  const tryAgain = () => {
    setAnswers({});
    setCurrentIndex(0);
    setCurrentScore(0);
    setScreen("Quiz");

    if (timerSeconds > 0) {
      setTimeLeft(timerSeconds);
      setIsTimerRunning(true);
    } else {
      setIsTimerRunning(false);
    }
  };

  const getQuestionTypeLabel = (q: Question): string => {
    if (q.type === "truefalse") return "True / False";
    if (q.type === "checkbox") return "Select all that apply";
    return "Multiple Choice";
  };

  const formatTime = (seconds: number) => {
    if (seconds <= 0) return "00:00";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    if (!isTimerRunning) return;

    if (timeLeft <= 0) {
      const score = calculateScore();
      setCurrentScore(score);
      setHighestScore((prev) => (score > prev ? score : prev));
      setScreen("Result");
      setIsTimerRunning(false);
      return;
    }

    const id = setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(id);
  }, [isTimerRunning, timeLeft]);

  if (screen === "Home") {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.homeCenter}>
          <Text style={styles.title}>Quiz App</Text>
          <Text style={styles.subtitle}>
            Test your basic programming knowledge.
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={startQuiz}
          >
            <Text style={styles.primaryButtonText}>Start Quiz</Text>
          </Pressable>
          <Text style={styles.smallText}>
            Current timer:{" "}
            {timerSeconds > 0
              ? `${timerSeconds} seconds (${formatTime(timerSeconds)})`
              : "No timer set"}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (screen === "Quiz") {
    const progressPercent = ((currentIndex + 1) / totalQuestions) * 100;
    const canGoNext = isCurrentQuestionAnswered();

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.quizHeaderRow}>
          <Text style={styles.smallText}>
            Question {currentIndex + 1} of {totalQuestions}
          </Text>
          {timerSeconds > 0 && (
            <Text style={styles.timerText}>
              Time left: {formatTime(timeLeft)}
            </Text>
          )}
        </View>

        <View style={styles.progressBar}>
          <View
            style={[styles.progressBarFill, { width: `${progressPercent}%` }]}
          />
        </View>

        <ScrollView contentContainerStyle={styles.quizContent}>
          <Text style={styles.questionTypeText}>
            {getQuestionTypeLabel(currentQuestion)}
          </Text>
          <Text style={styles.questionText}>{currentQuestion.question}</Text>

          <View style={styles.choicesContainer}>
            {Object.entries(currentQuestion.choices).map(([key, label]) => {
              const selected = isChoiceSelected(key);
              return (
                <Pressable
                  key={key}
                  style={({ pressed }) => [
                    styles.choiceButton,
                    selected && styles.choiceButtonSelected,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={() => handleSelectChoice(key)}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      selected && styles.choiceTextSelected,
                    ]}
                  >
                    {key}. {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <View style={styles.navigationRow}>
          <Pressable
            style={({ pressed }) => [
              styles.navButton,
              isFirst && styles.navButtonDisabled,
              !isFirst && pressed && styles.buttonPressed,
            ]}
            onPress={() => !isFirst && setCurrentIndex((i) => i - 1)}
            disabled={isFirst}
          >
            <Text
              style={[
                styles.navButtonText,
                isFirst && styles.navButtonTextDisabled,
              ]}
            >
              Previous
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.navButton,
              !canGoNext && styles.navButtonDisabled,
              canGoNext && pressed && styles.buttonPressed,
            ]}
            onPress={() => {
              if (!canGoNext) return;
              if (isLast) {
                finishQuiz();
              } else {
                setCurrentIndex((i) => i + 1);
              }
            }}
            disabled={!canGoNext}
          >
            <Text
              style={[
                styles.navButtonText,
                !canGoNext && styles.navButtonTextDisabled,
              ]}
            >
              {isLast ? "Finish Quiz" : "Next"}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const percentage = Math.round((currentScore / totalQuestions) * 100);
  let feedback = "Keep practicing and try again!";
  if (percentage === 100) feedback = "Perfect score! Excellent work!";
  else if (percentage >= 70) feedback = "Nice job! You're doing well.";

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Quiz Results</Text>

      <View style={styles.resultsBox}>
        <Text style={styles.resultText}>
          Your Score: {currentScore} / {totalQuestions} ({percentage}%)
        </Text>
        <Text style={styles.resultText}>
          Highest Score (this session): {highestScore} / {totalQuestions}
        </Text>
        <Text style={styles.feedbackText}>{feedback}</Text>
      </View>

      <View style={styles.navigationRow}>
        <Pressable
          style={({ pressed }) => [
            styles.navButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={tryAgain}
        >
          <Text style={styles.navButtonText}>Try Again</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.navButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => setScreen("Home")}
        >
          <Text style={styles.navButtonText}>Back to Home</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  homeCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.85,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#555",
    marginBottom: 24,
  },
  smallText: {
    fontSize: 14,
    textAlign: "center",
    color: "#555",
    marginBottom: 4,
  },
  primaryButton: {
    backgroundColor: "#007bff",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  quizHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timerText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#d9534f",
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ddd",
    overflow: "hidden",
    marginVertical: 8,
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#007bff",
  },
  quizContent: {
    flexGrow: 1,
    paddingVertical: 16,
  },
  questionTypeText: {
    fontSize: 14,
    color: "#007bff",
    fontWeight: "500",
    marginBottom: 4,
  },
  questionText: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 16,
  },
  choicesContainer: {
    marginTop: 8,
  },
  choiceButton: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 8,
    backgroundColor: "#fff",
  },
  choiceButtonSelected: {
    backgroundColor: "#007bff",
    borderColor: "#007bff",
  },
  choiceText: {
    fontSize: 16,
    color: "#333",
  },
  choiceTextSelected: {
    color: "#fff",
    fontWeight: "600",
  },
  navigationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  navButton: {
    flex: 1,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: "#333",
    alignItems: "center",
  },
  navButtonDisabled: {
    backgroundColor: "#aaa",
  },
  navButtonText: {
    color: "#fff",
    fontSize: 16,
  },
  navButtonTextDisabled: {
    color: "#eee",
  },
  resultsBox: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: "#fff",
    marginBottom: 24,
  },
  resultText: {
    fontSize: 18,
    textAlign: "center",
    marginVertical: 4,
  },
  feedbackText: {
    marginTop: 12,
    fontSize: 16,
    textAlign: "center",
    color: "#444",
  },
});
import React, { useState } from "react";
import {
    Alert,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { Question, useQuiz } from "../QuizContext";

export default function SettingsScreen() {
  const { questions, setQuestions, timerSeconds, setTimerSeconds } = useQuiz();

  const [timerInput, setTimerInput] = useState<string>(String(timerSeconds));
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [editText, setEditText] = useState<string>("");

  const handleSaveTimer = () => {
    const value = parseInt(timerInput, 10);
    if (isNaN(value) || value < 0) {
      Alert.alert("Invalid timer", "Please enter a non-negative number.");
      return;
    }
    setTimerSeconds(value);
    Alert.alert("Timer updated", `Quiz timer set to ${value} seconds.`);
  };

  const startEdit = (q: Question) => {
    setEditingQuestion(q);
    setEditText(q.question);
  };

  const saveEdit = () => {
    if (!editingQuestion) return;
    if (!editText.trim()) {
      Alert.alert("Validation", "Question text cannot be empty.");
      return;
    }

    setQuestions((prev) =>
      prev.map((q) =>
        q.id === editingQuestion.id ? { ...q, question: editText } : q
      )
    );
    setEditingQuestion(null);
    setEditText("");
  };

  const cancelEdit = () => {
    setEditingQuestion(null);
    setEditText("");
  };

  const deleteQuestion = (id: number) => {
    Alert.alert("Delete Question", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () =>
          setQuestions((prev) => prev.filter((q) => q.id !== id)),
      },
    ]);
  };

  const addQuestion = () => {
    const nextId =
      questions.length > 0 ? Math.max(...questions.map((q) => q.id)) + 1 : 1;

    const newQuestion: Question = {
      id: nextId,
      type: "multiple",
      question: "New question",
      choices: {
        A: "Choice A",
        B: "Choice B",
        C: "Choice C",
        D: "Choice D",
      },
      answer: "A",
    };

    setQuestions((prev) => [...prev, newQuestion]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Quiz Settings</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quiz Timer (seconds)</Text>
          <View style={styles.timerRow}>
            <TextInput
              style={styles.timerInput}
              keyboardType="numeric"
              value={timerInput}
              onChangeText={setTimerInput}
              placeholder="e.g. 60"
            />
            <Pressable
              style={({ pressed }) => [
                styles.timerButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={handleSaveTimer}
            >
              <Text style={styles.timerButtonText}>Save</Text>
            </Pressable>
          </View>
          <Text style={styles.smallText}>
            This timer will be used in the Preview Quiz tab.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quiz Items</Text>
          <Pressable
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={addQuestion}
          >
            <Text style={styles.addButtonText}>+ Add Question</Text>
          </Pressable>

          {questions.map((q) => (
            <View key={q.id} style={styles.questionRow}>
              <Text style={styles.questionText}>
                {q.id}. {q.question}
              </Text>
              <View style={styles.rowButtons}>
                <Pressable
                  style={({ pressed }) => [
                    styles.smallButton,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={() => startEdit(q)}
                >
                  <Text style={styles.smallButtonText}>Edit</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    styles.smallButton,
                    styles.deleteButton,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={() => deleteQuestion(q.id)}
                >
                  <Text style={styles.smallButtonText}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>

        {editingQuestion && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Edit Question #{editingQuestion.id}
            </Text>
            <TextInput
              style={styles.editInput}
              value={editText}
              onChangeText={setEditText}
              multiline
            />
            <View style={styles.rowButtons}>
              <Pressable
                style={({ pressed }) => [
                  styles.smallButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={saveEdit}
              >
                <Text style={styles.smallButtonText}>Save</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.smallButton,
                  styles.deleteButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={cancelEdit}
              >
                <Text style={styles.smallButtonText}>Cancel</Text>
              </Pressable>
            </View>
            <Text style={styles.smallText}>
              (For simplicity, only the question text is editable. Choices and
              correct answer stay the same.)
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  buttonPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.85,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 16,
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  smallText: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  timerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  timerInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginRight: 8,
    backgroundColor: "#fff",
  },
  timerButton: {
    backgroundColor: "#007bff",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  timerButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  addButton: {
    backgroundColor: "#28a745",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  questionRow: {
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingVertical: 8,
  },
  questionText: {
    fontSize: 14,
    marginBottom: 4,
  },
  rowButtons: {
    flexDirection: "row",
    gap: 8,
  },
  smallButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 4,
    backgroundColor: "#007bff",
  },
  smallButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#dc3545",
  },
  editInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    minHeight: 60,
    backgroundColor: "#fff",
    marginBottom: 8,
  },
});
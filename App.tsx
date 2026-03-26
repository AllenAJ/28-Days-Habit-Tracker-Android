import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Habit = {
  id: string;
  title: string;
  createdAt: string;
  completedDates: string[];
};

const STORAGE_KEY = "habit_tracker_data_v1";

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getCurrentStreak(habit: Habit) {
  const completed = new Set(habit.completedDates);
  let streak = 0;
  const day = new Date();

  while (true) {
    const key = day.toISOString().slice(0, 10);
    if (!completed.has(key)) break;
    streak += 1;
    day.setDate(day.getDate() - 1);
  }

  return streak;
}

function getDateLabel() {
  return new Date().toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function App() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabitTitle, setNewHabitTitle] = useState("");
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const loadHabits = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          setHabits(JSON.parse(raw) as Habit[]);
        }
      } catch {
        Alert.alert("Load error", "Could not load saved habits.");
      } finally {
        setIsHydrated(true);
      }
    };

    void loadHabits();
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }, [habits, isHydrated]);

  const todayKey = getTodayKey();
  const completedToday = habits.filter((h) =>
    h.completedDates.includes(todayKey)
  ).length;
  const progressPercent = useMemo(() => {
    if (habits.length === 0) return 0;
    return Math.round((completedToday / habits.length) * 100);
  }, [completedToday, habits.length]);
  const todayLabel = getDateLabel();

  const addHabit = () => {
    const title = newHabitTitle.trim();
    if (!title) return;

    const habit: Habit = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      createdAt: new Date().toISOString(),
      completedDates: [],
    };

    setHabits((prev) => [habit, ...prev]);
    setNewHabitTitle("");
  };

  const toggleToday = (habitId: string) => {
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== habitId) return habit;
        const hasToday = habit.completedDates.includes(todayKey);
        return {
          ...habit,
          completedDates: hasToday
            ? habit.completedDates.filter((d) => d !== todayKey)
            : [...habit.completedDates, todayKey],
        };
      })
    );
  };

  const removeHabit = (habitId: string) => {
    Alert.alert("Delete habit?", "This will remove the habit permanently.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => setHabits((prev) => prev.filter((h) => h.id !== habitId)),
      },
    ]);
  };

  const resetToday = () => {
    setHabits((prev) =>
      prev.map((habit) => ({
        ...habit,
        completedDates: habit.completedDates.filter((d) => d !== todayKey),
      }))
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.app}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Habits</Text>
              <Text style={styles.date}>{todayLabel}</Text>
            </View>
          </View>

          <View style={styles.addRow}>
            <TextInput
              placeholder="Add a new habit..."
              placeholderTextColor="rgba(245,241,232,0.42)"
              style={styles.input}
              value={newHabitTitle}
              onChangeText={setNewHabitTitle}
              onSubmitEditing={addHabit}
              returnKeyType="done"
              maxLength={80}
            />
            <Pressable style={styles.addButton} onPress={addHabit}>
              <Text style={styles.addButtonText}>+</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.listContent}>
            {habits.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>No habits yet.</Text>
                <Text style={styles.emptySubtext}>Add your first habit above.</Text>
              </View>
            ) : (
              habits.map((habit) => {
                const doneToday = habit.completedDates.includes(todayKey);
                const streak = getCurrentStreak(habit);

                return (
                  <View key={habit.id} style={styles.habitCard}>
                    <Pressable
                      style={[styles.checkbox, doneToday && styles.checkboxChecked]}
                      onPress={() => toggleToday(habit.id)}
                    >
                      <View
                        style={[
                          styles.checkboxInner,
                          doneToday && styles.checkboxInnerVisible,
                        ]}
                      />
                    </Pressable>

                    <View style={styles.habitMain}>
                      <Text style={[styles.habitTitle, doneToday && styles.habitTitleDone]}>
                        {habit.title}
                      </Text>
                      <Text style={styles.habitMeta}>Streak: {streak} day(s)</Text>
                    </View>

                    <Pressable onPress={() => removeHabit(habit.id)}>
                      <Text style={styles.deleteIcon}>x</Text>
                    </Pressable>
                  </View>
                );
              })
            )}
          </ScrollView>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {completedToday}/{habits.length} done ({progressPercent}%)
            </Text>
            <Pressable onPress={resetToday}>
              <Text style={styles.linkBtn}>Reset today</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0b0b0b",
  },
  container: {
    flex: 1,
  },
  app: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
  },
  header: {
    marginBottom: 12,
  },
  title: {
    color: "#f5f1e8",
    fontSize: 44,
    fontWeight: "500",
    letterSpacing: -0.4,
    fontFamily: Platform.select({ ios: "Georgia", android: "serif" }),
    lineHeight: 48,
  },
  date: {
    color: "rgba(245,241,232,0.62)",
    fontSize: 13,
    marginTop: -2,
  },
  addRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    color: "#f5f1e8",
    fontSize: 13,
  },
  addButton: {
    width: 36,
    height: 36,
    backgroundColor: "rgba(245,241,232,0.92)",
    borderRadius: 999,
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonText: {
    color: "#111111",
    fontWeight: "700",
    fontSize: 22,
    lineHeight: 22,
  },
  listContent: {
    paddingBottom: 16,
  },
  emptyCard: {
    borderRadius: 14,
    paddingVertical: 20,
    paddingHorizontal: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  emptyText: {
    color: "rgba(245,241,232,0.62)",
    fontSize: 12,
  },
  emptySubtext: {
    color: "rgba(245,241,232,0.42)",
    fontSize: 12,
    marginTop: 4,
  },
  habitCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    backgroundColor: "rgba(255,255,255,0.06)",
    marginBottom: 7,
  },
  habitTitle: {
    color: "#f5f1e8",
    fontSize: 13,
  },
  habitTitleDone: {
    textDecorationLine: "line-through",
    color: "rgba(245,241,232,0.62)",
  },
  habitMain: {
    flex: 1,
  },
  habitMeta: {
    marginTop: 2,
    color: "rgba(245,241,232,0.62)",
    fontSize: 11,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    backgroundColor: "rgba(255,255,255,0.04)",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    borderColor: "rgba(245,241,232,0.55)",
    backgroundColor: "rgba(245,241,232,0.16)",
  },
  checkboxInner: {
    width: 10,
    height: 10,
    borderRadius: 3,
    backgroundColor: "rgba(245,241,232,0.92)",
    opacity: 0,
  },
  checkboxInnerVisible: {
    opacity: 1,
  },
  deleteIcon: {
    color: "rgba(245,241,232,0.42)",
    fontSize: 14,
    paddingHorizontal: 2,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.10)",
    marginTop: 8,
    paddingTop: 8,
    paddingBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerText: {
    color: "rgba(245,241,232,0.62)",
    fontSize: 11,
  },
  linkBtn: {
    color: "rgba(245,241,232,0.92)",
    fontSize: 11,
    opacity: 0.85,
  },
});

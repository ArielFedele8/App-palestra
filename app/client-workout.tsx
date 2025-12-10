import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MOCK_WORKOUT_DAYS } from '../data/trainingPlan';

const TODAY_WORKOUT = MOCK_WORKOUT_DAYS[0];

type ExerciseLogEntry = {
  exerciseId: string;
  sets: {
    reps: string;
    weight: string;
  }[];
};

type WorkoutLog = {
  id: string;
  date: string;
  workoutId: string;
  workoutName: string;
  log: ExerciseLogEntry[];
  feedback: {
    effort: string;
    enjoyment: string;
    timeManagement: string;
  };
};

// TODO: in futuro leggere l'email dal login dell'utente
const CURRENT_CLIENT_EMAIL = 'mario@example.com';
const STORAGE_KEY = `workout_logs_${CURRENT_CLIENT_EMAIL}`;


export default function ClientWorkoutScreen() {
  const router = useRouter();

  // Log per esercizio: per ogni serie, reps + peso
  const [log, setLog] = useState<ExerciseLogEntry[]>(() =>
    TODAY_WORKOUT.exercises.map((ex) => ({
      exerciseId: ex.id,
      sets: Array.from({ length: ex.sets }, () => ({ reps: '', weight: '' })),
    }))
  );

  // Feedback dell'allenamento
  const [feedback, setFeedback] = useState({
    effort: '',          // sforzo percepito 1–10
    enjoyment: '',       // quanto ti è piaciuta la sessione 1–10
    timeManagement: '',  // gestione del tempo 1–10
  });

  // Funzione generica per aggiornare reps o peso
  const updateSetField = (
    exerciseId: string,
    setIndex: number,
    field: 'reps' | 'weight',
    value: string
  ) => {
    setLog((prev) =>
      prev.map((entry) =>
        entry.exerciseId === exerciseId
          ? {
              ...entry,
              sets: entry.sets.map((set, i) =>
                i === setIndex ? { ...set, [field]: value } : set
              ),
            }
          : entry
      )
    );
  };

  const getExerciseLog = (exerciseId: string) =>
    log.find((entry) => entry.exerciseId === exerciseId);

  // Consideriamo "completato" se tutte le serie hanno almeno le ripetizioni compilate
  const isExerciseDone = (exerciseId: string) => {
    const entry = getExerciseLog(exerciseId);
    if (!entry) return false;
    return entry.sets.every((s) => s.reps.trim().length > 0);
  };

  const handleFinish = async () => {
    try {
      const newLog: WorkoutLog = {
        id: `${Date.now()}`, // id semplice basato sul timestamp
        date: new Date().toISOString(),
        workoutId: TODAY_WORKOUT.id,
        workoutName: TODAY_WORKOUT.name,
        log,
        feedback,
      };

      // Leggi i log esistenti
      const existing = await AsyncStorage.getItem(STORAGE_KEY);
      let logs: WorkoutLog[] = [];

      if (existing) {
        logs = JSON.parse(existing);
      }

      // Aggiungi il nuovo log in coda
      logs.push(newLog);

      // Salva di nuovo
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(logs));

      // (opzionale) Messaggio di conferma
      // Alert.alert('Allenamento salvato', 'Il tuo allenamento è stato salvato nello storico.');

      // Torna alla home cliente
      router.push('/client-home');
    } catch (error) {
      console.error('Errore nel salvataggio dell\'allenamento', error);
      Alert.alert(
        'Errore',
        'Non sono riuscito a salvare l\'allenamento. Riprova più tardi.'
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Allenamento di oggi</Text>
      <Text style={styles.subtitle}>{TODAY_WORKOUT.name}</Text>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* ESERCIZI */}
        {TODAY_WORKOUT.exercises.map((ex) => {
          const entry = getExerciseLog(ex.id);
          const done = isExerciseDone(ex.id);

          return (
            <View
              key={ex.id}
              style={[styles.exerciseBox, done && styles.exerciseBoxDone]}
            >
              <Text style={styles.exerciseName}>{ex.name}</Text>
              <Text style={styles.exerciseInfo}>
                Serie previste: {ex.sets} × {ex.minReps}-{ex.maxReps} rip.
                {ex.technique ? ` – Tecnica: ${ex.technique}` : ''}
              </Text>

              {entry?.sets.map((set, index) => (
                <View key={index} style={styles.setRow}>
                  <Text style={styles.setLabel}>Serie {index + 1}</Text>

                  <TextInput
                    style={styles.setInput}
                    keyboardType="numeric"
                    placeholder="rip."
                    value={set.reps}
                    onChangeText={(text) =>
                      updateSetField(ex.id, index, 'reps', text)
                    }
                  />

                  <TextInput
                    style={styles.setInput}
                    keyboardType="numeric"
                    placeholder="kg"
                    value={set.weight}
                    onChangeText={(text) =>
                      updateSetField(ex.id, index, 'weight', text)
                    }
                  />
                </View>
              ))}
            </View>
          );
        })}

        {/* FEEDBACK ALLENAMENTO */}
        <View style={styles.feedbackBox}>
          <Text style={styles.feedbackTitle}>Feedback allenamento (1–10)</Text>

          <View style={styles.feedbackRow}>
            <Text style={styles.feedbackLabel}>Sforzo</Text>
            <TextInput
              style={styles.feedbackInput}
              keyboardType="numeric"
              placeholder="1–10"
              value={feedback.effort}
              onChangeText={(text) =>
                setFeedback((prev) => ({ ...prev, effort: text }))
              }
            />
          </View>

          <View style={styles.feedbackRow}>
            <Text style={styles.feedbackLabel}>Gusto esercizi</Text>
            <TextInput
              style={styles.feedbackInput}
              keyboardType="numeric"
              placeholder="1–10"
              value={feedback.enjoyment}
              onChangeText={(text) =>
                setFeedback((prev) => ({ ...prev, enjoyment: text }))
              }
            />
          </View>

          <View style={styles.feedbackRow}>
            <Text style={styles.feedbackLabel}>Gestione del tempo</Text>
            <TextInput
              style={styles.feedbackInput}
              keyboardType="numeric"
              placeholder="1–10"
              value={feedback.timeManagement}
              onChangeText={(text) =>
                setFeedback((prev) => ({ ...prev, timeManagement: text }))
              }
            />
          </View>

          <Text style={styles.feedbackHint}>
            Questi valori verranno usati per grafici e insights per te e per il coach.
          </Text>
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.finishButton} onPress={handleFinish}>
        <Text style={styles.finishButtonText}>Fine allenamento</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#f9fafb',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#9ca3af',
    marginBottom: 16,
  },
  scroll: {
    flex: 1,
    marginBottom: 16,
  },
  scrollContent: {
    paddingBottom: 20,
    gap: 12,
  },
  exerciseBox: {
    backgroundColor: '#111827',
    borderRadius: 10,
    padding: 14,
  },
  exerciseBoxDone: {
    borderWidth: 1,
    borderColor: '#22c55e',
    opacity: 0.9,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 4,
  },
  exerciseInfo: {
    fontSize: 13,
    color: '#e5e7eb',
    marginBottom: 10,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  setLabel: {
    color: '#e5e7eb',
    fontSize: 13,
    width: 70,
  },
  setInput: {
    flex: 1,
    backgroundColor: '#020617',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#1f2937',
    paddingHorizontal: 10,
    paddingVertical: 6,
    color: '#f9fafb',
    fontSize: 13,
  },

  /* FEEDBACK */
  feedbackBox: {
    marginTop: 16,
    backgroundColor: '#020617',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  feedbackTitle: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  feedbackLabel: {
    color: '#e5e7eb',
    fontSize: 13,
    width: 130,
  },
  feedbackInput: {
    flex: 1,
    backgroundColor: '#111827',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#1f2937',
    paddingHorizontal: 10,
    paddingVertical: 6,
    color: '#f9fafb',
    fontSize: 13,
  },
  feedbackHint: {
    marginTop: 8,
    fontSize: 11,
    color: '#9ca3af',
  },

  finishButton: {
    backgroundColor: '#22c55e',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  finishButtonText: {
    color: '#f9fafb',
    fontSize: 15,
    fontWeight: '700',
  },
});

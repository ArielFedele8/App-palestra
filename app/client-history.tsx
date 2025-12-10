import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

// TODO: in futuro leggere l'email dal login dell'utente
const CURRENT_CLIENT_EMAIL = 'mario@example.com';
const STORAGE_KEY = `workout_logs_${CURRENT_CLIENT_EMAIL}`;

type WorkoutLog = {
  id: string;
  date: string;
  workoutId: string;
  workoutName: string;
  log: {
    exerciseId: string;
    exerciseName?: string;
    sets: {
      reps: string;
      weight: string;
    }[];
  }[];
  feedback: {
    effort: string;
    enjoyment: string;
    timeManagement: string;
  };
  coachNotes?: string;
};

export default function ClientHistoryScreen() {
  const router = useRouter();
  const [logs, setLogs] = useState<WorkoutLog[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const arr: WorkoutLog[] = JSON.parse(stored);
          // dal più recente al più vecchio
          arr.sort((a, b) => (a.date < b.date ? 1 : -1));
          setLogs(arr);
        }
      } catch (error) {
        console.error('Errore nel caricamento dello storico allenamenti', error);
      }
    };

    load();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Storico allenamenti</Text>

      {logs.length === 0 ? (
        <Text style={styles.emptyText}>
          Non hai ancora allenamenti salvati. Completa un allenamento per vederlo qui.
        </Text>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
        >
          {logs.map((log) => {
            const d = new Date(log.date);
            const dateStr = d.toLocaleDateString('it-IT', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            });

            const totalVolume = log.log.reduce((sum, ex) => {
              const exVol = ex.sets.reduce((s, st) => {
                const reps = Number(st.reps.replace(',', '.')) || 0;
                const weight = Number(st.weight.replace(',', '.')) || 0;
                return s + reps * weight;
              }, 0);
              return sum + exVol;
            }, 0);

            return (
              <View key={log.id} style={styles.workoutCard}>
                {/* intestazione */}
                <Text style={styles.workoutTitle}>{log.workoutName}</Text>
                <Text style={styles.workoutDate}>{dateStr}</Text>
                <Text style={styles.workoutVolume}>
                  Volume totale: {totalVolume.toFixed(1)} kg
                </Text>

                {/* feedback */}
                <View style={styles.feedbackRow}>
                  <View style={styles.feedbackItem}>
                    <Text style={styles.feedbackLabel}>Sforzo</Text>
                    <Text style={styles.feedbackValue}>
                      {log.feedback.effort || '-'} / 10
                    </Text>
                  </View>
                  <View style={styles.feedbackItem}>
                    <Text style={styles.feedbackLabel}>Gradimento</Text>
                    <Text style={styles.feedbackValue}>
                      {log.feedback.enjoyment || '-'} / 10
                    </Text>
                  </View>
                  <View style={styles.feedbackItem}>
                    <Text style={styles.feedbackLabel}>Gestione tempo</Text>
                    <Text style={styles.feedbackValue}>
                      {log.feedback.timeManagement || '-'} / 10
                    </Text>
                  </View>
                </View>

                {/* esercizi */}
                <View style={styles.exercisesBlock}>
                  {log.log.map((ex, idx) => {
                    const exVol = ex.sets.reduce((s, st) => {
                      const reps = Number(st.reps.replace(',', '.')) || 0;
                      const weight = Number(st.weight.replace(',', '.')) || 0;
                      return s + reps * weight;
                    }, 0);

                    return (
                      <View key={idx} style={styles.exerciseBox}>
                        <Text style={styles.exerciseName}>
                          {ex.exerciseName ?? 'Esercizio'}
                        </Text>
                        <Text style={styles.exerciseVolume}>
                          Volume: {exVol.toFixed(1)} kg
                        </Text>
                        {ex.sets.map((set, i) => (
                          <Text key={i} style={styles.exerciseSetText}>
                            Serie {i + 1}:{' '}
                            {set.reps ? `${set.reps} rip` : '- rip'}
                            {set.weight ? ` × ${set.weight} kg` : ''}
                          </Text>
                        ))}
                      </View>
                    );
                  })}
                </View>

                {/* NOTE DEL COACH VISIBILI AL CLIENTE */}
                {log.coachNotes && log.coachNotes.trim().length > 0 && (
                  <View style={styles.coachNotesBox}>
                    <Text style={styles.coachNotesTitle}>Note del coach</Text>
                    <Text style={styles.coachNotesText}>{log.coachNotes}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.push('/client-home')}
      >
        <Text style={styles.backButtonText}>Torna alla dashboard</Text>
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
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 12,
  },
  scroll: {
    flex: 1,
    marginTop: 8,
  },
  scrollContent: {
    paddingBottom: 20,
    gap: 12,
  },
  workoutCard: {
    backgroundColor: '#111827',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  workoutTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f9fafb',
  },
  workoutDate: {
    marginTop: 2,
    fontSize: 12,
    color: '#9ca3af',
  },
  workoutVolume: {
    marginTop: 4,
    fontSize: 13,
    color: '#60a5fa',
    fontWeight: '600',
  },
  feedbackRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 8,
  },
  feedbackItem: {
    flex: 1,
  },
  feedbackLabel: {
    fontSize: 11,
    color: '#9ca3af',
  },
  feedbackValue: {
    fontSize: 13,
    color: '#e5e7eb',
    fontWeight: '600',
    marginTop: 2,
  },
  exercisesBlock: {
    marginTop: 10,
    gap: 8,
  },
  exerciseBox: {
    backgroundColor: '#020617',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 2,
  },
  exerciseVolume: {
    fontSize: 12,
    color: '#60a5fa',
    marginBottom: 4,
  },
  exerciseSetText: {
    fontSize: 12,
    color: '#e5e7eb',
  },
  coachNotesBox: {
    marginTop: 10,
    backgroundColor: '#022c22',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#16a34a',
  },
  coachNotesTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#bbf7d0',
    marginBottom: 4,
  },
  coachNotesText: {
    fontSize: 12,
    color: '#dcfce7',
  },
  backButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 8,
  },
  backButtonText: {
    color: '#f9fafb',
    fontSize: 14,
    fontWeight: '600',
  },
});

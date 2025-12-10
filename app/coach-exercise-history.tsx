import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Svg, { Circle, Polyline, Text as SvgText } from 'react-native-svg';
import { MOCK_WORKOUT_DAYS } from '../data/trainingPlan';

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
};

type ExerciseOption = {
  id: string;
  name: string;
};

type ExerciseSession = {
  workoutName: string;
  date: string;
  sets: {
    reps: string;
    weight: string;
  }[];
  volumeKg: number;
};

export default function CoachExerciseHistoryScreen() {
  const router = useRouter();
  const { clientId } = useLocalSearchParams();

  const STORAGE_KEY = `workout_logs_${clientId}`;

  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(
    null
  );

  // Mappa exerciseId -> nome esercizio (dalla scheda base)
  const exerciseNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const day of MOCK_WORKOUT_DAYS) {
      for (const ex of day.exercises) {
        map.set(ex.id, ex.name);
      }
    }
    return map;
  }, []);

  // Carica log del cliente
  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed: WorkoutLog[] = JSON.parse(stored);
          parsed.sort((a, b) => (a.date < b.date ? 1 : -1));
          setLogs(parsed);
        }
      } catch (err) {
        console.error('Errore caricando log per esercizio (coach)', err);
      }
    };

    load();
  }, []);

  // Lista esercizi che compaiono almeno una volta nei log del cliente
  const exerciseOptions: ExerciseOption[] = useMemo(() => {
    const ids = new Set<string>();

    for (const log of logs) {
      for (const exLog of log.log) {
        ids.add(exLog.exerciseId);
      }
    }

    const arr: ExerciseOption[] = [];
    ids.forEach((id) => {
      const baseName = exerciseNameMap.get(id);
      // se nei log abbiamo salvato exerciseName, possiamo usarlo come fallback
      const nameFromLog =
        logs
          .flatMap((l) => l.log)
          .find((e) => e.exerciseId === id)?.exerciseName ?? undefined;

      const name = baseName ?? nameFromLog ?? id;
      arr.push({ id, name });
    });

    arr.sort((a, b) => a.name.localeCompare(b.name));
    return arr;
  }, [logs, exerciseNameMap]);

  // Sessioni per esercizio selezionato
  const selectedExerciseSessions: ExerciseSession[] = useMemo(() => {
    if (!selectedExerciseId) return [];

    const sessions: ExerciseSession[] = [];

    for (const log of logs) {
      const found = log.log.find(
        (exLog) => exLog.exerciseId === selectedExerciseId
      );
      if (found) {
        const volume = found.sets.reduce((sum, set) => {
          const reps = Number(set.reps.replace(',', '.')) || 0;
          const weight = Number(set.weight.replace(',', '.')) || 0;
          return sum + reps * weight;
        }, 0);

        sessions.push({
          workoutName: log.workoutName,
          date: log.date,
          sets: found.sets,
          volumeKg: volume,
        });
      }
    }

    return sessions;
  }, [logs, selectedExerciseId]);

  const selectedExerciseName =
    selectedExerciseId &&
    (exerciseNameMap.get(selectedExerciseId) ??
      exerciseOptions.find((e) => e.id === selectedExerciseId)?.name ??
      selectedExerciseId);

  // Dati grafico
  const chartData = useMemo(() => {
    if (!selectedExerciseSessions.length) return [];

    // ordiniamo cronologicamente: più vecchio → più recente
    const sorted = [...selectedExerciseSessions].sort((a, b) =>
      a.date < b.date ? -1 : 1
    );

    const maxVolume = sorted.reduce(
      (max, s) => (s.volumeKg > max ? s.volumeKg : max),
      0
    );
    const safeMax = maxVolume > 0 ? maxVolume : 1;

    return sorted.map((session, index) => {
      const d = new Date(session.date);
      const label = d.toLocaleDateString('it-IT', {
        day: '2-digit',
        month: '2-digit',
      });

      return {
        index,
        label,
        volumeKg: session.volumeKg,
        ratio: session.volumeKg / safeMax,
      };
    });
  }, [selectedExerciseSessions]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Storico per esercizio</Text>
      <Text style={styles.subtitle}>Cliente: {clientId}</Text>

      {logs.length === 0 ? (
        <Text style={styles.emptyText}>
          Questo cliente non ha ancora allenamenti salvati.
        </Text>
      ) : exerciseOptions.length === 0 ? (
        <Text style={styles.emptyText}>
          Non ci sono ancora esercizi registrati nei log.
        </Text>
      ) : (
        <>
          <Text style={styles.sectionTitle}>Seleziona un esercizio</Text>
          <ScrollView
            horizontal
            style={styles.exerciseScroll}
            contentContainerStyle={styles.exerciseScrollContent}
          >
            {exerciseOptions.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.exerciseChip,
                  selectedExerciseId === opt.id && styles.exerciseChipActive,
                ]}
                onPress={() =>
                  setSelectedExerciseId((prev) =>
                    prev === opt.id ? null : opt.id
                  )
                }
              >
                <Text style={styles.exerciseChipText}>{opt.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {selectedExerciseId && (
            <View style={styles.selectedInfo}>
              <Text style={styles.selectedTitle}>
                Storico: {selectedExerciseName}
              </Text>

              {/* GRAFICO A LINEE */}
              {chartData.length > 0 && (
                <View style={styles.chartContainer}>
                  <Text style={styles.chartTitle}>Volume nel tempo</Text>

                  <View style={styles.chartSvgWrapper}>
                    <Svg width="100%" height="100%" viewBox="0 0 100 100">
                      {/* linea */}
                      {chartData.length > 1 && (
                        <Polyline
                          points={chartData
                            .map((p, idx) => {
                              const x =
                                chartData.length === 1
                                  ? 50
                                  : 5 +
                                    (idx * 90) /
                                      (chartData.length - 1);
                              const y = 90 - p.ratio * 70;
                              return `${x},${y}`;
                            })
                            .join(' ')}
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="1.5"
                        />
                      )}

                      {/* pallini */}
                      {chartData.map((p, idx) => {
                        const x =
                          chartData.length === 1
                            ? 50
                            : 5 +
                              (idx * 90) /
                                (chartData.length - 1);
                        const y = 90 - p.ratio * 70;

                        return (
                          <Circle
                            key={`point-${idx}`}
                            cx={x}
                            cy={y}
                            r={2.5}
                            stroke="#1d4ed8"
                            strokeWidth={0.8}
                            fill="#60a5fa"
                          />
                        );
                      })}

                      {/* numeri volume sotto i pallini */}
                      {chartData.map((p, idx) => {
                        const x =
                          chartData.length === 1
                            ? 50
                            : 5 +
                              (idx * 90) /
                                (chartData.length - 1);
                        const y = 90 - p.ratio * 70;

                        return (
                          <SvgText
                            key={`label-${idx}`}
                            x={x}
                            y={y + 8}
                            fill="#a1a1aa"
                            fontSize="4"
                            textAnchor="middle"
                          >
                            {Math.round(p.volumeKg)}
                          </SvgText>
                        );
                      })}
                    </Svg>
                  </View>

                  {/* Etichette X */}
                  <View style={styles.chartLabelsRow}>
                    {chartData.map((p) => (
                      <View key={p.index} style={styles.chartLabelWrapper}>
                        <Text style={styles.chartLabelText}>{p.label}</Text>
                      </View>
                    ))}
                  </View>

                  <Text style={styles.chartHint}>
                    Ogni punto è una seduta (ordine cronologico). Asse Y =
                    volume totale (kg).
                  </Text>
                </View>
              )}

              {selectedExerciseSessions.length === 0 ? (
                <Text style={styles.emptyText}>
                  Nessuna seduta trovata per questo esercizio.
                </Text>
              ) : (
                <ScrollView
                  style={styles.sessionsScroll}
                  contentContainerStyle={styles.sessionsScrollContent}
                >
                  {selectedExerciseSessions.map((session, index) => {
                    const date = new Date(session.date);
                    const dateStr = date.toLocaleDateString('it-IT', {
                      year: 'numeric',
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    });

                    return (
                      <View key={index} style={styles.sessionBox}>
                        <Text style={styles.sessionHeader}>
                          {dateStr} – {session.workoutName}
                        </Text>
                        <Text style={styles.sessionVolume}>
                          Volume: {session.volumeKg.toFixed(1)} kg
                        </Text>
                        {session.sets.map((set, setIndex) => (
                          <Text key={setIndex} style={styles.sessionSetText}>
                            Serie {setIndex + 1}:{' '}
                            {set.reps ? `${set.reps} rip` : '- rip'}
                            {set.weight ? ` × ${set.weight} kg` : ''}
                          </Text>
                        ))}
                      </View>
                    );
                  })}
                </ScrollView>
              )}
            </View>
          )}
        </>
      )}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() =>
          router.push({
            pathname: '/coach-client-history',
            params: { clientId },
          })
        }
      >
        <Text style={styles.backButtonText}>Torna allo storico cliente</Text>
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f9fafb',
  },
  subtitle: {
    marginTop: 4,
    color: '#9ca3af',
    fontSize: 13,
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 8,
    marginTop: 12,
  },
  exerciseScroll: {
    maxHeight: 48,
    marginBottom: 12,
  },
  exerciseScrollContent: {
    paddingRight: 10,
    gap: 8,
  },
  exerciseChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#111827',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  exerciseChipActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#60a5fa',
  },
  exerciseChipText: {
    color: '#e5e7eb',
    fontSize: 13,
  },
  selectedInfo: {
    flex: 1,
    marginTop: 8,
  },
  selectedTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 6,
  },

  chartContainer: {
    backgroundColor: '#020617',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1f2937',
    padding: 10,
    marginBottom: 10,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 6,
  },
  chartSvgWrapper: {
    height: 160,
    marginBottom: 4,
  },
  chartLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  chartLabelWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  chartLabelText: {
    fontSize: 10,
    color: '#e5e7eb',
  },
  chartHint: {
    marginTop: 4,
    fontSize: 11,
    color: '#9ca3af',
  },

  sessionsScroll: {
    flex: 1,
  },
  sessionsScrollContent: {
    paddingBottom: 20,
    gap: 10,
  },
  sessionBox: {
    backgroundColor: '#111827',
    borderRadius: 10,
    padding: 12,
  },
  sessionHeader: {
    fontSize: 13,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 4,
  },
  sessionVolume: {
    fontSize: 12,
    color: '#e5e7eb',
    fontStyle: 'italic',
    marginBottom: 4,
  },
  sessionSetText: {
    fontSize: 12,
    color: '#e5e7eb',
    marginLeft: 6,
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

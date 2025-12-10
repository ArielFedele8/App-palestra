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

export default function CoachClientHistoryScreen() {
  const router = useRouter();
  const { clientId } = useLocalSearchParams();
  const STORAGE_KEY = `workout_logs_${clientId}`;

  const [logs, setLogs] = useState<WorkoutLog[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const arr: WorkoutLog[] = JSON.parse(stored);
          arr.sort((a, b) => (a.date < b.date ? 1 : -1)); // più recenti prima
          setLogs(arr);
        }
      } catch (err) {
        console.error('Errore caricando log cliente (coach)', err);
      }
    };

    load();
  }, []);

  // ------- INSIGHTS CALCOLATI -------

  const insights = useMemo(() => {
    if (logs.length === 0) {
      return null;
    }

    const totalWorkouts = logs.length;

    const lastDate = new Date(logs[0].date);

    // calcolo volume per sessione
    const volumes = logs.map((log) => {
      const vol = log.log.reduce((sum, ex) => {
        const exVol = ex.sets.reduce((s, st) => {
          const r = Number(st.reps.replace(',', '.')) || 0;
          const w = Number(st.weight.replace(',', '.')) || 0;
          return s + r * w;
        }, 0);
        return sum + exVol;
      }, 0);
      return vol;
    });

    const totalVolume = volumes.reduce((a, b) => a + b, 0);
    const avgVolume = totalVolume / totalWorkouts;

    const lastVolume = volumes[0] ?? 0;

    // trend ultimo volume vs media
    let volumeTrend: 'up' | 'down' | 'flat' = 'flat';
    if (avgVolume > 0) {
      const ratio = lastVolume / avgVolume;
      if (ratio > 1.1) volumeTrend = 'up';
      else if (ratio < 0.9) volumeTrend = 'down';
      else volumeTrend = 'flat';
    }

    // media feedback
    const avgEffort =
      logs.reduce(
        (sum, l) => sum + (Number(l.feedback.effort) || 0),
        0
      ) / totalWorkouts;

    const avgEnjoyment =
      logs.reduce(
        (sum, l) => sum + (Number(l.feedback.enjoyment) || 0),
        0
      ) / totalWorkouts;

    const avgTimeMgmt =
      logs.reduce(
        (sum, l) => sum + (Number(l.feedback.timeManagement) || 0),
        0
      ) / totalWorkouts;

    return {
      totalWorkouts,
      lastDate,
      avgVolume,
      lastVolume,
      volumeTrend,
      avgEffort,
      avgEnjoyment,
      avgTimeMgmt,
    };
  }, [logs]);

  const formatDate = (d: Date) =>
    d.toLocaleDateString('it-IT', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Storico cliente</Text>
      <Text style={styles.subtitle}>{clientId}</Text>

      {/* INSIGHTS */}
      {insights && (
        <View style={styles.insightsBox}>
          <Text style={styles.insightsTitle}>Insights</Text>

          <View style={styles.insightsRow}>
            <View style={styles.insightItem}>
              <Text style={styles.insightLabel}>Allenamenti</Text>
              <Text style={styles.insightValue}>
                {insights.totalWorkouts}
              </Text>
            </View>

            <View style={styles.insightItem}>
              <Text style={styles.insightLabel}>Ultimo allenamento</Text>
              <Text style={styles.insightValue}>
                {formatDate(insights.lastDate)}
              </Text>
            </View>
          </View>

          <View style={styles.insightsRow}>
            <View style={styles.insightItem}>
              <Text style={styles.insightLabel}>Volume medio</Text>
              <Text style={styles.insightValue}>
                {insights.avgVolume.toFixed(0)} kg
              </Text>
            </View>

            <View style={styles.insightItem}>
              <Text style={styles.insightLabel}>Ultimo volume</Text>
              <Text style={styles.insightValue}>
                {insights.lastVolume.toFixed(0)} kg
              </Text>
              <Text style={styles.insightTrend}>
                {insights.volumeTrend === 'up' && '↑ sopra la media'}
                {insights.volumeTrend === 'down' && '↓ sotto la media'}
                {insights.volumeTrend === 'flat' && '→ in linea con la media'}
              </Text>
            </View>
          </View>

          <View style={styles.feedbackRow}>
            <View style={styles.feedbackItem}>
              <Text style={styles.insightLabel}>Sforzo medio</Text>
              <Text style={styles.insightValue}>
                {insights.avgEffort.toFixed(1)}/10
              </Text>
            </View>
            <View style={styles.feedbackItem}>
              <Text style={styles.insightLabel}>Gradimento medio</Text>
              <Text style={styles.insightValue}>
                {insights.avgEnjoyment.toFixed(1)}/10
              </Text>
            </View>
            <View style={styles.feedbackItem}>
              <Text style={styles.insightLabel}>Gestione tempo</Text>
              <Text style={styles.insightValue}>
                {insights.avgTimeMgmt.toFixed(1)}/10
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Bottone storico per esercizio */}
      <TouchableOpacity
        style={styles.exerciseHistoryButton}
        onPress={() =>
          router.push({
            pathname: '/coach-exercise-history',
            params: { clientId },
          })
        }
      >
        <Text style={styles.exerciseHistoryText}>
          Storico per esercizio (vista coach)
        </Text>
      </TouchableOpacity>

      {/* Lista allenamenti */}
      {logs.length === 0 ? (
        <Text style={styles.empty}>
          Questo cliente non ha ancora allenamenti salvati.
        </Text>
      ) : (
        <ScrollView style={{ marginTop: 16 }}>
          {logs.map((log) => {
            const d = new Date(log.date).toLocaleString('it-IT');

            return (
              <TouchableOpacity
                key={log.id}
                style={styles.logBox}
                onPress={() =>
                  router.push({
                    pathname: '/coach-workout-detail',
                    params: { clientId, logId: log.id },
                  })
                }
              >
                <Text style={styles.logTitle}>{log.workoutName}</Text>
                <Text style={styles.logDate}>{d}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      <TouchableOpacity
        style={styles.back}
        onPress={() => router.push('/coach-home')}
      >
        <Text style={styles.backText}>Torna ai clienti</Text>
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
    color: '#f9fafb',
    fontSize: 20,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#9ca3af',
    marginTop: 4,
    fontSize: 13,
  },

  insightsBox: {
    marginTop: 14,
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  insightsTitle: {
    color: '#f9fafb',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  insightsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 8,
  },
  insightItem: {
    flex: 1,
  },
  insightLabel: {
    color: '#9ca3af',
    fontSize: 11,
  },
  insightValue: {
    color: '#e5e7eb',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  insightTrend: {
    color: '#60a5fa',
    fontSize: 11,
    marginTop: 2,
  },
  feedbackRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    gap: 8,
  },
  feedbackItem: {
    flex: 1,
  },

  exerciseHistoryButton: {
    marginTop: 14,
    backgroundColor: '#0ea5e9',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  exerciseHistoryText: {
    color: '#f9fafb',
    fontWeight: '600',
    fontSize: 14,
  },

  empty: {
    marginTop: 20,
    color: '#9ca3af',
  },
  logBox: {
    backgroundColor: '#111827',
    padding: 14,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
    marginTop: 8,
  },
  logTitle: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '600',
  },
  logDate: {
    marginTop: 4,
    color: '#9ca3af',
    fontSize: 12,
  },
  back: {
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    marginBottom: 20,
  },
  backText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
});

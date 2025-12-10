import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function CoachWorkoutDetailScreen() {
  const router = useRouter();
  const { clientId, logId } = useLocalSearchParams();
  const STORAGE_KEY = `workout_logs_${clientId}`;

  const [log, setLog] = useState<any>(null);
  const [allLogs, setAllLogs] = useState<any[]>([]);
  const [coachNotes, setCoachNotes] = useState<string>('');

  const scrollRef = useRef<ScrollView | null>(null);

  // Carica TUTTI i log del cliente e trova quello corrente
  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (!stored) return;

        const arr = JSON.parse(stored);
        setAllLogs(arr);

        const found = arr.find((l: any) => l.id === logId);
        if (found) {
          setLog(found);
          setCoachNotes(found.coachNotes ?? '');
        }
      } catch (err) {
        console.error('Errore caricando dettaglio workout (coach)', err);
      }
    };

    load();
  }, []);

  const handleSaveNotes = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (!stored) return;

      const arr = JSON.parse(stored);
      const idx = arr.findIndex((l: any) => l.id === logId);
      if (idx === -1) return;

      const updatedLog = { ...arr[idx], coachNotes };
      arr[idx] = updatedLog;

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(arr));

      setLog(updatedLog);
      setAllLogs(arr);

      Alert.alert('Note salvate', 'Le note del coach sono state aggiornate.');
    } catch (err) {
      console.error('Errore salvando le note del coach', err);
      Alert.alert('Errore', 'Impossibile salvare le note in questo momento.');
    }
  }, [STORAGE_KEY, logId, coachNotes]);

  if (!log) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Caricamento...</Text>
      </View>
    );
  }

  const dateStr = new Date(log.date).toLocaleString('it-IT');

  // Calcolo volume totale allenamento
  const totalVolume = log.log.reduce((sum: number, ex: any) => {
    const vol = ex.sets.reduce((s: number, st: any) => {
      const r = Number(st.reps);
      const w = Number(st.weight);
      return s + (r && w ? r * w : 0);
    }, 0);
    return sum + vol;
  }, 0);

  // Funzione per capire se questo esercizio è PR di volume
  const isPRForExercise = (exerciseId: string, currentVolume: number) => {
    if (!allLogs.length) return false;

    let maxEver = 0;

    for (const workout of allLogs) {
      for (const ex of workout.log || []) {
        if (ex.exerciseId === exerciseId) {
          const vol =
            ex.sets?.reduce((s: number, st: any) => {
              const r = Number(st.reps);
              const w = Number(st.weight);
              return s + (r && w ? r * w : 0);
            }, 0) ?? 0;

          if (vol > maxEver) maxEver = vol;
        }
      }
    }

    // PR se è il massimo volume di sempre per quell'esercizio
    return currentVolume > 0 && currentVolume >= maxEver;
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={80} // puoi aggiustarlo se hai header/tab diversi
    >
      <View style={styles.container}>
        <Text style={styles.title}>{log.workoutName}</Text>
        <Text style={styles.date}>{dateStr}</Text>
        <Text style={styles.clientId}>Cliente: {clientId}</Text>
        <Text style={styles.totalVolume}>Volume totale: {totalVolume} kg</Text>

        <ScrollView
          ref={scrollRef}
          style={{ marginTop: 20 }}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {log.log.map((ex: any, idx: number) => {
            const exVol = ex.sets.reduce((s: number, s2: any) => {
              const r = Number(s2.reps);
              const w = Number(s2.weight);
              return s + (r && w ? r * w : 0);
            }, 0);

            const exPercent =
              totalVolume > 0 ? ((exVol / totalVolume) * 100).toFixed(1) : '0.0';

            const exerciseId = ex.exerciseId ?? `ex-${idx}`;
            const isPR = isPRForExercise(exerciseId, exVol);

            return (
              <View
                key={idx}
                style={[styles.exerciseBox, isPR && styles.exerciseBoxPR]}
              >
                <View style={styles.exerciseHeaderRow}>
                  <Text style={styles.exerciseName}>
                    {ex.exerciseName ?? 'Esercizio'}
                  </Text>
                  {isPR && <Text style={styles.prBadge}>🔥 PR di volume</Text>}
                </View>

                <Text style={styles.exerciseVol}>
                  Volume: {exVol} kg ({exPercent}% del totale)
                </Text>

                {ex.sets.map((set: any, i: number) => (
                  <Text key={i} style={styles.seriesText}>
                    Serie {i + 1}: {set.reps || '-'} rip × {set.weight || '-'} kg
                  </Text>
                ))}
              </View>
            );
          })}

          {/* NOTE DEL COACH */}
          <View style={styles.notesBox}>
            <Text style={styles.notesTitle}>Note del coach</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Aggiungi note su questo allenamento (sensazioni, indicazioni per la prossima volta...)"
              placeholderTextColor="#64748b"
              multiline
              value={coachNotes}
              onChangeText={setCoachNotes}
              onFocus={() => {
                // quando il campo va in focus, scrolliamo in basso
                setTimeout(() => {
                  scrollRef.current?.scrollToEnd({ animated: true });
                }, 100);
              }}
            />

            <TouchableOpacity
              style={styles.saveNotesButton}
              onPress={handleSaveNotes}
            >
              <Text style={styles.saveNotesButtonText}>Salva note</Text>
            </TouchableOpacity>

            {log.coachNotes ? (
              <Text style={styles.notesSavedHint}>
                Nota già presente per questo allenamento.
              </Text>
            ) : null}
          </View>
        </ScrollView>

        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>Torna indietro</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  scrollContent: {
    paddingBottom: 24, // così c'è spazio sotto le note quando compare la tastiera
  },
  title: {
    color: '#f9fafb',
    fontSize: 20,
    fontWeight: 'bold',
  },
  date: {
    color: '#9ca3af',
    marginTop: 4,
  },
  clientId: {
    color: '#6b7280',
    marginTop: 2,
    fontSize: 12,
  },
  totalVolume: {
    color: '#3b82f6',
    marginTop: 10,
    fontSize: 14,
    fontWeight: '600',
  },
  exerciseBox: {
    backgroundColor: '#111827',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
    marginBottom: 12,
  },
  exerciseBoxPR: {
    borderColor: '#f97316',
    shadowColor: '#f97316',
    shadowOpacity: 0.5,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  exerciseHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseName: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '600',
  },
  prBadge: {
    color: '#fed7aa',
    backgroundColor: '#7c2d12',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    fontSize: 11,
    fontWeight: '700',
  },
  exerciseVol: {
    color: '#60a5fa',
    marginBottom: 6,
    marginTop: 4,
  },
  seriesText: {
    color: '#e5e7eb',
    fontSize: 13,
  },
  notesBox: {
    backgroundColor: '#0f172a',
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  notesTitle: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  notesInput: {
    minHeight: 80,
    maxHeight: 160,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1f2937',
    padding: 8,
    color: '#e5e7eb',
    fontSize: 13,
    textAlignVertical: 'top',
    backgroundColor: '#020617',
  },
  saveNotesButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  saveNotesButtonText: {
    color: '#f9fafb',
    fontWeight: '600',
    fontSize: 14,
  },
  notesSavedHint: {
    marginTop: 6,
    fontSize: 11,
    color: '#9ca3af',
  },
  back: {
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 8,
    marginVertical: 20,
  },
  backText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
});

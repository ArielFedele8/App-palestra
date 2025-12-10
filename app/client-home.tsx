import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MOCK_WORKOUT_DAYS } from '../data/trainingPlan';

export default function ClientHomeScreen() {
  const router = useRouter();

  // Per ora prendiamo sempre il Giorno 1 come "allenamento di oggi"
  const todaysWorkout = MOCK_WORKOUT_DAYS[0];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard Cliente</Text>
      <Text style={styles.text}>
        Qui vedrai la tua scheda di allenamento, il peso, le foto e i grafici.
      </Text>

      <Text style={styles.sectionTitle}>Allenamento di oggi</Text>

      <View style={styles.workoutBox}>
        <Text style={styles.workoutName}>{todaysWorkout.name}</Text>
        {todaysWorkout.description ? (
          <Text style={styles.workoutInfo}>{todaysWorkout.description}</Text>
        ) : null}
        <Text style={styles.workoutInfo}>
          Esercizi previsti: {todaysWorkout.exercises.length}
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/client-workout')}
        >
          <Text style={styles.buttonText}>Start allenamento</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.historyButton}
        onPress={() => router.push('/client-history')}
      >
        <Text style={styles.historyButtonText}>Storico allenamenti</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.exerciseHistoryButton}
        onPress={() => router.push('/client-exercise-history')}
      >
        <Text style={styles.exerciseHistoryButtonText}>Storico per esercizio</Text>
      </TouchableOpacity>

      <Text style={styles.smallText}>
        In futuro l&apos;allenamento del giorno sarà calcolato in base alla settimana e al giorno corrente.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
    paddingHorizontal: 20,
    paddingTop: 80,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f9fafb',
    marginBottom: 12,
  },
  text: {
    fontSize: 14,
    color: '#e5e7eb',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 8,
  },
  workoutBox: {
    backgroundColor: '#111827',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 4,
  },
  workoutInfo: {
    fontSize: 13,
    color: '#9ca3af',
    marginBottom: 8,
  },
  button: {
    backgroundColor: '#22c55e',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: {
    color: '#f9fafb',
    fontSize: 15,
    fontWeight: '600',
  },
  historyButton: {
    marginTop: 8,
    backgroundColor: '#3b82f6',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  historyButtonText: {
    color: '#f9fafb',
    fontSize: 14,
    fontWeight: '600',
  },
  exerciseHistoryButton: {
    marginTop: 8,
    backgroundColor: '#0ea5e9',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  exerciseHistoryButtonText: {
    color: '#f9fafb',
    fontSize: 14,
    fontWeight: '600',
  },
  smallText: {
    marginTop: 12,
    fontSize: 12,
    color: '#6b7280',
  },
});

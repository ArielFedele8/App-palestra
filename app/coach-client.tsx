import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MOCK_PROGRAM, MOCK_WORKOUT_DAYS } from '../data/trainingPlan';

export default function CoachClientDetailScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();

  const clientName =
    typeof params.name === 'string' ? params.name : 'Cliente';

  // Stato per scegliere la sezione
  const [section, setSection] = useState<'scheda' | 'foto' | 'chat' | 'insights'>('scheda');

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <Text style={styles.title}>Dettaglio cliente</Text>
      <Text style={styles.clientName}>{clientName}</Text>

      {/* SEZIONI */}
      <View style={styles.sectionTabs}>
        <TouchableOpacity
          style={[styles.tab, section === 'scheda' && styles.activeTab]}
          onPress={() => setSection('scheda')}
        >
          <Text style={styles.tabText}>📘 Scheda</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, section === 'foto' && styles.activeTab]}
          onPress={() => setSection('foto')}
        >
          <Text style={styles.tabText}>📸 Foto</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, section === 'chat' && styles.activeTab]}
          onPress={() => setSection('chat')}
        >
          <Text style={styles.tabText}>💬 Chat</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, section === 'insights' && styles.activeTab]}
          onPress={() => setSection('insights')}
        >
          <Text style={styles.tabText}>📊 Insights</Text>
        </TouchableOpacity>
      </View>

      {/* CONTENUTO DINAMICO */}
      <ScrollView style={styles.content}>
        {section === 'scheda' && <SchedaAllenamento />}
        {section === 'foto' && <Placeholder text="Foto e peso (in arrivo)" />}
        {section === 'chat' && <Placeholder text="Chat (in arrivo)" />}
        {section === 'insights' && <Placeholder text="Insights (in arrivo)" />}
      </ScrollView>

      {/* TORNA INDIETRO */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.push('/coach-home')}
      >
        <Text style={styles.backButtonText}>Torna alla lista clienti</Text>
      </TouchableOpacity>
    </View>
  );
}

/* SCHEDA ALLENAMENTO che usa i dati condivisi */
function SchedaAllenamento() {
  const program = MOCK_PROGRAM;

  return (
    <View>
      <Text style={styles.sectionTitle}>Scheda Allenamento</Text>

      {/* INFO GENERALI PROGRAMMA */}
      <View style={styles.programInfoBox}>
        <Text style={styles.programName}>{program.name}</Text>
        <Text style={styles.programText}>Obiettivo: {program.goal}</Text>
        <Text style={styles.programText}>
          Durata: {program.durationWeeks} settimane
        </Text>
        {program.deloadEvery && (
          <Text style={styles.programText}>
            Scarico ogni {program.deloadEvery} settimane
          </Text>
        )}
      </View>

      {/* GIORNI BASE */}
      <Text style={styles.sectionSubtitle}>Giorni di allenamento</Text>
      {MOCK_WORKOUT_DAYS.map((day) => (
        <View key={day.id} style={styles.exerciseBox}>
          <Text style={styles.exerciseTitle}>{day.name}</Text>
          {day.description ? (
            <Text style={styles.exerciseDescription}>{day.description}</Text>
          ) : null}

          {day.exercises.map((ex) => (
            <Text key={ex.id} style={styles.exerciseItem}>
              • {ex.name} – {ex.sets}×{ex.minReps}-{ex.maxReps} rip.
              {ex.technique ? ` (${ex.technique})` : ''}
            </Text>
          ))}
        </View>
      ))}

      {/* PROGRAMMA PER SETTIMANA */}
      <Text style={styles.sectionSubtitle}>Programma settimanale</Text>
      {program.weeks.map((week) => (
        <View key={week.weekNumber} style={styles.weekBox}>
          <Text style={styles.weekTitle}>
            Settimana {week.weekNumber}{' '}
            {week.isDeload ? '(scarico)' : ''}
          </Text>
          {week.days.map((ref) => {
            const day = MOCK_WORKOUT_DAYS.find((d) => d.id === ref.dayId);
            if (!day) return null;
            return (
              <Text key={ref.dayId} style={styles.weekDayItem}>
                • {day.name}
                {ref.notes ? ` – ${ref.notes}` : ''}
              </Text>
            );
          })}
        </View>
      ))}

      <Text style={{ color: '#9ca3af', marginTop: 12 }}>
        Questa scheda è mock. In futuro potrai modificarla per ogni cliente e salvare i dati su backend.
      </Text>
    </View>
  );
}

/* COMPONENTE GENERICO PER LE ALTRE SEZIONI (placeholder) */
function Placeholder({ text }: { text: string }) {
  return (
    <View>
      <Text style={styles.sectionTitle}>{text}</Text>
    </View>
  );
}

/* STILI */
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
  clientName: {
    fontSize: 18,
    color: '#9ca3af',
    marginBottom: 16,
  },

  /* Tabs */
  sectionTabs: {
    flexDirection: 'row',
    marginBottom: 16,
    justifyContent: 'space-between',
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#1f2937',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: '#3b82f6',
  },
  tabText: {
    color: '#f1f5f9',
    fontSize: 14,
  },

  content: {
    flex: 1,
  },

  /* Scheda */
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e5e7eb',
    marginBottom: 8,
    marginTop: 12,
  },
  programInfoBox: {
    backgroundColor: '#111827',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  programName: {
    color: '#f9fafb',
    fontWeight: '700',
    marginBottom: 4,
    fontSize: 16,
  },
  programText: {
    color: '#e5e7eb',
    fontSize: 13,
  },
  exerciseBox: {
    backgroundColor: '#111827',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  exerciseTitle: {
    color: '#f9fafb',
    fontWeight: '600',
    marginBottom: 4,
  },
  exerciseDescription: {
    color: '#9ca3af',
    marginBottom: 6,
    fontSize: 12,
  },
  exerciseItem: {
    color: '#e5e7eb',
    marginLeft: 6,
    marginBottom: 2,
  },

  /* Weeks */
  weekBox: {
    backgroundColor: '#020617',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  weekTitle: {
    color: '#f9fafb',
    fontWeight: '600',
    marginBottom: 4,
  },
  weekDayItem: {
    color: '#e5e7eb',
    marginLeft: 6,
    fontSize: 13,
  },

  /* Back Button */
  backButton: {
    marginTop: 10,
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  backButtonText: {
    color: '#f9fafb',
    fontSize: 14,
    fontWeight: '600',
  },
});

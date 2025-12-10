import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const MOCK_CLIENTS = [
  { id: '1', name: 'Mario Rossi' },
  { id: '2', name: 'Luca Bianchi' },
  { id: '3', name: 'Giulia Verdi' },
];

export default function CoachHomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard Coach</Text>
      <Text style={styles.text}>
        Qui vedrai l&apos;elenco dei tuoi clienti, le schede e gli insights.
      </Text>

      {/* ✅ BOTTONE AGGIUNGI CLIENTE */}
      <TouchableOpacity
        style={styles.addClientButton}
        onPress={() => router.push('/coach-add-client')}
      >
        <Text style={styles.addClientButtonText}>➕ Aggiungi cliente</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>I tuoi clienti</Text>

      <FlatList
        data={MOCK_CLIENTS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.clientItem}
            onPress={() =>
              router.push({
                pathname: '/coach-client',
                params: { name: item.name },
              })
            }
          >
            <Text style={styles.clientName}>{item.name}</Text>
            <Text style={styles.clientSubtitle}>Tocca per vedere il dettaglio</Text>
          </TouchableOpacity>
        )}
      />

      <Text style={styles.hint}>
        Per ora i clienti sono finti (mock). Più avanti li prenderemo dal database.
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
    marginBottom: 8,
  },
  text: {
    fontSize: 14,
    color: '#e5e7eb',
    marginBottom: 16,
  },

  addClientButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  addClientButtonText: {
    color: '#f9fafb',
    fontSize: 15,
    fontWeight: '600',
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 8,
    marginTop: 8,
  },
  listContent: {
    gap: 8,
  },
  clientItem: {
    backgroundColor: '#111827',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  clientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f9fafb',
  },
  clientSubtitle: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  hint: {
    marginTop: 16,
    fontSize: 12,
    color: '#6b7280',
  },
});

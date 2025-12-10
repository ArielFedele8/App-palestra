import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Lista finta di clienti: in futuro verrà dal backend (database)
// id = email del cliente → così coincide con il clientId usato nei log
const MOCK_CLIENTS = [
  { id: 'mario@example.com', name: 'Mario Rossi' },
  { id: 'luca@example.com', name: 'Luca Bianchi' },
  { id: 'coach@example.com', name: 'Me stesso (coach)' }, // il coach come cliente di se stesso
];

export default function CoachHomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard Coach</Text>
      <Text style={styles.text}>
        Qui vedrai l&apos;elenco dei tuoi clienti, le schede e gli insights.
      </Text>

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
                pathname: '/coach-client-history',
                params: { clientId: item.id },
              })
            }
          >
            <Text style={styles.clientName}>{item.name}</Text>
            <Text style={styles.clientSubtitle}>
              Tocca per vedere lo storico allenamenti
            </Text>
          </TouchableOpacity>
        )}
      />

      <Text style={styles.hint}>
        Per ora i clienti sono finti (mock). Più avanti li prenderemo dal database
        e useremo l&apos;email reale del login come clientId.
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

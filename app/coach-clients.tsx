import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Mock clienti (li potrai sostituire con backend)
const MOCK_CLIENTS = [
  { id: 'mario', name: 'Mario Rossi' },
  { id: 'luca', name: 'Luca Bianchi' },
  { id: 'coach', name: 'Me stesso' }, // il coach è anche cliente
];

export default function CoachClientsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>I tuoi clienti</Text>

      <ScrollView style={{ marginTop: 20 }}>
        {MOCK_CLIENTS.map((client) => (
          <TouchableOpacity
            key={client.id}
            style={styles.clientBox}
            onPress={() =>
              router.push(`/coach-client-history?clientId=${client.id}`)
            }
          >
            <Text style={styles.clientName}>{client.name}</Text>
            <Text style={styles.clientSub}>ID: {client.id}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
    fontSize: 22,
    fontWeight: 'bold',
  },
  clientBox: {
    backgroundColor: '#111827',
    padding: 16,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  clientName: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '600',
  },
  clientSub: {
    color: '#9ca3af',
    fontSize: 12,
  },
});

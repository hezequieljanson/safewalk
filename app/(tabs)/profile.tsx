import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Profile() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [savedName, setSavedName] = useState("");
  const [savedPhone, setSavedPhone] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const storedName = await AsyncStorage.getItem("name");
    const storedPhone = await AsyncStorage.getItem("phone");

    if (storedName) {
      setName(storedName);
      setSavedName(storedName);
    }

    if (storedPhone) {
      setPhone(storedPhone);
      setSavedPhone(storedPhone);
    }
  }

  async function saveData() {
    // 🔥 VALIDAÇÃO
    if (!name || !phone) {
      alert("Preencha todos os campos!");
      return;
    }

    await AsyncStorage.setItem("name", name);
    await AsyncStorage.setItem("phone", phone);

    setSavedName(name);
    setSavedPhone(phone);

    // 🔥 LIMPAR CAMPOS
    setName("");
    setPhone("");

    // 🔥 FECHAR TECLADO
    Keyboard.dismiss();

    alert("Contato salvo!");
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Contato de Emergência</Text>

        {/* MOSTRAR CONTATO SALVO */}
        {savedName && savedPhone && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Contato Atual:</Text>
            <Text>Nome: {savedName}</Text>
            <Text>Telefone: {savedPhone}</Text>
          </View>
        )}

        <TextInput
          placeholder="Nome"
          value={name}
          onChangeText={setName}
          style={styles.input}
        />

        <TextInput
          placeholder="Telefone"
          value={phone}
          onChangeText={setPhone}
          style={styles.input}
          keyboardType="phone-pad"
        />

        <TouchableOpacity style={styles.button} onPress={saveData}>
          <Text style={styles.buttonText}>Salvar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    width: "90%",
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    color: "#2563EB",
    fontWeight: "bold",
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    marginBottom: 15,
    borderRadius: 10,
    backgroundColor: "white",
  },
  button: {
    backgroundColor: "#2563EB",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  card: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    elevation: 3,
  },
  cardTitle: {
    fontWeight: "bold",
    marginBottom: 5,
  },
});

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { Accelerometer } from "expo-sensors";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

// ✅ CORREÇÃO DO TYPESCRIPT
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true, // 🔥 novo
    shouldShowList: true, // 🔥 novo
  }),
});

export default function SOS() {
  const [location, setLocation] = useState<any>(null);
  const [movement, setMovement] = useState(0);

  const lastTriggerRef = useRef(0); // 🔥 evita re-render e warning

  useEffect(() => {
    requestPermission();

    const subscription = Accelerometer.addListener((data) => {
      const totalMovement =
        Math.abs(data.x) + Math.abs(data.y) + Math.abs(data.z);

      setMovement(totalMovement);

      const now = Date.now();

      // 🚨 DETECÇÃO COM COOLDOWN
      if (totalMovement > 2.5 && now - lastTriggerRef.current > 5000) {
        lastTriggerRef.current = now;
        sendAlert();
      }
    });

    Accelerometer.setUpdateInterval(500);

    return () => subscription.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function requestPermission() {
    const { status } = await Notifications.requestPermissionsAsync();

    if (status !== "granted") {
      alert("Permissão de notificação negada!");
    }
  }

  async function sendNotification(message: string) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🚨 ALERTA SAFEWALK",
        body: message,
      },
      trigger: null,
    });
  }

  async function sendAlert() {
    let { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      alert("Permissão de localização negada!");
      return;
    }

    let loc = await Location.getCurrentPositionAsync({});
    setLocation(loc);

    const name = await AsyncStorage.getItem("name");
    const phone = await AsyncStorage.getItem("phone");

    const message = `Movimento brusco detectado!\n\nPara: ${name}\nTel: ${phone}\n\nLat: ${loc.coords.latitude}\nLong: ${loc.coords.longitude}`;

    await sendNotification(message);

    alert(`🚨 ${message}`);
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>🚨 EMERGÊNCIA</Text>

        <TouchableOpacity style={styles.button} onPress={sendAlert}>
          <Text style={styles.buttonText}>ENVIAR ALERTA</Text>
        </TouchableOpacity>

        <Text style={styles.movement}>Movimento: {movement.toFixed(2)}</Text>

        {location && (
          <View style={styles.card}>
            <Text style={styles.cardText}>Localização enviada:</Text>
            <Text>Lat: {location.coords.latitude}</Text>
            <Text>Long: {location.coords.longitude}</Text>
          </View>
        )}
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
    alignItems: "center",
    width: "100%",
  },
  title: {
    fontSize: 28,
    color: "#DC2626",
    fontWeight: "bold",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#DC2626",
    padding: 18,
    borderRadius: 12,
    width: "80%",
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  movement: {
    marginTop: 15,
    color: "#555",
  },
  card: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "white",
    borderRadius: 10,
    width: "85%",
    elevation: 3,
    alignItems: "center",
  },
  cardText: {
    marginBottom: 5,
    fontWeight: "bold",
  },
});

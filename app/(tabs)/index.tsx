import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { StyleSheet, Text } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Home() {
  const [location, setLocation] = useState<any>(null);

  useEffect(() => {
    getLocation();
  }, []);

  async function getLocation() {
    let { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      alert("Permissão negada!");
      return;
    }

    Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 2000,
        distanceInterval: 1,
      },
      (loc) => {
        setLocation(loc);
      },
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>SafeWalk</Text>

      {location ? (
        <MapView
          style={styles.map}
          region={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          }}>
          <Marker
            coordinate={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            title="Você está aqui"
          />
        </MapView>
      ) : (
        <Text style={styles.loading}>Carregando mapa...</Text>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2563EB",
    textAlign: "center",
    marginVertical: 10, // 🔥 resolve o problema
  },
  map: {
    flex: 1,
    marginHorizontal: 10,
    borderRadius: 10,
  },
  loading: {
    textAlign: "center",
    marginTop: 20,
  },
});

import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import React from "react";
import { useRouter } from "expo-router";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Logo in top-left */}
      <Image
        source={require("../assets/tup-logo.png")}
        style={styles.logo}
      />

      {/* Title */}
      <Text style={styles.title}>Q.U.I.C.K. System: Queue 
and Unified Integrated Certificate Kiosk</Text>

      {/* Circular button bottom-right */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/sessionCheck")}
      >
        <Text style={styles.fabText}>&gt;</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 60,
    height: 60,
    position: "absolute",
    top: 40,
    left: 20,
    resizeMode: "contain",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    bottom: 40,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "gray",
    justifyContent: "center",
    alignItems: "center",
  },
  fabText: {
    color: "red",
    fontSize: 30,
    fontWeight: "bold",
  },
});

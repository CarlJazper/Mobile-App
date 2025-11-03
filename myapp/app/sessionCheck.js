import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, Text, StyleSheet, Image } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";

export default function SessionCheck() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (!token) {
          router.replace("/auth/login");
          return;
        }

        const res = await axios.get("http://192.168.1.9:8000/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const user = res.data;
        console.log("✅ Logged-in user:", user);

        // Role-based redirect
        if (user.role === "student") {
          router.replace("/user/dashboard/studentDashboard");
        } else if (user.role === "alumni") {
          router.replace("/user/dashboard/alumniDashboard");
        } else if (user.role === "guest") {
          router.replace("/user/dashboard/guestDashboard");
        } else if (user.role === "admin") {
          router.replace("/user/dashboard/adminDashboard");
        } else {
          router.replace("/auth/login");
        }
      } catch (err) {
        console.log("Session check failed:", err.message);
        router.replace("/auth/login");
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  return (
    <View style={styles.container}>
      <Image source={require("../assets/tup-logo.png")} style={styles.logo} />
      <Text style={styles.text}>Checking session...</Text>
      <ActivityIndicator size="large" color="gray" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 20,
  },
  text: {
    fontSize: 16,
    color: "#555",
    marginBottom: 10,
  },
});

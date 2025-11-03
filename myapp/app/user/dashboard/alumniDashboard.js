import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AlumniDashboard() {
	const router = useRouter();

	const handleLogout = async () => {
		await AsyncStorage.removeItem("token");
		Alert.alert("Logged Out", "You have been logged out successfully.");
		router.replace("/auth/login");
	};

	return (
		<View style={styles.container}>
			<Text style={styles.title}>🎓 Alumni Dashboard</Text>
			<Text style={styles.text}>
				Welcome back, alumni! Stay connected with your batch and explore alumni
				events.
			</Text>

			<TouchableOpacity
				style={styles.button}
				onPress={() => router.push("/user/userProfile")}
			>
				<Text style={styles.buttonText}>View Profile</Text>
			</TouchableOpacity>

			<TouchableOpacity
				style={[styles.button, styles.logoutButton]}
				onPress={handleLogout}
			>
				<Text style={styles.buttonText}>Logout</Text>
			</TouchableOpacity>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#f4f6f8",
	},
	title: { fontSize: 24, fontWeight: "700", marginBottom: 10 },
	text: {
		fontSize: 16,
		color: "#555",
		textAlign: "center",
		marginHorizontal: 30,
		marginBottom: 20,
	},
	button: {
		backgroundColor: "#28a745",
		paddingVertical: 10,
		paddingHorizontal: 30,
		borderRadius: 20,
		marginVertical: 5,
	},
	logoutButton: { backgroundColor: "#dc3545" },
	buttonText: { color: "#fff", fontSize: 16 },
});

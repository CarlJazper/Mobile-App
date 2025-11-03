import React, { useEffect, useState } from "react";
import {
	View,
	Text,
	Image,
	StyleSheet,
	TouchableOpacity,
	ActivityIndicator,
	Alert,
	ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";

const API_URL = "http://192.168.1.9:8000/api/users/profile";

const UserProfile = () => {
	const router = useRouter();
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);

	const fetchProfile = async () => {
		try {
			const token = await AsyncStorage.getItem("token");
			if (!token) {
				Alert.alert("Not logged in", "Please log in first.");
				router.replace("/auth/login");
				return;
			}

			const res = await axios.get(API_URL, {
				headers: { Authorization: `Bearer ${token}` },
			});

			setUser(res.data);
		} catch (error) {
			console.error(error);
			Alert.alert("Error", "Failed to load profile.");
		} finally {
			setLoading(false);
		}
	};

	const handleLogout = () => {
		Alert.alert("Logout", "Are you sure you want to log out?", [
			{ text: "Cancel", style: "cancel" },
			{
				text: "Logout",
				style: "destructive",
				onPress: async () => {
					await AsyncStorage.removeItem("token");
					router.replace("/auth/login");
				},
			},
		]);
	};

	useEffect(() => {
		fetchProfile();
	}, []);

	if (loading) {
		return (
			<View style={styles.loader}>
				<ActivityIndicator size="large" color="#007bff" />
			</View>
		);
	}

	if (!user) return null;

	return (
		<ScrollView contentContainerStyle={styles.container}>
			<View style={styles.card}>
				<Image
					source={{
						uri:
							user.profileImage ||
							"https://cdn-icons-png.flaticon.com/512/847/847969.png",
					}}
					style={styles.avatar}
				/>
				<Text style={styles.name}>
					{user.firstName} {user.lastName}
				</Text>
				<Text style={styles.email}>{user.email}</Text>
				{user.role && <Text style={styles.role}>Role: {user.role}</Text>}

				{/* 🧾 Student Information Section */}
				{(user.studentId || user.course || user.yearLevel || user.section) && (
					<View style={styles.infoBox}>
						<Text style={styles.infoHeader}>Student Information</Text>

						{user.studentId && (
							<Text style={styles.infoText}>
								<Text style={styles.label}>Student ID: </Text>
								{user.studentId}
							</Text>
						)}
						{user.course && (
							<Text style={styles.infoText}>
								<Text style={styles.label}>Course: </Text>
								{user.course}
							</Text>
						)}
						{user.yearLevel && (
							<Text style={styles.infoText}>
								<Text style={styles.label}>Year Level: </Text>
								{user.yearLevel}
							</Text>
						)}
						{user.section && (
							<Text style={styles.infoText}>
								<Text style={styles.label}>Section: </Text>
								{user.section}
							</Text>
						)}
					</View>
				)}

				<TouchableOpacity
					style={styles.buttonPrimary}
					onPress={() => router.push("/user/editProfile")}
				>
					<Text style={styles.buttonText}>Edit Profile</Text>
				</TouchableOpacity>

				<TouchableOpacity style={styles.buttonLogout} onPress={handleLogout}>
					<Text style={styles.buttonText}>Log Out</Text>
				</TouchableOpacity>
			</View>
		</ScrollView>
	);
};

export default UserProfile;

const styles = StyleSheet.create({
	container: {
		flexGrow: 1,
		backgroundColor: "#f2f5f7",
		justifyContent: "center",
		alignItems: "center",
		padding: 20,
	},
	card: {
		width: "100%",
		backgroundColor: "#fff",
		borderRadius: 16,
		paddingVertical: 30,
		paddingHorizontal: 20,
		alignItems: "center",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.1,
		shadowRadius: 10,
		elevation: 5,
	},
	avatar: {
		width: 100,
		height: 100,
		borderRadius: 50,
		marginBottom: 15,
	},
	name: {
		fontSize: 22,
		fontWeight: "700",
		color: "#222",
	},
	email: {
		fontSize: 16,
		color: "#666",
		marginBottom: 10,
	},
	role: {
		fontSize: 16,
		color: "#444",
		marginBottom: 20,
		fontStyle: "italic",
	},
	infoBox: {
		width: "100%",
		backgroundColor: "#f8f9fa",
		borderRadius: 12,
		padding: 15,
		marginBottom: 20,
		borderWidth: 1,
		borderColor: "#ddd",
	},
	infoHeader: {
		fontSize: 18,
		fontWeight: "700",
		marginBottom: 8,
		color: "#333",
		textAlign: "center",
	},
	infoText: {
		fontSize: 16,
		marginBottom: 4,
		color: "#333",
	},
	label: {
		fontWeight: "600",
		color: "#555",
	},
	buttonPrimary: {
		backgroundColor: "#007bff",
		paddingVertical: 12,
		paddingHorizontal: 40,
		borderRadius: 30,
		marginBottom: 10,
	},
	buttonLogout: {
		backgroundColor: "#ff4d4d",
		paddingVertical: 12,
		paddingHorizontal: 40,
		borderRadius: 30,
	},
	buttonText: {
		color: "#fff",
		fontWeight: "600",
		fontSize: 16,
	},
	loader: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
	},
});

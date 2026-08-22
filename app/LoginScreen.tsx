import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Animated,
  Easing,
  ImageBackground,
} from "react-native";
import { router } from "expo-router";
import { supabase } from "../lib/supabase";
import { useTodoStore } from "../store/useTodoStore"; // ✅ Import store

// --- PALET WARNA COQUETTE ---
const COLORS = {
  sugarCookie: '#DCD3AA', 
  wildRaspberry: '#CD5782', 
  morningMist: '#C7DAD8', 
  mallowFluff: '#F0EEF3', 
};

// --- KONFIGURASI SIMBOL GLITTER ---
const PREMIUM_GLITTER = ['✧', '✦', '☆', '❋', '❃', '⟡']; 
const FALLING_COLORS = [COLORS.wildRaspberry, COLORS.sugarCookie, '#FFFFFF'];
const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

// --- KOMPONEN HUJAN GLITTER ---
const FallingGlitters = () => {
  const [particles, setParticles] = useState<Array<{
    x: Animated.Value;
    y: Animated.Value;
    rotation: Animated.Value;
    symbol: string;
    size: number;
    color: string;
    opacity: number;
  }>>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 20 }).map((_, i) => {
      const x = new Animated.Value(Math.random() * SCREEN_WIDTH);
      const y = new Animated.Value(-50 - Math.random() * 300);
      const rotation = new Animated.Value(Math.random() * 360);
      const duration = 7000 + Math.random() * 8000;
      
      const size = 18 + Math.random() * 18; 
      const color = FALLING_COLORS[Math.floor(Math.random() * FALLING_COLORS.length)];
      const opacity = 0.6 + Math.random() * 0.4;

      Animated.loop(
        Animated.sequence([
          Animated.timing(y, {
            toValue: SCREEN_HEIGHT + 100,
            duration: duration,
            useNativeDriver: true,
            easing: Easing.linear,
          }),
          Animated.timing(y, {
            toValue: -50 - Math.random() * 200,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(x, {
            toValue: Math.random() * SCREEN_WIDTH,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(rotation, {
            toValue: Math.random() * 360,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();

      return { 
        x, 
        y, 
        rotation, 
        symbol: PREMIUM_GLITTER[Math.floor(Math.random() * PREMIUM_GLITTER.length)], 
        size, 
        color,
        opacity
      };
    });

    setParticles(newParticles);
    return () => {
      newParticles.forEach(p => {
        p.x.stopAnimation();
        p.y.stopAnimation();
        p.rotation.stopAnimation();
      });
    };
  }, []);

  return (
    <View style={styles.emojiOverlay} pointerEvents="none">
      {particles.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            styles.emojiWrapper,
            {
              transform: [
                { translateX: p.x },
                { translateY: p.y },
                {
                  rotate: p.rotation.interpolate({
                    inputRange: [0, 360],
                    outputRange: ['0deg', '360deg'],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={{ fontSize: p.size, color: p.color, opacity: p.opacity }}>
            {p.symbol}
          </Text>
        </Animated.View>
      ))}
    </View>
  );
};

// =========================================================
// --- MAIN APP (LoginScreen) ---
// =========================================================
export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const loadTodos = useTodoStore((state) => state.loadTodos); // ✅ Ambil fungsi loadTodos

  const handleAuth = async () => {
    // ✅ Validasi email yang lebih baik
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !password.trim()) {
      Alert.alert("Data belum lengkap", "Email dan password wajib diisi.");
      return;
    }

    if (!emailRegex.test(email.trim())) {
      Alert.alert("Email tidak valid", "Masukkan alamat email yang benar.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Password tidak valid", "Password minimal 6 karakter.");
      return;
    }

    try {
      setLoading(true);

      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });

        if (error) throw error;

        if (data.session) {
          Alert.alert("Berhasil", "Akun berhasil dibuat.");
          // ✅ Muat todo setelah registrasi berhasil
          await loadTodos();
          router.replace("/HomeScreen"); // ✅ Redirect ke HomeScreen
        } else {
          Alert.alert(
            "Registrasi Berhasil", 
            "Silakan cek email untuk konfirmasi akun sebelum login."
          );
          setIsRegister(false);
          setPassword(""); // Bersihkan password
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          // ✅ Pesan error yang lebih ramah
          if (error.message.includes("Invalid login credentials")) {
            throw new Error("Email atau password salah. Silakan coba lagi.");
          } else if (error.message.includes("Email not confirmed")) {
            throw new Error("Email belum dikonfirmasi. Cek kotak masukmu.");
          } else {
            throw error;
          }
        }

        if (data.session) {
          // ✅ Muat todo dari Supabase setelah login berhasil
          await loadTodos();
          router.replace("/HomeScreen"); // ✅ Redirect ke HomeScreen
        }
      }
    } catch (error: any) {
      Alert.alert("Gagal", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground 
      source={require('../assets/images/bg.jpg')} 
      style={styles.mainContainer} 
      resizeMode="cover"
    >
      <View style={styles.overlayContainer}>
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          
          <View style={styles.card}>
            {/* Dekorasi Pita Coquette */}
            <View style={styles.bowContainer}>
              <Text style={styles.bowEmoji}>🎀</Text>
            </View>

            <Text style={styles.icon}>📔</Text>
            
            <Text style={styles.title}>PetalNotes</Text>
            
            <Text style={styles.subtitle}>
              {isRegister ? "Buat akun cantikmu" : "Masuk ke ruang estetikmu"}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#94A3B8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />

            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#94A3B8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!loading}
            />

            <TouchableOpacity
              style={styles.button}
              onPress={handleAuth}
              disabled={loading}
              activeOpacity={0.7}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>
                  {isRegister ? "Daftar" : "Login"}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchButton}
              onPress={() => {
                setIsRegister(!isRegister);
                setPassword(""); // Bersihkan password saat switch
              }}
              disabled={loading}
            >
              <Text style={styles.switchText}>
                {isRegister ? "Sudah punya akun? Login" : "Belum punya akun? Daftar"}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>

        <FallingGlitters />
      </View>
    </ImageBackground>
  );
}

// ===== STYLES COQUETTE DENGAN PALET WARNA PREMIUM =====
const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },

  overlayContainer: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },

  emojiOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    zIndex: 999, 
    overflow: 'hidden',
  },
  emojiWrapper: {
    position: 'absolute',
  },

  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 32, 
    padding: 28,
    alignItems: "center",
    marginHorizontal: 4,
    shadowColor: COLORS.morningMist, 
    shadowOpacity: 0.35,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
    borderWidth: 1,
    borderColor: COLORS.sugarCookie,
  },

  bowContainer: {
    position: 'absolute',
    top: -24,
    left: '50%',
    marginLeft: -24,
    width: 48,
    height: 48,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.wildRaspberry,
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1.5,
    borderColor: COLORS.wildRaspberry,
  },
  bowEmoji: {
    fontSize: 28,
  },

  icon: {
    fontSize: 36,
    marginTop: 4,
    marginBottom: 4,
  },

  title: {
    fontFamily: Platform.OS === 'ios' ? 'SnellRoundhand' : 'serif',
    fontSize: 44, 
    color: COLORS.wildRaspberry,
    textAlign: "center",
    marginBottom: 2,
    marginTop: -4,
  },

  subtitle: {
    fontFamily: Platform.OS === 'ios' ? 'System' : 'serif',
    color: "#5D5D5D",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 28,
    fontSize: 16,
  },

  input: {
    width: "100%",
    height: 54,
    borderWidth: 2,
    borderColor: COLORS.morningMist,
    borderRadius: 16,
    paddingHorizontal: 18,
    color: "#1E293B",
    backgroundColor: COLORS.mallowFluff,
    marginBottom: 16,
    fontSize: 15,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },

  button: {
    width: "100%",
    height: 54,
    backgroundColor: COLORS.wildRaspberry,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    shadowColor: COLORS.wildRaspberry,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },

  switchButton: {
    marginTop: 24,
    alignItems: "center",
  },

  switchText: {
    color: COLORS.wildRaspberry,
    fontWeight: "600",
    fontSize: 14,
  },
});
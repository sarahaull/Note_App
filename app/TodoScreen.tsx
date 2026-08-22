import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, StatusBar,
  SafeAreaView, Animated, Easing, Keyboard, TouchableWithoutFeedback, Dimensions,
  ImageBackground, Platform, 
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useTodoStore } from "../store/useTodoStore";
import { useThemeStore } from "../store/useThemeStore";
import { Todo } from "../types/todo";

const COLORS = {
  sugarCookie: "#DCD3AA", wildRaspberry: "#CD5782", morningMist: "#C7DAD8",
  mallowFluff: "#F0EEF3", softPink: "#FADADD", blush: "#F8E8EE",
  darkAccent: "#8B5A6B", ivory: "#FFF9F5", gold: "#D4AF37",
};

const SCREEN_WIDTH = Dimensions.get("window").width;
const SCREEN_HEIGHT = Dimensions.get("window").height;


const RAIN_ICONS = ["sparkles", "diamond", "flower", "heart", "star", "diamond-outline", "sparkles-outline"];
const RAIN_COLORS = [COLORS.wildRaspberry, COLORS.gold, COLORS.morningMist];

const PremiumRain = ({ isDark }: { isDark: boolean }) => {
  const styles = getStyles(isDark);
  const [drops] = useState(() =>
    Array.from({ length: 15 }, (_, i) => ({
      id: i, left: Math.random() * SCREEN_WIDTH,
      duration: 3000 + Math.random() * 4000, delay: Math.random() * 4000,
      size: 16 + Math.random() * 16, 
      icon: RAIN_ICONS[Math.floor(Math.random() * RAIN_ICONS.length)],
      color: RAIN_COLORS[Math.floor(Math.random() * RAIN_COLORS.length)],
    }))
  );

  return (
    <View style={styles.rainContainer} pointerEvents="none">
      {drops.map((drop) => <RainDrop key={drop.id} drop={drop} isDark={isDark} />)}
    </View>
  );
};

const RainDrop = ({ drop, isDark }: { drop: any; isDark: boolean }) => {
  const translateY = useRef(new Animated.Value(-100)).current;
  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT + 100, duration: drop.duration, delay: drop.delay,
        easing: Easing.linear, useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [translateY, drop.duration, drop.delay]);

  
  const opacity = isDark ? 0.4 : 0.5;

  return (
    <Animated.View style={{ position: 'absolute', left: drop.left, transform: [{ translateY }], opacity }}>
      <Ionicons name={drop.icon} size={drop.size} color={isDark ? "#F0D0D0" : drop.color} />
    </Animated.View>
  );
};


const TodoItem = ({ item, index, onToggle, onDelete, onEdit, isDark }: { item: Todo; index: number; onToggle: (id: string) => void; onDelete: (id: string) => void; onEdit: (item: Todo) => void; isDark: boolean; }) => {
  const styles = getStyles(isDark);
  const delay = Math.min(index * 80, 400);
  const slideAnim = useRef(new Animated.Value(-600)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, { toValue: 0, duration: 700, delay, useNativeDriver: true, easing: Easing.bounce }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
    ]).start();
    return () => { slideAnim.stopAnimation(); opacityAnim.stopAnimation(); };
  }, [delay, opacityAnim, slideAnim]);

  return (
    <Animated.View style={[styles.todoItemWrapper, { opacity: opacityAnim, transform: [{ translateY: slideAnim }] }]}>
      <View style={styles.todoItem}>
        <Ionicons name="sparkles" size={20} color={isDark ? "#F0D0D0" : COLORS.wildRaspberry} style={styles.ribbonIcon} />
        <TouchableOpacity style={styles.checkbox} onPress={() => onToggle(item.id)} activeOpacity={0.7}>
          <View style={[styles.checkboxInner, item.completed && styles.checkboxChecked]}>
            {item.completed && <Ionicons name="checkmark" size={16} color="#FFF" />}
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={{ flex: 1 }} onPress={() => onEdit(item)}>
          <Text style={[styles.todoText, item.completed && styles.todoTextCompleted]} numberOfLines={2}>{item.text}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => onDelete(item.id)} activeOpacity={0.7}>
          <Ionicons name="close-circle-outline" size={24} color="#E07070" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

// ============================================================
// MAIN TODO SCREEN
// ============================================================
export default function TodoScreen() {
  const router = useRouter();
  const [inputText, setInputText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  const todos = useTodoStore((state) => state.todos);
  const addTodo = useTodoStore((state) => state.addTodo);
  const updateTodo = useTodoStore((state) => state.updateTodo);
  const toggleTodo = useTodoStore((state) => state.toggleTodo);
  const removeTodo = useTodoStore((state) => state.removeTodo);
  const clearCompleted = useTodoStore((state) => state.clearCompleted);
  const remainingTodos = useTodoStore((state) => state.remainingTodos);

  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const isDark = theme === "dark";
  const styles = getStyles(isDark);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const remaining = remainingTodos();
  const completedCount = todos.length - remaining;

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const handleSubmit = async () => {
    const text = inputText.trim();
    if (!text) return;
    try {
      if (editingId) { await updateTodo(editingId, text); setEditingId(null); }
      else { await addTodo(text); }
      setInputText("");
      Keyboard.dismiss();
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]).start();
    } catch (error) { console.error("Gagal memproses todo:", error); }
  };

  const handleEdit = (item: Todo) => { setEditingId(item.id); setInputText(item.text); };

  const renderItem = ({ item, index }: { item: Todo; index: number }) => (
    <TodoItem item={item} index={index} onToggle={toggleTodo} onDelete={removeTodo} onEdit={handleEdit} isDark={isDark} />
  );

  return (
    <ImageBackground 
      source={require('../assets/images/yuki.jpg')} 
      style={styles.container}
      imageStyle={styles.bgImage} 
    >
      
      <View style={isDark ? styles.darkOverlay : styles.lightOverlay} />
      
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView style={styles.safeArea}>
          <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

          {/* HUJAN ICON PREMIUM */}
          <PremiumRain isDark={isDark} />

          {/* HEADER RAPI dengan background transparan */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
              <Ionicons name="chevron-back" size={32} color={isDark ? "#F0D0D0" : COLORS.wildRaspberry} />
            </TouchableOpacity>

            <View style={styles.headerCenter}>
              <Text style={styles.greetingText}>Hi, User! 👋</Text>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Ionicons name="sparkles" size={20} color={isDark ? "#F0D0D0" : COLORS.wildRaspberry} style={{ marginRight: 6 }} />
                <Text style={styles.headerTitle}>Todo List</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.themeButton} onPress={toggleTheme} activeOpacity={0.8}>
              <Ionicons name={isDark ? "sunny" : "moon"} size={20} color={isDark ? "#F0D0D0" : COLORS.wildRaspberry} />
            </TouchableOpacity>
          </View>

          {/* INPUT */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Ionicons name="pencil" size={18} color={COLORS.wildRaspberry} style={{ marginRight: 8 }} />
              <TextInput style={styles.input} placeholder={editingId ? "Edit tugas cantikmu..." : "Tulis tugas cantikmu..."} placeholderTextColor={isDark ? "#8A7A8A" : "#B8A0A8"} value={inputText} onChangeText={setInputText} onSubmitEditing={handleSubmit} returnKeyType="done" autoCapitalize="sentences" />
            </View>
            <TouchableOpacity style={[styles.addButton, editingId && styles.updateButton]} onPress={handleSubmit} activeOpacity={0.8}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name={editingId ? "create" : "diamond"} size={16} color="#FFF" style={{ marginRight: 4 }} />
                <Text style={styles.addButtonText}>{editingId ? "Update" : "Tambah"}</Text>
              </View>
            </TouchableOpacity>
          </View>

        
          <View style={styles.filterContainer}>
            <View style={styles.filterGroup}>
              {(['all', 'active', 'completed'] as const).map((f) => (
                <TouchableOpacity key={f} style={[styles.filterBtn, filter === f && styles.filterBtnActive]} onPress={() => setFilter(f)}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name={f === 'all' ? "list" : f === 'active' ? "time" : "checkmark-done"} size={14} color={filter === f ? "#FFF" : isDark ? "#B0A0B0" : "#7A5A6A"} style={{ marginRight: 4 }} />
                    <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f === 'all' ? 'Semua' : f === 'active' ? 'Aktif' : 'Selesai'}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
            {completedCount > 0 && (
              <TouchableOpacity onPress={() => clearCompleted().catch(console.error)} style={styles.clearButton}>
                <Ionicons name="trash-outline" size={14} color="#E07070" style={{ marginRight: 4 }} />
                <Text style={styles.clearText}>Hapus</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* STATISTIK */}
          <View style={styles.statsContainer}>
            <Text style={styles.statsText}>
              <Ionicons name="diamond" size={14} color={COLORS.wildRaspberry} /> Tersisa <Text style={styles.statsHighlight}>{remaining}</Text> dari {todos.length}
            </Text>
            <Text style={styles.statsText}>Selesai: {completedCount}</Text>
            <Animated.View style={{ opacity: fadeAnim }}>
              <Text style={styles.statsSuccess}>{editingId ? "Diupdate!" : "Ditambahkan!"}</Text>
            </Animated.View>
          </View>

          {/* LIST */}
          <FlatList data={filteredTodos} renderItem={renderItem} keyExtractor={(item) => item.id} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="flower-outline" size={64} color={isDark ? "#8A7A8A" : "#B8A0A8"} />
                <Text style={styles.emptyTitle}>{filter === 'completed' ? 'Belum ada yang selesai' : 'Belum ada todo'}</Text>
                <Text style={styles.emptySubtext}>Tambahkan tugas estetikmu sekarang</Text>
              </View>
            }
          />
        </SafeAreaView>
      </TouchableWithoutFeedback>
    </ImageBackground>
  );
}

// ============================================================
// STYLES
// ============================================================
const getStyles = (isDark: boolean) => StyleSheet.create({
  container: { flex: 1 },
  
  // Biar background nggak crop aneh
  bgImage: {
    resizeMode: 'cover', 
  },
  
  darkOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(26, 20, 32, 0.6)' },
  lightOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255, 249, 245, 0.6)' },
  
  safeArea: { flex: 1, backgroundColor: 'transparent' },

  rainContainer: { ...StyleSheet.absoluteFillObject, zIndex: 0, overflow: 'hidden' },

  
header: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",

  paddingHorizontal: 16,
  paddingTop: 12,
  paddingBottom: 16,

  borderBottomWidth: 2,
  borderBottomColor: isDark
    ? "#3A2A3A"
    : COLORS.sugarCookie,

  backgroundColor: isDark
    ? "#2A1F2A"
    : COLORS.blush,

  zIndex: 1,
},
  backButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1, alignItems: "center", justifyContent: "center" },
  greetingText: { fontSize: 14, color: isDark ? "#B0A0B0" : "#7A5A6A", fontWeight: "500", marginBottom: 2 },
  headerTitle: { fontSize: 24, color: isDark ? "#F0D0D0" : COLORS.wildRaspberry, letterSpacing: 1, fontWeight: "600" },
  themeButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: isDark ? "#3A2A3A" : "#F0E0E0", justifyContent: "center", alignItems: "center" },

  inputContainer: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 16, alignItems: "center", gap: 10, zIndex: 1 },
  inputWrapper: { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: isDark ? "#2A1F2A" : "#FFFFFF", borderRadius: 24, borderWidth: 2, borderColor: isDark ? "#4A3A4A" : COLORS.sugarCookie, paddingHorizontal: 14, height: 52 },
  input: { flex: 1, height: 50, fontSize: 16, color: isDark ? "#F0E0E0" : "#4A2A3A" },
  addButton: { height: 52, paddingHorizontal: 16, backgroundColor: COLORS.wildRaspberry, borderRadius: 24, justifyContent: "center", alignItems: "center", elevation: 4, borderWidth: 1, borderColor: COLORS.sugarCookie },
  updateButton: { backgroundColor: COLORS.darkAccent },
  addButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "600", letterSpacing: 0.5 },

  filterContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 8, zIndex: 1 },
  filterGroup: { flexDirection: 'row', backgroundColor: isDark ? '#2A1F2A' : '#F0EEF3', padding: 4, borderRadius: 20 },
  filterBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16 },
  filterBtnActive: { backgroundColor: COLORS.wildRaspberry },
  filterText: { fontSize: 13, color: isDark ? '#B0A0B0' : '#7A5A6A', fontWeight: '500' },
  filterTextActive: { color: '#FFFFFF', fontWeight: '700' },
  clearButton: { flexDirection: 'row', alignItems: 'center', padding: 8 },
  clearText: { fontSize: 13, color: '#E07070', fontWeight: '600' },

  statsContainer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingBottom: 8, zIndex: 1 },
  statsText: { fontSize: 14, color: isDark ? "#B0A0B0" : "#7A5A6A", fontWeight: "400" },
  statsHighlight: { color: COLORS.wildRaspberry, fontWeight: "700", fontSize: 17 },
  statsSuccess: { fontSize: 13, color: "#5A8A5A", fontWeight: "500" },

  listContent: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 30, flexGrow: 1, zIndex: 1 },
  todoItemWrapper: { marginBottom: 12 },
  todoItem: { flexDirection: "row", alignItems: "center", backgroundColor: isDark ? "#2A1F2A" : "#FFFFFF", borderRadius: 20, padding: 14, paddingRight: 10, elevation: 3, borderWidth: 1.5, borderColor: isDark ? "#4A3A4A" : COLORS.sugarCookie },
  ribbonIcon: { marginRight: 8 },
  checkbox: { marginRight: 12 },
  checkboxInner: { width: 26, height: 26, borderRadius: 8, borderWidth: 2.5, borderColor: COLORS.wildRaspberry, justifyContent: "center", alignItems: "center", backgroundColor: isDark ? "#352735" : "#FFF9F5" },
  checkboxChecked: { backgroundColor: COLORS.wildRaspberry, borderColor: COLORS.wildRaspberry },
  todoText: { flex: 1, fontSize: 16, color: isDark ? "#F0E0E0" : "#3A2A3A", lineHeight: 22 },
  todoTextCompleted: { textDecorationLine: "line-through", color: "#B0A0B0", fontStyle: "italic" },
  deleteButton: { padding: 8, marginLeft: 4, borderRadius: 8 },

  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 80 },
  emptyTitle: { fontSize: 22, fontWeight: "500", color: isDark ? "#D0C0D0" : "#5A3A4A", marginBottom: 6 },
  emptySubtext: { fontSize: 16, color: isDark ? "#8A7A8A" : "#B0A0A8", textAlign: "center" },
});
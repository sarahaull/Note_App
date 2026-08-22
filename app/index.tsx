import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../lib/supabase';
import { useTodoStore } from '../store/useTodoStore'; 

export default function Index() {
  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        
        await useTodoStore.getState().loadTodos();
        router.replace('/HomeScreen');
      } else {
        router.replace('/LoginScreen');
      }
    };
    checkSession();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#CD5782" />
    </View>
  );
}
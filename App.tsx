import React, {useState, useEffect, useRef} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
  Modal,
  Dimensions,
  Animated,
  Platform,
  Vibration,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PushNotification from 'react-native-push-notification';
import PushNotificationIOS from '@react-native-community/push-notification-ios';
import ConfettiCannon from 'react-native-confetti-cannon';
import LinearGradient from 'react-native-linear-gradient';

const {width, height} = Dimensions.get('window');

// ========== ASTROPET THEME COLORS ==========
const C = {
  bg: '#0B0B2A',
  bgGradientEnd: '#1A1A4A',
  card: 'rgba(30, 30, 58, 0.95)',
  card2: 'rgba(42, 42, 74, 0.9)',
  primary: '#00FFC6',
  accent: '#FF6B6B',
  purple: '#B84CFF',
  blue: '#4A9EFF',
  red: '#FF4444',
  yellow: '#FFD700',
  green: '#00E676',
  text: '#FFFFFF',
  textSec: '#B8B8D0',
  textHint: '#7A7A9E',
  divider: '#333355',
};

// Pet stages
const PET_STAGES = {
  0: {name: '🥚 Space Egg', emoji: '🥚', description: 'Hatching soon...', bgHint: '#2A1A3A'},
  1: {name: '🐣 Starlings', emoji: '🐣', description: 'Baby alien pet', bgHint: '#1E2A3A'},
  2: {name: '🪸 Astro Sprout', emoji: '🪸', description: 'Growing!', bgHint: '#1E3A2A'},
  3: {name: '🛸 Astropet', emoji: '🛸', description: 'Flying high', bgHint: '#2A1A3A'},
  4: {name: '🚀 Star Rider', emoji: '🚀', description: 'Legendary!', bgHint: '#3A1A4A'},
};

// Daily missions
const DAILY_MISSIONS = [
  {id: 'water_4', title: '💧 Hydration Start', goal: 4, type: 'water', reward: 10, emoji: '💧'},
  {id: 'water_8', title: '💧 Hydration Hero', goal: 8, type: 'water', reward: 20, emoji: '🏆'},
  {id: 'steps_5000', title: '👟 Half Way', goal: 5000, type: 'steps', reward: 15, emoji: '👟'},
  {id: 'steps_10000', title: '👟 Step Master', goal: 10000, type: 'steps', reward: 30, emoji: '🏅'},
  {id: 'calories_300', title: '🔥 Calorie Burner', goal: 300, type: 'calories', reward: 15, emoji: '🔥'},
  {id: 'calories_500', title: '🔥 Calorie Crusher', goal: 500, type: 'calories', reward: 25, emoji: '💪'},
  {id: 'workout_1', title: '💪 Daily Workout', goal: 1, type: 'workout_count', reward: 20, emoji: '🎯'},
  {id: 'minutes_30', title: '⏱️ Active Half Hour', goal: 30, type: 'minutes', reward: 15, emoji: '⚡'},
];

const WORKOUT_TYPES = [
  {label: '🏃 Running', value: 'Running'},
  {label: '🚶 Walking', value: 'Walking'},
  {label: '🚴 Cycling', value: 'Cycling'},
  {label: '🏊 Swimming', value: 'Swimming'},
  {label: '🏋️ Gym / Weight Training', value: 'Gym'},
  {label: '🧘 Yoga', value: 'Yoga'},
  {label: '⚡ HIIT', value: 'HIIT'},
  {label: '💪 Other', value: 'Other'},
];

// AI WORKOUT PLANS
const WORKOUT_PLANS: any = {
  'Weight Loss': {
    Monday: [{exercise: '🏃 Running', sets: '-', reps: '30 mins', rest: '5 min'},{exercise: '🦵 Squats', sets: '3', reps: '20 reps', rest: '60 sec'}],
    Tuesday: [{exercise: '🚴 Cycling', sets: '-', reps: '25 mins', rest: '5 min'},{exercise: '💪 Push-ups', sets: '3', reps: '15 reps', rest: '60 sec'}],
    Wednesday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
    Thursday: [{exercise: '⚡ HIIT', sets: '-', reps: '20 mins', rest: '5 min'}],
    Friday: [{exercise: '🏃 Running', sets: '-', reps: '35 mins', rest: '5 min'}],
    Saturday: [{exercise: '🚶 Brisk Walk', sets: '-', reps: '45 mins', rest: '-'}],
    Sunday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
  },
  'Muscle Gain': {
    Monday: [{exercise: '🏋️ Bench Press', sets: '4', reps: '10 reps', rest: '90 sec'}],
    Tuesday: [{exercise: '🏋️ Squats', sets: '4', reps: '8 reps', rest: '2 min'}],
    Wednesday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
    Thursday: [{exercise: '🏋️ Deadlifts', sets: '4', reps: '6 reps', rest: '2 min'}],
    Friday: [{exercise: '🏋️ Shoulder Press', sets: '4', reps: '10 reps', rest: '90 sec'}],
    Saturday: [{exercise: '🏃 Light Cardio', sets: '-', reps: '20 mins', rest: '-'}],
    Sunday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
  },
  'Improve Stamina': {
    Monday: [{exercise: '🏃 Running', sets: '-', reps: '40 mins', rest: '5 min'}],
    Tuesday: [{exercise: '🚴 Cycling', sets: '-', reps: '45 mins', rest: '5 min'}],
    Wednesday: [{exercise: '😴 Active Rest', sets: '-', reps: '30 min walk', rest: '-'}],
    Thursday: [{exercise: '⚡ HIIT Circuit', sets: '4', reps: '30 sec on/15 off', rest: '1 min'}],
    Friday: [{exercise: '🏃 Long Run', sets: '-', reps: '50 mins', rest: '5 min'}],
    Saturday: [{exercise: '🏊 Swimming', sets: '-', reps: '30 mins', rest: '5 min'}],
    Sunday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
  },
  'Stay Fit': {
    Monday: [{exercise: '🏃 Morning Jog', sets: '-', reps: '25 mins', rest: '5 min'}],
    Tuesday: [{exercise: '🧘 Yoga', sets: '-', reps: '30 mins', rest: '-'}],
    Wednesday: [{exercise: '🚴 Cycling', sets: '-', reps: '30 mins', rest: '5 min'}],
    Thursday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
    Friday: [{exercise: '🏃 Running', sets: '-', reps: '30 mins', rest: '5 min'}],
    Saturday: [{exercise: '🚶 Long Walk', sets: '-', reps: '45 mins', rest: '-'}],
    Sunday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
  },
};

const ACHIEVEMENTS_LIST: Achievement[] = [
  {id: 'first_workout', title: 'First Step!', desc: 'Log your first workout', emoji: '🎯', unlocked: false},
  {id: 'streak_3', title: '3 Day Streak', desc: 'Work out 3 days in a row', emoji: '🔥', unlocked: false},
  {id: 'streak_7', title: 'Week Warrior', desc: 'Work out 7 days in a row', emoji: '⚡', unlocked: false},
  {id: 'steps_5k', title: 'Half Way!', desc: 'Walk 5,000 steps in a day', emoji: '👟', unlocked: false},
  {id: 'steps_10k', title: 'Step Master', desc: 'Walk 10,000 steps in a day', emoji: '🏆', unlocked: false},
  {id: 'workouts_5', title: 'Getting Started', desc: 'Complete 5 total workouts', emoji: '💪', unlocked: false},
  {id: 'workouts_10', title: 'Consistent!', desc: 'Complete 10 total workouts', emoji: '🌟', unlocked: false},
  {id: 'workouts_25', title: 'Dedicated!', desc: 'Complete 25 total workouts', emoji: '🎖️', unlocked: false},
  {id: 'calories_500', title: 'Calorie Crusher', desc: 'Burn 500+ calories in a day', emoji: '🔥', unlocked: false},
  {id: 'water_8', title: 'Hydration Hero', desc: 'Drink 8 glasses of water', emoji: '💧', unlocked: false},
  {id: 'bmi_check', title: 'Know Yourself', desc: 'Check your BMI', emoji: '⚖️', unlocked: false},
  {id: 'early_bird', title: 'Early Bird', desc: 'Log a workout before 8 AM', emoji: '🌅', unlocked: false},
];

interface Workout {
  id: string;
  type: string;
  duration: number;
  calories: number;
  steps: number;
  notes: string;
  date: string;
  time: string;
}

interface Achievement {
  id: string;
  title: string;
  desc: string;
  emoji: string;
  unlocked: boolean;
  unlockedDate?: string;
}

interface MissionProgress {
  [key: string]: boolean;
}

const getEmoji = (type: string) => {
  const found = WORKOUT_TYPES.find(w => w.value === type);
  return found ? found.label.split(' ')[0] : '💪';
};

const getTodayDate = () => new Date().toISOString().split('T')[0];
const getTime = () => new Date().toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'});
const getDayName = (): string => new Date().toLocaleDateString('en-US', {weekday: 'long'});

// BMI Functions
const calculateBMI = (weightKg: number, heightCm: number) => {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
};

const getBMICategory = (bmi: number) => {
  if (bmi < 18.5) return {label: 'Underweight', color: C.blue, emoji: '📉'};
  if (bmi < 25) return {label: 'Normal Weight', color: C.green, emoji: '✅'};
  if (bmi < 30) return {label: 'Overweight', color: C.yellow, emoji: '⚠️'};
  return {label: 'Obese', color: C.red, emoji: '🚨'};
};

const getDietPlan = (bmi: number, gender: string) => {
  if (bmi < 18.5) return {title: '🍽️ Weight Gain Diet Plan', calories: gender === 'Male' ? '2800-3200' : '2200-2600', meals: [{time: 'Breakfast', items: 'Eggs, Toast, Banana'}], tips: ['Eat every 3-4 hours'], exercise: 'Weight training'};
  if (bmi < 25) return {title: '✅ Weight Maintenance', calories: gender === 'Male' ? '2200-2600' : '1800-2200', meals: [{time: 'Breakfast', items: 'Oats, Eggs'}], tips: ['Balanced diet'], exercise: 'Mix cardio and strength'};
  if (bmi < 30) return {title: '⚠️ Weight Loss', calories: gender === 'Male' ? '1800-2200' : '1500-1800', meals: [{time: 'Breakfast', items: 'Egg whites, Oats'}], tips: ['Calorie deficit'], exercise: 'Daily cardio'};
  return {title: '🚨 Obesity Management', calories: gender === 'Male' ? '1500-1800' : '1200-1500', meals: [{time: 'Breakfast', items: 'Vegetable omelette'}], tips: ['Consult doctor'], exercise: 'Start walking'};
};

// Progress Bar
const ProgressBar = ({progress, color}: {progress: number; color: string}) => (
  <View style={styles.progressBg}>
    <View style={[styles.progressFill, {width: `${Math.min(progress * 100, 100)}%`, backgroundColor: color}]} />
  </View>
);

// ========== MAIN APP ==========
export default function App() {
  const [screen, setScreen] = useState<'dashboard' | 'add' | 'history' | 'steps' | 'bmi' | 'workout' | 'water' | 'achievements'>('dashboard');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [steps, setSteps] = useState(0);
  const [stepsInput, setStepsInput] = useState('');
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [achievements, setAchievements] = useState<Achievement[]>(ACHIEVEMENTS_LIST);
  const [newAchievement, setNewAchievement] = useState<Achievement | null>(null);
  const [missionProgress, setMissionProgress] = useState<MissionProgress>({});
  const [showConfetti, setShowConfetti] = useState(false);
  const [petStage, setPetStage] = useState(0);
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const petBounce = useRef(new Animated.Value(0)).current;
  const [petMessage, setPetMessage] = useState('👋 Hey Commander!');
  const confettiRef = useRef<any>(null);

  // Add Workout state
  const [selectedType, setSelectedType] = useState('Running');
  const [duration, setDuration] = useState('');
  const [calories, setCalories] = useState('');
  const [workoutSteps, setWorkoutSteps] = useState('');
  const [notes, setNotes] = useState('');
  const [showTypePicker, setShowTypePicker] = useState(false);

  // BMI
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [bmiResult, setBmiResult] = useState<any>(null);
  const [selectedGoal, setSelectedGoal] = useState('');

  const today = getTodayDate();
  const todayWorkouts = workouts.filter(w => w.date === today);
  const todayCalories = todayWorkouts.reduce((sum, w) => sum + w.calories, 0);
  const todayDuration = todayWorkouts.reduce((sum, w) => sum + w.duration, 0);
  const weeklyWorkouts = workouts.filter(w => {
    const d = new Date(w.date);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return d >= weekAgo;
  });
  const weeklyCalories = weeklyWorkouts.reduce((sum, w) => sum + w.calories, 0);
  const weeklyMinutes = weeklyWorkouts.reduce((sum, w) => sum + w.duration, 0);

  const notificationChannelId = 'fitness-reminders';

  useEffect(() => {
    configureNotifications();
    loadData();
    startPetAnimation();
  }, []);

  useEffect(() => {
    const totalWorkouts = workouts.length;
    let stage = 0;
    if (totalWorkouts >= 30) stage = 4;
    else if (totalWorkouts >= 15) stage = 3;
    else if (totalWorkouts >= 8) stage = 2;
    else if (totalWorkouts >= 3) stage = 1;
    setPetStage(stage);
    triggerPetBounce();
  }, [workouts]);

  useEffect(() => {
    checkMissions();
  }, [steps, waterGlasses, workouts]);

  const startPetAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(petBounce, {toValue: -5, duration: 1000, useNativeDriver: true}),
        Animated.timing(petBounce, {toValue: 0, duration: 1000, useNativeDriver: true}),
      ])
    ).start();
  };

  const triggerPetBounce = () => {
    Animated.sequence([
      Animated.timing(petBounce, {toValue: -15, duration: 150, useNativeDriver: true}),
      Animated.timing(petBounce, {toValue: 0, duration: 150, useNativeDriver: true}),
    ]).start();
  };

  const showPetMessage = (msg: string) => {
    setPetMessage(msg);
    setTimeout(() => setPetMessage('👋 Hey Commander!'), 3000);
  };

  const triggerConfetti = () => {
    setShowConfetti(true);
    Vibration.vibrate(200);
    setTimeout(() => setShowConfetti(false), 3000);
  };

  const checkMissions = async () => {
    const newProgress = {...missionProgress};
    let missionCompleted = false;

    for (const mission of DAILY_MISSIONS) {
      if (newProgress[`${mission.id}_${getTodayDate()}`]) continue;
      
      let achieved = false;
      switch (mission.type) {
        case 'water': achieved = waterGlasses >= mission.goal; break;
        case 'steps': achieved = steps >= mission.goal; break;
        case 'calories': achieved = todayCalories >= mission.goal; break;
        case 'workout_count': achieved = todayWorkouts.length >= mission.goal; break;
        case 'minutes': achieved = todayDuration >= mission.goal; break;
      }
      
      if (achieved) {
        newProgress[`${mission.id}_${getTodayDate()}`] = true;
        missionCompleted = true;
        showPetMessage(`🎉 Mission Complete! +${mission.reward} XP`);
        triggerConfetti();
        await AsyncStorage.setItem('mission_progress', JSON.stringify(newProgress));
      }
    }
    
    setMissionProgress(newProgress);
    if (missionCompleted) {
      // Add XP to pet (extra bounce)
      triggerPetBounce();
    }
  };

  const configureNotifications = () => {
    PushNotification.configure({
      onNotification: function(notification: any) {
        if (Platform.OS === 'ios') notification.finish(PushNotificationIOS.FetchResult.NoData);
      },
      requestPermissions: Platform.OS === 'ios',
    });
    PushNotification.createChannel({channelId: notificationChannelId, channelName: 'Astropet Reminders', importance: 4, vibrate: true}, () => {});
  };

  const enableNotifications = async () => {
    PushNotification.cancelAllLocalNotifications();
    const now = new Date();
    const morning = new Date(); morning.setHours(9, 0, 0, 0);
    const evening = new Date(); evening.setHours(18, 0, 0, 0);
    if (morning <= now) morning.setDate(morning.getDate() + 1);
    if (evening <= now) evening.setDate(evening.getDate() + 1);
    
    PushNotification.localNotificationSchedule({channelId: notificationChannelId, message: '🚀 Astropet says: Time to drink water and fuel up!', date: morning, repeatType: 'day'});
    PushNotification.localNotificationSchedule({channelId: notificationChannelId, message: '🛸 Astropet says: Time to move and log a workout!', date: evening, repeatType: 'day'});
    setNotificationsEnabled(true);
    await AsyncStorage.setItem('notifications_enabled', 'true');
    showPetMessage('🔔 Reminders ON!');
  };

  const disableNotifications = async () => {
    PushNotification.cancelAllLocalNotifications();
    setNotificationsEnabled(false);
    await AsyncStorage.setItem('notifications_enabled', 'false');
    showPetMessage('🔕 Reminders OFF');
  };

  const loadData = async () => {
    try {
      const w = await AsyncStorage.getItem('workouts');
      const s = await AsyncStorage.getItem(`steps_${getTodayDate()}`);
      const water = await AsyncStorage.getItem(`water_${getTodayDate()}`);
      const ach = await AsyncStorage.getItem('achievements');
      const missions = await AsyncStorage.getItem('mission_progress');
      const notifications = await AsyncStorage.getItem('notifications_enabled');
      if (w) setWorkouts(JSON.parse(w));
      if (s) setSteps(parseInt(s));
      if (water) setWaterGlasses(parseInt(water));
      if (ach) setAchievements(JSON.parse(ach));
      if (missions) setMissionProgress(JSON.parse(missions));
      if (notifications === 'true') { setNotificationsEnabled(true); enableNotifications(); }
    } catch (e) {}
  };

  const saveWorkouts = async (data: Workout[]) => await AsyncStorage.setItem('workouts', JSON.stringify(data));
  const saveAchievements = async (data: Achievement[]) => await AsyncStorage.setItem('achievements', JSON.stringify(data));

  const unlockAchievement = async (id: string, currentAchievements: Achievement[]) => {
    const ach = currentAchievements.find(a => a.id === id);
    if (ach && !ach.unlocked) {
      const updated = currentAchievements.map(a => a.id === id ? {...a, unlocked: true, unlockedDate: getTodayDate()} : a);
      setAchievements(updated);
      await saveAchievements(updated);
      setNewAchievement({...ach, unlocked: true});
      showPetMessage(`🎉 Unlocked: ${ach.title}!`);
      triggerConfetti();
      Animated.sequence([
        Animated.timing(fadeAnim, {toValue: 1, duration: 500, useNativeDriver: true}),
        Animated.delay(2500),
        Animated.timing(fadeAnim, {toValue: 0, duration: 500, useNativeDriver: true}),
      ]).start(() => setNewAchievement(null));
    }
  };

  const checkAchievements = async (updatedWorkouts: Workout[], updatedSteps: number, updatedWater: number, currentAch: Achievement[]) => {
    if (updatedWorkouts.length >= 1) await unlockAchievement('first_workout', currentAch);
    if (updatedWorkouts.length >= 5) await unlockAchievement('workouts_5', currentAch);
    if (updatedWorkouts.length >= 10) await unlockAchievement('workouts_10', currentAch);
    if (updatedWorkouts.length >= 25) await unlockAchievement('workouts_25', currentAch);
    if (updatedSteps >= 5000) await unlockAchievement('steps_5k', currentAch);
    if (updatedSteps >= 10000) await unlockAchievement('steps_10k', currentAch);
    if (updatedWater >= 8) await unlockAchievement('water_8', currentAch);
    if (todayCalories >= 500) await unlockAchievement('calories_500', currentAch);
    const streak = getStreak(updatedWorkouts);
    if (streak >= 3) await unlockAchievement('streak_3', currentAch);
    if (streak >= 7) await unlockAchievement('streak_7', currentAch);
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return '🚀 Good Morning, Commander!';
    if (h < 17) return '🌌 Keep Flying!';
    return '✨ Great Mission Today!';
  };

  const getStreak = (w = workouts) => {
    let streak = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      if (w.some(wo => wo.date === dateStr)) streak++;
      else break;
    }
    return streak;
  };

  const handleSaveWorkout = async () => {
    if (!duration || !calories) { Alert.alert('Missing Info', 'Please enter duration and calories!'); return; }
    const newWorkout: Workout = {
      id: Date.now().toString(), type: selectedType, duration: parseFloat(duration),
      calories: parseFloat(calories), steps: parseInt(workoutSteps) || 0, notes,
      date: today, time: getTime(),
    };
    if (parseInt(workoutSteps) > 0) {
      const newSteps = steps + parseInt(workoutSteps);
      setSteps(newSteps);
      await AsyncStorage.setItem(`steps_${today}`, newSteps.toString());
    }
    const updated = [newWorkout, ...workouts];
    setWorkouts(updated);
    await saveWorkouts(updated);
    await checkAchievements(updated, steps, waterGlasses, achievements);
    setDuration(''); setCalories(''); setWorkoutSteps(''); setNotes('');
    showPetMessage(`💪 +${newWorkout.duration} min! Fuel tanks filling!`);
    Alert.alert('✅ Mission Logged!', 'Workout saved to space log!');
    setScreen('dashboard');
  };

  const handleDeleteWorkout = (id: string) => {
    Alert.alert('Delete', 'Delete this workout?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Delete', style: 'destructive', onPress: async () => {
        const updated = workouts.filter(w => w.id !== id);
        setWorkouts(updated);
        await saveWorkouts(updated);
        showPetMessage('🗑️ Workout deleted');
      }},
    ]);
  };

  const handleAddSteps = async () => {
    if (!stepsInput) return;
    const newSteps = steps + parseInt(stepsInput);
    setSteps(newSteps);
    await AsyncStorage.setItem(`steps_${today}`, newSteps.toString());
    setStepsInput('');
    await checkAchievements(workouts, newSteps, waterGlasses, achievements);
    showPetMessage(`👟 +${stepsInput} light years!`);
  };

  const handleAddWater = async () => {
    if (waterGlasses >= 12) { showPetMessage('💧 Tanks are FULL!'); return; }
    const newWater = waterGlasses + 1;
    setWaterGlasses(newWater);
    await AsyncStorage.setItem(`water_${today}`, newWater.toString());
    await checkAchievements(workouts, steps, newWater, achievements);
    showPetMessage(`💧 +1 fuel! ${newWater}/8`);
  };

  const handleRemoveWater = async () => {
    if (waterGlasses <= 0) return;
    const newWater = waterGlasses - 1;
    setWaterGlasses(newWater);
    await AsyncStorage.setItem(`water_${today}`, newWater.toString());
  };

  const handleCalculateBMI = () => {
    if (!height || !weight) { Alert.alert('Missing Info', 'Please enter height and weight!'); return; }
    const h = parseFloat(height), w = parseFloat(weight);
    if (h < 50 || h > 250 || w < 20 || w > 300) { Alert.alert('Invalid', 'Enter valid values'); return; }
    const bmi = calculateBMI(w, h);
    const category = getBMICategory(bmi);
    const ideal = {min: Math.round(w - 5), max: Math.round(w + 5)};
    const diet = getDietPlan(bmi, gender);
    setBmiResult({bmi: bmi.toFixed(1), category, ideal, diet});
    unlockAchievement('bmi_check', achievements);
    showPetMessage(`⚖️ BMI = ${bmi.toFixed(1)}`);
  };

  // ========== DASHBOARD ==========
  const DashboardScreen = () => {
    const unlockedCount = achievements.filter(a => a.unlocked).length;
    const pet = PET_STAGES[petStage as keyof typeof PET_STAGES] || PET_STAGES[0];
    const todaysMissions = DAILY_MISSIONS.filter(m => !missionProgress[`${m.id}_${getTodayDate()}`]).slice(0, 3);
    
    return (
      <LinearGradient colors={[C.bg, C.bgGradientEnd]} style={styles.gradientContainer}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="always" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              <Text style={styles.dateText}>🗓️ {new Date().toLocaleDateString('en-US', {weekday: 'long', month: 'short', day: 'numeric'})}</Text>
            </View>
            <View style={styles.streakBadge}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <Text style={styles.streakText}>{getStreak()} day streak</Text>
            </View>
          </View>

          {/* Astropet Card */}
          <Animated.View style={[styles.petCard, {transform: [{translateY: petBounce}]}]}>
            <LinearGradient colors={['rgba(0,255,198,0.1)', 'rgba(0,255,198,0.05)']} style={styles.petGradient}>
              <View style={styles.petEmojiContainer}>
                <Text style={styles.petEmoji}>{pet.emoji}</Text>
                {petStage >= 3 && <Text style={styles.petGlow}>✨</Text>}
              </View>
              <View style={styles.petInfo}>
                <Text style={styles.petName}>{pet.name}</Text>
                <Text style={styles.petDesc}>{pet.description}</Text>
                <View style={styles.petProgressBg}>
                  <View style={[styles.petProgressFill, {width: `${((petStage + 1) / 5) * 100}%`, backgroundColor: C.primary}]} />
                </View>
                <Text style={styles.petMessage}>💬 {petMessage}</Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Daily Missions */}
          {todaysMissions.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>🎯 DAILY MISSIONS</Text>
              <View style={styles.missionsContainer}>
                {todaysMissions.map(mission => (
                  <View key={mission.id} style={styles.missionCard}>
                    <Text style={styles.missionEmoji}>{mission.emoji}</Text>
                    <View style={styles.missionInfo}>
                      <Text style={styles.missionTitle}>{mission.title}</Text>
                      <Text style={styles.missionDesc}>Goal: {mission.goal} {mission.type === 'water' ? 'glasses' : mission.type === 'steps' ? 'steps' : mission.type === 'calories' ? 'calories' : mission.type === 'minutes' ? 'mins' : 'workout'}</Text>
                    </View>
                    <Text style={styles.missionReward}>+{mission.reward} XP</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Mission Stats */}
          <Text style={styles.sectionTitle}>🛸 TODAY'S MISSION</Text>
          <View style={styles.statsGrid}>
            <StatCard emoji="🔥" value={todayCalories.toString()} label="FUEL CELLS" color={C.primary} progress={todayCalories / 500} />
            <StatCard emoji="👟" value={steps.toString()} label="LIGHT YEARS" color={C.accent} progress={steps / 10000} />
            <StatCard emoji="💧" value={`${waterGlasses}/8`} label="HYDRATION TANK" color={C.blue} progress={waterGlasses / 8} />
            <StatCard emoji="⏱️" value={todayDuration.toString()} label="ENERGY SHIELD" color={C.purple} progress={todayDuration / 60} />
          </View>

          {/* Quick Actions */}
          <Text style={styles.sectionTitle}>🎮 QUICK ACTIONS</Text>
          <View style={styles.quickRow}>
            <TouchableOpacity style={[styles.quickCard, {borderColor: C.blue}]} onPress={() => setScreen('water')}>
              <Text style={styles.quickEmoji}>💧</Text>
              <Text style={styles.quickLabel}>Water</Text>
              <Text style={[styles.quickVal, {color: C.blue}]}>{waterGlasses} glasses</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickCard, {borderColor: C.purple}]} onPress={() => setScreen('workout')}>
              <Text style={styles.quickEmoji}>🤖</Text>
              <Text style={styles.quickLabel}>AI Coach</Text>
              <Text style={[styles.quickVal, {color: C.purple}]}>Mission Plan</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickCard, {borderColor: C.yellow}]} onPress={() => setScreen('achievements')}>
              <Text style={styles.quickEmoji}>🏆</Text>
              <Text style={styles.quickLabel}>Awards</Text>
              <Text style={[styles.quickVal, {color: C.yellow}]}>{unlockedCount}/{achievements.length}</Text>
            </TouchableOpacity>
          </View>

          {/* Notification Card */}
          <TouchableOpacity style={[styles.notificationCard, notificationsEnabled && styles.notificationCardActive]} onPress={() => notificationsEnabled ? disableNotifications() : enableNotifications()}>
            <View>
              <Text style={styles.notificationTitle}>🛸 Astropet Reminders</Text>
              <Text style={styles.notificationText}>{notificationsEnabled ? 'Daily reminders active! 🚀' : 'Enable daily water & workout alerts'}</Text>
            </View>
            <Text style={styles.notificationAction}>{notificationsEnabled ? 'Disable' : 'Enable'}</Text>
          </TouchableOpacity>

          {/* BMI Quick Card */}
          <TouchableOpacity style={styles.bmiQuickCard} onPress={() => setScreen('bmi')}>
            <View>
              <Text style={styles.bmiQuickTitle}>⚖️ BMI Scan & Diet Plan</Text>
              <Text style={styles.bmiQuickSub}>Check your stats + personalized plan</Text>
            </View>
            <Text style={styles.bmiQuickArrow}>→</Text>
          </TouchableOpacity>

          {/* Recent Workouts */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📋 MISSION LOG</Text>
            <TouchableOpacity onPress={() => setScreen('history')}><Text style={styles.seeAll}>View All →</Text></TouchableOpacity>
          </View>

          {todayWorkouts.length === 0 ? (
            <View style={styles.emptyCard}><Text style={styles.emptyText}>🪐 No workouts today!{'\n'}Tap Log to start your mission 💪</Text></View>
          ) : (
            todayWorkouts.slice(0, 3).map(w => <WorkoutItem key={w.id} workout={w} onDelete={handleDeleteWorkout} />)
          )}
          <View style={{height: 100}} />
        </ScrollView>
      </LinearGradient>
    );
  };

  // Stat Card Component
  const StatCard = ({emoji, value, label, color, progress}: {emoji: string; value: string; label: string; color: string; progress?: number}) => (
    <View style={styles.statCard}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={[styles.statValue, {color}]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {progress !== undefined && <ProgressBar progress={progress} color={color} />}
    </View>
  );

  // Workout Item Component
  const WorkoutItemComponent = ({workout, onDelete}: {workout: Workout; onDelete: (id: string) => void}) => (
    <View style={styles.workoutItem}>
      <Text style={styles.workoutEmoji}>{getEmoji(workout.type)}</Text>
      <View style={styles.workoutInfo}>
        <Text style={styles.workoutType}>{workout.type}</Text>
        <Text style={styles.workoutDate}>{workout.date} • {workout.time}</Text>
        <View style={styles.workoutStats}>
          <Text style={[styles.workoutStat, {color: C.blue}]}>⏱ {workout.duration} min</Text>
          <Text style={[styles.workoutStat, {color: C.primary}]}>🔥 {workout.calories} kcal</Text>
        </View>
      </View>
      <TouchableOpacity onPress={() => onDelete(workout.id)}><Text style={styles.deleteBtn}>🗑</Text></TouchableOpacity>
    </View>
  );

  // Water Screen
  const WaterScreen = () => (
    <LinearGradient colors={[C.bg, C.bgGradientEnd]} style={styles.gradientContainer}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="always" showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>💧 Fuel Tanks</Text>
        <View style={styles.waterMainCard}>
          <Text style={styles.waterEmoji}>💧</Text>
          <Text style={styles.waterCount}>{waterGlasses}</Text>
          <Text style={styles.waterLabel}>glasses today</Text>
          <Text style={styles.waterGoal}>Goal: 8 glasses = 2 litres</Text>
          <ProgressBar progress={waterGlasses / 8} color={C.blue} />
          <Text style={[styles.waterPercent, {color: waterGlasses >= 8 ? C.green : C.blue}]}>{waterGlasses >= 8 ? '🎉 Fuel tanks FULL!' : `${Math.round((waterGlasses/8)*100)}% complete`}</Text>
        </View>
        <Text style={styles.label}>💧 TAP TO REFUEL</Text>
        <View style={styles.glassGrid}>
          {[1,2,3,4,5,6,7,8].map(g => (
            <TouchableOpacity key={g} style={[styles.glassIcon, g <= waterGlasses && styles.glassIconFilled]} onPress={handleAddWater}>
              <Text style={styles.glassEmoji}>{g <= waterGlasses ? '💧' : '🫙'}</Text>
              <Text style={[styles.glassNum, {color: g <= waterGlasses ? C.blue : C.textHint}]}>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.waterBtns}>
          <TouchableOpacity style={styles.btnPrimary} onPress={handleAddWater}><Text style={styles.btnText}>+ Add Fuel</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.btnReset, {marginTop: 12}]} onPress={handleRemoveWater}><Text style={styles.btnResetText}>- Remove Fuel</Text></TouchableOpacity>
        </View>
        <View style={{height: 100}} />
      </ScrollView>
    </LinearGradient>
  );

const WorkoutCoachScreen = () => {
  const goals = ['Weight Loss', 'Muscle Gain', 'Improve Stamina', 'Stay Fit'];
  const dayName = getDayName();
  
  const WORKOUT_PLANS: any = {
    'Weight Loss': {
      'Monday': [{exercise: '🏃 Running', sets: '-', reps: '30 mins', rest: '60 sec'}, {exercise: '🦵 Squats', sets: '3', reps: '20 reps', rest: '60 sec'}, {exercise: '🤸 Jumping Jacks', sets: '3', reps: '30 reps', rest: '45 sec'}, {exercise: '🧘 Plank', sets: '3', reps: '45 sec', rest: '30 sec'}],
      'Tuesday': [{exercise: '🚴 Cycling', sets: '-', reps: '25 mins', rest: '60 sec'}, {exercise: '💪 Push-ups', sets: '3', reps: '15 reps', rest: '60 sec'}, {exercise: '🦵 Lunges', sets: '3', reps: '20 reps', rest: '60 sec'}],
      'Wednesday': [{exercise: '🏃 Running', sets: '-', reps: '35 mins', rest: '60 sec'}, {exercise: '⚡ HIIT', sets: '4', reps: '30 sec', rest: '30 sec'}],
      'Thursday': [{exercise: '🚴 Cycling', sets: '-', reps: '30 mins', rest: '60 sec'}, {exercise: '💪 Tricep Dips', sets: '3', reps: '15 reps', rest: '60 sec'}],
      'Friday': [{exercise: '🏃 Long Run', sets: '-', reps: '45 mins', rest: '60 sec'}, {exercise: '🦵 Leg Press', sets: '3', reps: '15 reps', rest: '60 sec'}],
      'Saturday': [{exercise: '🚶 Brisk Walk', sets: '-', reps: '60 mins', rest: '-'}, {exercise: '🧘 Full Body Stretch', sets: '-', reps: '20 mins', rest: '-'}],
      'Sunday': [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
    },
    'Muscle Gain': {
      'Monday': [{exercise: '🏋️ Bench Press', sets: '4', reps: '10 reps', rest: '90 sec'}, {exercise: '💪 Incline Press', sets: '3', reps: '12 reps', rest: '90 sec'}, {exercise: '💪 Tricep Pushdown', sets: '3', reps: '15 reps', rest: '60 sec'}],
      'Tuesday': [{exercise: '🏋️ Squats', sets: '4', reps: '8 reps', rest: '2 min'}, {exercise: '🦵 Leg Press', sets: '3', reps: '12 reps', rest: '90 sec'}, {exercise: '🦵 Leg Curls', sets: '3', reps: '15 reps', rest: '60 sec'}],
      'Wednesday': [{exercise: '🏋️ Deadlifts', sets: '4', reps: '6 reps', rest: '2 min'}, {exercise: '💪 Pull-ups', sets: '3', reps: '10 reps', rest: '90 sec'}, {exercise: '💪 Bicep Curls', sets: '3', reps: '15 reps', rest: '60 sec'}],
      'Thursday': [{exercise: '🏋️ Shoulder Press', sets: '4', reps: '10 reps', rest: '90 sec'}, {exercise: '🤸 Lateral Raises', sets: '3', reps: '15 reps', rest: '60 sec'}],
      'Friday': [{exercise: '🏋️ Rows', sets: '4', reps: '10 reps', rest: '90 sec'}, {exercise: '💪 Face Pulls', sets: '3', reps: '15 reps', rest: '60 sec'}],
      'Saturday': [{exercise: '🏃 Light Cardio', sets: '-', reps: '20 mins', rest: '-'}, {exercise: '🧘 Stretching', sets: '-', reps: '15 mins', rest: '-'}],
      'Sunday': [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
    },
    'Improve Stamina': {
      'Monday': [{exercise: '🏃 Running', sets: '-', reps: '40 mins', rest: '60 sec'}, {exercise: '⚡ Jump Rope', sets: '5', reps: '2 mins', rest: '30 sec'}],
      'Tuesday': [{exercise: '🚴 Cycling', sets: '-', reps: '45 mins', rest: '60 sec'}, {exercise: '🏊 Swimming', sets: '-', reps: '20 mins', rest: '60 sec'}],
      'Wednesday': [{exercise: '⚡ HIIT Circuit', sets: '4', reps: '30 sec on/15 off', rest: '60 sec'}, {exercise: '🏃 Interval Running', sets: '6', reps: '400m sprints', rest: '90 sec'}],
      'Thursday': [{exercise: '🏃 Long Run', sets: '-', reps: '50 mins', rest: '60 sec'}, {exercise: '🧘 Yoga', sets: '-', reps: '20 mins', rest: '-'}],
      'Friday': [{exercise: '🚴 Cycling', sets: '-', reps: '35 mins', rest: '60 sec'}, {exercise: '⚡ Burpees', sets: '4', reps: '15 reps', rest: '45 sec'}],
      'Saturday': [{exercise: '🏊 Swimming', sets: '-', reps: '30 mins', rest: '60 sec'}, {exercise: '🚶 Walking', sets: '-', reps: '30 mins', rest: '-'}],
      'Sunday': [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
    },
    'Stay Fit': {
      'Monday': [{exercise: '🏃 Morning Jog', sets: '-', reps: '25 mins', rest: '60 sec'}, {exercise: '💪 Push-ups', sets: '3', reps: '15 reps', rest: '60 sec'}, {exercise: '🦵 Squats', sets: '3', reps: '20 reps', rest: '60 sec'}],
      'Tuesday': [{exercise: '🧘 Yoga', sets: '-', reps: '30 mins', rest: '-'}, {exercise: '🤸 Stretching', sets: '-', reps: '15 mins', rest: '-'}],
      'Wednesday': [{exercise: '🚴 Cycling', sets: '-', reps: '30 mins', rest: '60 sec'}, {exercise: '💪 Bodyweight Circuit', sets: '2', reps: '15 reps', rest: '60 sec'}],
      'Thursday': [{exercise: '🏃 Running', sets: '-', reps: '30 mins', rest: '60 sec'}, {exercise: '🏋️ Full Body', sets: '3', reps: '12 reps', rest: '90 sec'}],
      'Friday': [{exercise: '🚶 Long Walk', sets: '-', reps: '45 mins', rest: '-'}, {exercise: '🧘 Meditation', sets: '-', reps: '10 mins', rest: '-'}],
      'Saturday': [{exercise: '🏃 Park Run', sets: '-', reps: '35 mins', rest: '60 sec'}, {exercise: '💪 Core Workout', sets: '3', reps: '20 reps', rest: '45 sec'}],
      'Sunday': [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
    },
  };

  const todayPlan = selectedGoal ? WORKOUT_PLANS[selectedGoal][dayName] : null;

  return (
    <LinearGradient colors={[C.bg, C.bgGradientEnd]} style={{flex: 1}}>
      <ScrollView style={{flex: 1, paddingHorizontal: 20, paddingTop: 18}} showsVerticalScrollIndicator={false}>
        <Text style={{fontSize: 22, fontWeight: 'bold', color: C.text, marginTop: 12, marginBottom: 20}}>🤖 Astropet AI Coach</Text>
        
        <Text style={{fontSize: 11, color: C.textSec, letterSpacing: 1.5, marginBottom: 6}}>SELECT YOUR MISSION GOAL</Text>
        <View style={{flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20}}>
          {goals.map(g => (
            <TouchableOpacity 
              key={g} 
              onPress={() => {setSelectedGoal(g); showPetMessage(`🎯 Goal: ${g} plan loaded!`);}} 
              style={{
                backgroundColor: selectedGoal === g ? C.primary : C.card,
                borderRadius: 12,
                padding: 12,
                margin: 5,
                borderWidth: 1,
                borderColor: selectedGoal === g ? C.primary : C.divider,
              }}>
              <Text style={{
                color: selectedGoal === g ? '#0B0B2A' : C.text,
                fontSize: 13,
                fontWeight: 'bold',
              }}>
                {g === 'Weight Loss' ? '🔥' : g === 'Muscle Gain' ? '💪' : g === 'Improve Stamina' ? '⚡' : '✅'} {g}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {selectedGoal && todayPlan ? (
          <>
            <View style={{backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: C.primary}}>
              <Text style={{fontSize: 16, fontWeight: 'bold', color: C.text}}>📅 {dayName}'s Mission</Text>
              <Text style={{fontSize: 12, color: C.primary, fontWeight: 'bold'}}>{selectedGoal}</Text>
            </View>

            {todayPlan.map((ex: any, i: number) => (
              <View key={i} style={{
                backgroundColor: C.card,
                borderRadius: 14,
                padding: 14,
                marginBottom: 10,
                borderWidth: 1,
                borderColor: ex.exercise.includes('Rest') ? C.accent : C.divider,
              }}>
                <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8}}>
                  <Text style={{fontSize: 15, fontWeight: 'bold', color: C.text, flex: 1}}>{ex.exercise}</Text>
                  {ex.sets !== '-' && (
                    <View style={{backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4}}>
                      <Text style={{color: '#0B0B2A', fontSize: 11, fontWeight: 'bold'}}>{ex.sets} sets</Text>
                    </View>
                  )}
                </View>
                <View style={{flexDirection: 'row', gap: 20}}>
                  <View>
                    <Text style={{fontSize: 9, color: C.textSec, letterSpacing: 1}}>REPS/TIME</Text>
                    <Text style={{fontSize: 14, fontWeight: 'bold', color: C.accent, marginTop: 2}}>{String(ex.reps)}</Text>
                  </View>
                  {ex.rest !== '-' && (
                    <View>
                      <Text style={{fontSize: 9, color: C.textSec, letterSpacing: 1}}>REST</Text>
                      <Text style={{fontSize: 14, fontWeight: 'bold', color: C.accent, marginTop: 2}}>{String(ex.rest)}</Text>
                    </View>
                  )}
                </View>
              </View>
            ))}

            <View style={{backgroundColor: C.card, borderRadius: 14, padding: 14, marginTop: 10, borderWidth: 1, borderColor: C.divider}}>
              <Text style={{fontSize: 13, fontWeight: 'bold', color: C.primary, marginBottom: 8}}>💡 Tip</Text>
              <Text style={{fontSize: 12, color: C.textSec}}>
                {selectedGoal === 'Weight Loss' ? 'Stay consistent with cardio and watch your diet! 🍎' :
                 selectedGoal === 'Muscle Gain' ? 'Eat enough protein and get proper rest! 🥩' :
                 selectedGoal === 'Improve Stamina' ? 'Focus on breathing and gradual progression! 🌬️' :
                 'Balance is key - mix cardio with strength training! ⚖️'}
              </Text>
            </View>
          </>
        ) : selectedGoal ? (
          <View style={{backgroundColor: C.card, borderRadius: 18, padding: 40, alignItems: 'center'}}>
            <Text style={{color: C.textSec, fontSize: 14, textAlign: 'center'}}>⚠️ No plan available for today{'\n'}Enjoy your rest day! 🌟</Text>
          </View>
        ) : (
          <View style={{backgroundColor: C.card, borderRadius: 18, padding: 40, alignItems: 'center'}}>
            <Text style={{color: C.textSec, fontSize: 14, textAlign: 'center'}}>👆 Select your mission goal above{'\n'}to get your personalized workout plan!</Text>
          </View>
        )}
        
        <View style={{height: 100}} />
      </ScrollView>
    </LinearGradient>
  );
};

  // Achievements Screen
  const AchievementsScreen = () => {
    const unlocked = achievements.filter(a => a.unlocked);
    const locked = achievements.filter(a => !a.unlocked);
    return (
      <LinearGradient colors={[C.bg, C.bgGradientEnd]} style={styles.gradientContainer}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="always" showsVerticalScrollIndicator={false}>
          <Text style={styles.screenTitle}>🏆 Achievements</Text>
          <View style={styles.achSummary}>
            <Text style={styles.achSummaryNum}>{unlocked.length}</Text>
            <Text style={styles.achSummaryLabel}>of {achievements.length} unlocked</Text>
            <ProgressBar progress={unlocked.length / achievements.length} color={C.yellow} />
          </View>
          {unlocked.map(a => (<View key={a.id} style={[styles.achCard, styles.achCardUnlocked]}><Text style={styles.achEmoji}>{a.emoji}</Text><View style={styles.achInfo}><Text style={styles.achTitle}>{a.title}</Text><Text style={styles.achDesc}>{a.desc}</Text></View><Text style={styles.achCheck}>✅</Text></View>))}
          {locked.map(a => (<View key={a.id} style={styles.achCard}><Text style={[styles.achEmoji, {opacity: 0.4}]}>{a.emoji}</Text><View style={styles.achInfo}><Text style={[styles.achTitle, {color: C.textSec}]}>{a.title}</Text><Text style={styles.achDesc}>{a.desc}</Text></View><Text style={styles.achLock}>🔒</Text></View>))}
          <View style={{height: 100}} />
        </ScrollView>
      </LinearGradient>
    );
  };

  // Add Workout Screen
  const AddWorkoutScreen = () => (
    <LinearGradient colors={[C.bg, C.bgGradientEnd]} style={styles.gradientContainer}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="always" showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>📝 Log Mission</Text>
        <Text style={styles.label}>WORKOUT TYPE</Text>
        <TouchableOpacity style={styles.picker} onPress={() => setShowTypePicker(true)}>
          <Text style={styles.pickerText}>{WORKOUT_TYPES.find(t => t.value === selectedType)?.label}</Text>
          <Text style={styles.pickerArrow}>▼</Text>
        </TouchableOpacity>
        <Text style={styles.label}>DURATION (MINUTES)</Text>
        <TextInput style={styles.input} placeholder="e.g. 30" placeholderTextColor={C.textHint} keyboardType="numeric" value={duration} onChangeText={setDuration} />
        <Text style={styles.label}>CALORIES BURNED</Text>
        <TextInput style={styles.input} placeholder="e.g. 250" placeholderTextColor={C.textHint} keyboardType="numeric" value={calories} onChangeText={setCalories} />
        <Text style={styles.label}>STEPS (OPTIONAL)</Text>
        <TextInput style={styles.input} placeholder="e.g. 5000" placeholderTextColor={C.textHint} keyboardType="numeric" value={workoutSteps} onChangeText={setWorkoutSteps} />
        <Text style={styles.label}>NOTES (OPTIONAL)</Text>
        <TextInput style={[styles.input, styles.inputMulti]} placeholder="How was your workout?" placeholderTextColor={C.textHint} multiline value={notes} onChangeText={setNotes} />
        <TouchableOpacity style={styles.btnPrimary} onPress={handleSaveWorkout}><Text style={styles.btnText}>🚀  SAVE MISSION</Text></TouchableOpacity>
        <View style={{height: 100}} />
        <Modal visible={showTypePicker} transparent animationType="slide">
          <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowTypePicker(false)}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select Workout Type</Text>
              {WORKOUT_TYPES.map(t => (<TouchableOpacity key={t.value} style={[styles.modalOption, selectedType === t.value && styles.modalOptionSelected]} onPress={() => {setSelectedType(t.value); setShowTypePicker(false);}}><Text style={styles.modalOptionText}>{t.label}</Text></TouchableOpacity>))}
            </View>
          </TouchableOpacity>
        </Modal>
      </ScrollView>
    </LinearGradient>
  );

  // History Screen
  const HistoryScreen = () => (
    <LinearGradient colors={[C.bg, C.bgGradientEnd]} style={styles.gradientContainer}>
      <View style={styles.screen}>
        <Text style={styles.screenTitle}>📜 Mission Log</Text>
        <View style={styles.weeklyCard}>
          <View style={styles.weeklyItem}><Text style={[styles.weeklyVal, {color: C.purple}]}>{weeklyWorkouts.length}</Text><Text style={styles.weeklyLabel}>WORKOUTS</Text></View>
          <View style={styles.weeklyItem}><Text style={[styles.weeklyVal, {color: C.primary}]}>{weeklyCalories}</Text><Text style={styles.weeklyLabel}>CALORIES</Text></View>
          <View style={styles.weeklyItem}><Text style={[styles.weeklyVal, {color: C.blue}]}>{weeklyMinutes}</Text><Text style={styles.weeklyLabel}>MINUTES</Text></View>
        </View>
        <FlatList data={workouts} keyExtractor={item => item.id} renderItem={({item}) => <WorkoutItemComponent workout={item} onDelete={handleDeleteWorkout} />} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 100}} />
      </View>
    </LinearGradient>
  );

  // Steps Screen
  const StepsScreen = () => (
    <LinearGradient colors={[C.bg, C.bgGradientEnd]} style={styles.gradientContainer}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="always" showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>👟 Light Years</Text>
        <View style={styles.stepsCard}>
          <Text style={styles.stepsEmoji}>👟</Text>
          <Text style={styles.stepsCount}>{steps}</Text>
          <Text style={styles.stepsLabel}>steps today</Text>
          <ProgressBar progress={steps / 10000} color={C.accent} />
          <Text style={styles.stepsGoal}>Goal: 10,000 steps • {Math.round((steps / 10000) * 100)}% done</Text>
        </View>
        <Text style={styles.label}>LOG STEPS MANUALLY</Text>
        <View style={styles.stepsInputRow}>
          <TextInput style={[styles.input, {flex: 1, marginRight: 12}]} placeholder="Enter steps" placeholderTextColor={C.textHint} keyboardType="numeric" value={stepsInput} onChangeText={setStepsInput} />
          <TouchableOpacity style={styles.btnAdd} onPress={handleAddSteps}><Text style={styles.btnText}>ADD</Text></TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.btnReset} onPress={async () => {setSteps(0); await AsyncStorage.setItem(`steps_${today}`, '0'); Alert.alert('Reset', 'Steps reset to 0');}}><Text style={styles.btnResetText}>Reset Today's Steps</Text></TouchableOpacity>
        <View style={{height: 100}} />
      </ScrollView>
    </LinearGradient>
  );

  // BMI Screen
  const BMIScreen = () => (
    <LinearGradient colors={[C.bg, C.bgGradientEnd]} style={styles.gradientContainer}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="always" showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>⚖️ BMI Scanner</Text>
        <Text style={styles.label}>GENDER</Text>
        <View style={styles.genderRow}>
          <TouchableOpacity style={[styles.genderBtn, gender === 'Male' && styles.genderBtnActive]} onPress={() => setGender('Male')}><Text style={[styles.genderText, gender === 'Male' && {color: C.text}]}>👨 Male</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.genderBtn, gender === 'Female' && styles.genderBtnActive]} onPress={() => setGender('Female')}><Text style={[styles.genderText, gender === 'Female' && {color: C.text}]}>👩 Female</Text></TouchableOpacity>
        </View>
        <Text style={styles.label}>HEIGHT (CM)</Text>
        <TextInput style={styles.input} placeholder="e.g. 170" placeholderTextColor={C.textHint} keyboardType="numeric" value={height} onChangeText={setHeight} />
        <Text style={styles.label}>WEIGHT (KG)</Text>
        <TextInput style={styles.input} placeholder="e.g. 65" placeholderTextColor={C.textHint} keyboardType="numeric" value={weight} onChangeText={setWeight} />
        <TouchableOpacity style={styles.btnPrimary} onPress={handleCalculateBMI}><Text style={styles.btnText}>⚖️  CALCULATE BMI</Text></TouchableOpacity>
        {bmiResult && (<View><View style={[styles.bmiResultCard, {borderColor: bmiResult.category.color}]}><Text style={styles.bmiEmoji}>{bmiResult.category.emoji}</Text><Text style={[styles.bmiValue, {color: bmiResult.category.color}]}>{bmiResult.bmi}</Text><Text style={styles.bmiCategory}>{bmiResult.category.label}</Text></View><View style={styles.dietCard}><Text style={styles.dietTitle}>{bmiResult.diet.title}</Text><Text style={styles.dietCalories}>Daily Calories: {bmiResult.diet.calories} kcal</Text></View></View>)}
        <View style={{height: 100}} />
      </ScrollView>
    </LinearGradient>
  );

  const NAV_ITEMS = [
    {key: 'dashboard', emoji: '🚀', label: 'Home'},
    {key: 'add', emoji: '📝', label: 'Log'},
    {key: 'water', emoji: '💧', label: 'Fuel'},
    {key: 'workout', emoji: '🤖', label: 'Coach'},
    {key: 'achievements', emoji: '🏆', label: 'Awards'},
  ];

  return (
    <SafeAreaView style={styles.container} pointerEvents="box-none">
      <StatusBar backgroundColor={C.bg} barStyle="light-content" />
      
      {screen === 'dashboard' && <DashboardScreen />}
      {screen === 'add' && <AddWorkoutScreen />}
      {screen === 'history' && <HistoryScreen />}
      {screen === 'steps' && <StepsScreen />}
      {screen === 'bmi' && <BMIScreen />}
      {screen === 'water' && <WaterScreen />}
      {screen === 'workout' && <WorkoutCoachScreen />}
      {screen === 'achievements' && <AchievementsScreen />}
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        {/* Confetti Effect */}
        {showConfetti && <ConfettiCannon count={100} origin={{x: width/2, y: -50}} fallSpeed={3000} explosionSpeed={350} fadeOut />}

        {/* Achievement Toast */}
        {newAchievement && (
          <Animated.View pointerEvents="box-none" style={[styles.achToast, {opacity: fadeAnim}]}> 
            <Text style={styles.achToastEmoji}>{newAchievement.emoji}</Text>
            <View>
              <Text style={styles.achToastTitle}>Achievement Unlocked!</Text>
              <Text style={styles.achToastDesc}>{newAchievement.title}</Text>
            </View>
          </Animated.View>
        )}
      </View>

      {/* Bottom Nav */}
      <View style={styles.bottomNav}>
        {NAV_ITEMS.map(nav => (
          <TouchableOpacity key={nav.key} style={[styles.navItem, screen === nav.key && styles.navItemActive]} onPress={() => setScreen(nav.key as any)}>
            <Text style={styles.navEmoji}>{nav.emoji}</Text>
            <Text style={[styles.navLabel, screen === nav.key && {color: C.primary}]}>{nav.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

// Workout Item Component (outside main)
const WorkoutItem = ({workout, onDelete}: {workout: Workout; onDelete: (id: string) => void}) => (
  <View style={styles.workoutItem}>
    <Text style={styles.workoutEmoji}>{getEmoji(workout.type)}</Text>
    <View style={styles.workoutInfo}>
      <Text style={styles.workoutType}>{workout.type}</Text>
      <Text style={styles.workoutDate}>{workout.date} • {workout.time}</Text>
      <View style={styles.workoutStats}>
        <Text style={[styles.workoutStat, {color: C.blue}]}>⏱ {workout.duration} min</Text>
        <Text style={[styles.workoutStat, {color: C.primary}]}>🔥 {workout.calories} kcal</Text>
      </View>
    </View>
    <TouchableOpacity onPress={() => onDelete(workout.id)}><Text style={styles.deleteBtn}>🗑</Text></TouchableOpacity>
  </View>
);

// ========== STYLES ==========
const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: C.bg},
  gradientContainer: {flex: 1},
  screen: {flex: 1, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 140},
  screenContent: {paddingBottom: 140},
  
  header: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 16},
  greeting: {fontSize: 22, fontWeight: '800', color: C.text},
  dateText: {fontSize: 12, color: C.textSec, marginTop: 2},
  streakBadge: {backgroundColor: 'rgba(0,255,198,0.15)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, flexDirection: 'row', alignItems: 'center'},
  streakEmoji: {fontSize: 12, marginRight: 4},
  streakText: {fontSize: 12, color: C.primary, fontWeight: '600'},
  
  petCard: {borderRadius: 24, marginBottom: 20, overflow: 'hidden', borderWidth: 1, borderColor: C.primary, shadowColor: C.primary, shadowOpacity: 0.2, shadowRadius: 10, elevation: 5},
  petGradient: {padding: 16, flexDirection: 'row', alignItems: 'center'},
  petEmojiContainer: {width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(0,255,198,0.1)', alignItems: 'center', justifyContent: 'center', marginRight: 16, position: 'relative'},
  petEmoji: {fontSize: 48},
  petGlow: {position: 'absolute', top: -5, right: -5, fontSize: 16},
  petInfo: {flex: 1},
  petName: {fontSize: 16, fontWeight: 'bold', color: C.primary},
  petDesc: {fontSize: 12, color: C.textSec, marginBottom: 6},
  petProgressBg: {height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, marginVertical: 6, overflow: 'hidden'},
  petProgressFill: {height: '100%', borderRadius: 4},
  petMessage: {fontSize: 11, color: C.textSec, marginTop: 4, fontStyle: 'italic'},
  
  missionsContainer: {marginBottom: 20},
  missionCard: {backgroundColor: C.card, borderRadius: 16, padding: 12, marginBottom: 8, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.divider},
  missionEmoji: {fontSize: 28, width: 44, textAlign: 'center'},
  missionInfo: {flex: 1, marginLeft: 8},
  missionTitle: {fontSize: 14, fontWeight: 'bold', color: C.text},
  missionDesc: {fontSize: 11, color: C.textSec, marginTop: 2},
  missionReward: {fontSize: 12, fontWeight: 'bold', color: C.yellow},
  
  sectionTitle: {fontSize: 11, color: C.textSec, letterSpacing: 1.5, marginBottom: 10, marginTop: 4},
  sectionHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 8},
  seeAll: {fontSize: 12, color: C.primary},
  screenTitle: {fontSize: 22, fontWeight: 'bold', color: C.text, marginTop: 12, marginBottom: 20},
  
  statsGrid: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20},
  statCard: {width: '48%', backgroundColor: C.card, borderRadius: 18, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.divider, shadowColor: '#000', shadowOpacity: 0.2, shadowOffset: {width: 0, height: 8}, shadowRadius: 12, elevation: 3},
  statEmoji: {fontSize: 24},
  statValue: {fontSize: 28, fontWeight: 'bold', marginTop: 2},
  statLabel: {fontSize: 9, color: C.textSec, letterSpacing: 1, marginTop: 2},
  
  progressBg: {height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 6, marginTop: 8, overflow: 'hidden'},
  progressFill: {height: '100%', borderRadius: 6},
  
  quickRow: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 16},
  quickCard: {width: '31%', backgroundColor: C.card, borderRadius: 16, padding: 12, marginBottom: 10, alignItems: 'center', borderWidth: 1, borderColor: C.divider},
  quickEmoji: {fontSize: 22},
  quickLabel: {fontSize: 10, color: C.textSec, marginTop: 3},
  quickVal: {fontSize: 11, fontWeight: 'bold', marginTop: 2},
  
  notificationCard: {backgroundColor: C.card, borderRadius: 18, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: C.divider, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  notificationCardActive: {borderColor: C.primary},
  notificationTitle: {fontSize: 14, fontWeight: 'bold', color: C.text},
  notificationText: {fontSize: 11, color: C.textSec, lineHeight: 16, marginTop: 2, maxWidth: '80%'},
  notificationAction: {fontSize: 12, color: C.primary, fontWeight: 'bold'},
  
  bmiQuickCard: {backgroundColor: C.card2, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, borderWidth: 1, borderColor: C.primary},
  bmiQuickTitle: {fontSize: 14, fontWeight: 'bold', color: C.text},
  bmiQuickSub: {fontSize: 10, color: C.textSec, marginTop: 2},
  bmiQuickArrow: {fontSize: 20, color: C.primary},
  
  workoutItem: {backgroundColor: C.card, borderRadius: 18, padding: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: C.divider},
  workoutEmoji: {fontSize: 28, width: 44, textAlign: 'center'},
  workoutInfo: {flex: 1, marginLeft: 10},
  workoutType: {fontSize: 15, fontWeight: 'bold', color: C.text},
  workoutDate: {fontSize: 11, color: C.textSec, marginTop: 2},
  workoutStats: {flexDirection: 'row', marginTop: 4},
  workoutStat: {fontSize: 11, marginRight: 10},
  deleteBtn: {fontSize: 18, padding: 4, opacity: 0.6},
  
  emptyCard: {backgroundColor: C.card, borderRadius: 18, padding: 28, alignItems: 'center'},
  emptyText: {color: C.textSec, fontSize: 14, textAlign: 'center', lineHeight: 22},
  
  label: {fontSize: 11, color: C.textSec, letterSpacing: 1.5, marginBottom: 6, marginTop: 4},
  input: {backgroundColor: C.card2, borderRadius: 12, padding: 12, color: C.text, fontSize: 15, marginBottom: 16, borderWidth: 1, borderColor: C.divider},
  inputMulti: {height: 80, textAlignVertical: 'top'},
  picker: {backgroundColor: C.card2, borderRadius: 12, padding: 12, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: C.divider},
  pickerText: {color: C.text, fontSize: 15},
  pickerArrow: {color: C.textSec},
  btnPrimary: {backgroundColor: C.primary, borderRadius: 14, padding: 14, alignItems: 'center', marginTop: 8},
  btnText: {color: '#0B0B2A', fontSize: 15, fontWeight: 'bold'},
  btnAdd: {backgroundColor: C.primary, borderRadius: 12, padding: 12, alignItems: 'center', justifyContent: 'center'},
  btnReset: {backgroundColor: C.card, borderRadius: 12, padding: 12, alignItems: 'center', marginTop: 14, borderWidth: 1, borderColor: C.divider},
  btnResetText: {color: C.red, fontSize: 13},
  
  modalOverlay: {flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end'},
  modalContent: {backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 40},
  modalTitle: {fontSize: 17, fontWeight: 'bold', color: C.text, marginBottom: 14, textAlign: 'center'},
  modalOption: {padding: 12, borderRadius: 10, marginBottom: 4},
  modalOptionSelected: {backgroundColor: C.card2},
  modalOptionText: {color: C.text, fontSize: 15},
  
  weeklyCard: {backgroundColor: C.card, borderRadius: 18, padding: 14, flexDirection: 'row', marginBottom: 18},
  weeklyItem: {flex: 1, alignItems: 'center'},
  weeklyVal: {fontSize: 22, fontWeight: 'bold'},
  weeklyLabel: {fontSize: 10, color: C.textSec, letterSpacing: 1, marginTop: 2},
  
  stepsCard: {backgroundColor: C.card, borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 20},
  stepsEmoji: {fontSize: 48},
  stepsCount: {fontSize: 56, fontWeight: 'bold', color: C.accent, marginTop: 6},
  stepsLabel: {fontSize: 14, color: C.textSec},
  stepsGoal: {fontSize: 12, color: C.textSec, marginTop: 6},
  stepsInputRow: {flexDirection: 'row', alignItems: 'center'},
  
  bottomNav: {position: 'absolute', left: 16, right: 16, bottom: 16, backgroundColor: C.card, borderRadius: 24, paddingVertical: 8, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', shadowColor: '#000', shadowOpacity: 0.3, shadowOffset: {width: 0, height: 8}, shadowRadius: 16, elevation: 20, zIndex: 999},
  navItem: {flex: 1, alignItems: 'center', paddingVertical: 8, marginHorizontal: 2, borderRadius: 14},
  navItemActive: {backgroundColor: 'rgba(0,255,198,0.15)'},
  navEmoji: {fontSize: 18},
  navLabel: {fontSize: 9, color: C.textSec, marginTop: 2},
  
  genderRow: {flexDirection: 'row', marginBottom: 16, gap: 10},
  genderBtn: {flex: 1, backgroundColor: C.card2, borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: C.divider},
  genderBtnActive: {backgroundColor: C.primary, borderColor: C.primary},
  genderText: {fontSize: 14, color: C.textSec, fontWeight: 'bold'},
  
  bmiResultCard: {backgroundColor: C.card, borderRadius: 20, padding: 20, alignItems: 'center', marginBottom: 14, borderWidth: 2},
  bmiEmoji: {fontSize: 40},
  bmiValue: {fontSize: 56, fontWeight: 'bold', marginTop: 4},
  bmiCategory: {fontSize: 20, fontWeight: 'bold', marginTop: 6},
  
  dietCard: {backgroundColor: C.card, borderRadius: 20, padding: 18, marginBottom: 14},
  dietTitle: {fontSize: 16, fontWeight: 'bold', color: C.text, marginBottom: 2},
  dietCalories: {fontSize: 12, color: C.accent, marginBottom: 14},
  
  waterMainCard: {backgroundColor: C.card, borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 20},
  waterEmoji: {fontSize: 48},
  waterCount: {fontSize: 56, fontWeight: 'bold', color: C.blue, marginTop: 4},
  waterLabel: {fontSize: 14, color: C.textSec},
  waterGoal: {fontSize: 11, color: C.textSec, marginTop: 4},
  waterPercent: {fontSize: 12, fontWeight: 'bold', marginTop: 6},
  glassGrid: {flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6, marginBottom: 20},
  glassIcon: {width: (width - 40 - 48) / 4, backgroundColor: C.card, borderRadius: 14, padding: 10, margin: 6, alignItems: 'center', borderWidth: 1, borderColor: C.divider},
  glassIconFilled: {borderColor: C.blue, backgroundColor: C.card2},
  glassEmoji: {fontSize: 22},
  glassNum: {fontSize: 11, marginTop: 2, fontWeight: 'bold'},
  waterBtns: {marginBottom: 20},
  
  goalGrid: {flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5, marginBottom: 16},
  goalBtn: {backgroundColor: C.card, borderRadius: 12, padding: 10, margin: 5, borderWidth: 1, borderColor: C.divider},
  goalBtnActive: {backgroundColor: C.primary, borderColor: C.primary},
  goalBtnText: {color: C.text, fontSize: 12, fontWeight: 'bold'},
  exerciseCard: {backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: C.divider},
  exerciseHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6},
  exerciseName: {fontSize: 14, fontWeight: 'bold', color: C.text, flex: 1},
  exerciseBadge: {backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2},
  exerciseBadgeText: {color: '#0B0B2A', fontSize: 10, fontWeight: 'bold'},
  exerciseDetails: {flexDirection: 'row', gap: 14},
  exerciseDetailLabel: {fontSize: 9, color: C.textSec, letterSpacing: 1},
  exerciseDetailVal: {fontSize: 12, fontWeight: 'bold', color: C.accent, marginTop: 1},
  
  achSummary: {backgroundColor: C.card, borderRadius: 20, padding: 20, alignItems: 'center', marginBottom: 20},
  achSummaryNum: {fontSize: 42, fontWeight: 'bold', color: C.yellow},
  achSummaryLabel: {fontSize: 14, color: C.textSec, marginBottom: 10},
  achCard: {backgroundColor: C.card, borderRadius: 16, padding: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.divider},
  achCardUnlocked: {borderColor: C.yellow},
  achEmoji: {fontSize: 28, width: 44, textAlign: 'center'},
  achInfo: {flex: 1, marginLeft: 10},
  achTitle: {fontSize: 14, fontWeight: 'bold', color: C.text},
  achDesc: {fontSize: 11, color: C.textSec, marginTop: 2},
  achCheck: {fontSize: 18},
  achLock: {fontSize: 18},
  achToast: {position: 'absolute', top: 60, left: 20, right: 20, backgroundColor: C.card, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.yellow, elevation: 20},
  achToastEmoji: {fontSize: 28, marginRight: 10},
  achToastTitle: {fontSize: 11, color: C.yellow, fontWeight: 'bold'},
  achToastDesc: {fontSize: 14, color: C.text, fontWeight: 'bold'},
});
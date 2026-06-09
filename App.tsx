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
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PushNotification from 'react-native-push-notification';
import PushNotificationIOS from '@react-native-community/push-notification-ios';

const {width} = Dimensions.get('window');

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

const C = {
  bg: '#0F0F1A',
  card: '#1A1A2E',
  card2: '#16213E',
  primary: '#FF6B35',
  accent: '#00C9A7',
  purple: '#A855F7',
  blue: '#1E90FF',
  red: '#FF4757',
  yellow: '#FFD700',
  green: '#2ED573',
  text: '#FFFFFF',
  textSec: '#B0B0C0',
  textHint: '#606070',
  divider: '#2A2A3E',
};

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

// ===== AI WORKOUT PLANS =====
const WORKOUT_PLANS: any = {
  'Weight Loss': {
    Monday: [
      {exercise: '🏃 Running', sets: '-', reps: '30 mins', rest: '5 min'},
      {exercise: '🦵 Squats', sets: '3', reps: '20 reps', rest: '60 sec'},
      {exercise: '🤸 Jumping Jacks', sets: '3', reps: '30 reps', rest: '45 sec'},
      {exercise: '🧘 Plank', sets: '3', reps: '45 sec', rest: '30 sec'},
    ],
    Tuesday: [
      {exercise: '🚴 Cycling', sets: '-', reps: '25 mins', rest: '5 min'},
      {exercise: '💪 Push-ups', sets: '3', reps: '15 reps', rest: '60 sec'},
      {exercise: '🦵 Lunges', sets: '3', reps: '20 reps', rest: '60 sec'},
      {exercise: '🤸 Mountain Climbers', sets: '3', reps: '30 sec', rest: '30 sec'},
    ],
    Wednesday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
    Thursday: [
      {exercise: '⚡ HIIT', sets: '-', reps: '20 mins', rest: '5 min'},
      {exercise: '🏋️ Deadlifts', sets: '3', reps: '12 reps', rest: '90 sec'},
      {exercise: '🦵 Leg Press', sets: '3', reps: '15 reps', rest: '60 sec'},
      {exercise: '🧘 Crunches', sets: '3', reps: '25 reps', rest: '45 sec'},
    ],
    Friday: [
      {exercise: '🏃 Running', sets: '-', reps: '35 mins', rest: '5 min'},
      {exercise: '💪 Tricep Dips', sets: '3', reps: '15 reps', rest: '60 sec'},
      {exercise: '🤸 Burpees', sets: '3', reps: '10 reps', rest: '60 sec'},
    ],
    Saturday: [
      {exercise: '🚶 Brisk Walk', sets: '-', reps: '45 mins', rest: '-'},
      {exercise: '🧘 Full Body Stretch', sets: '-', reps: '15 mins', rest: '-'},
    ],
    Sunday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
  },
  'Muscle Gain': {
    Monday: [
      {exercise: '🏋️ Bench Press', sets: '4', reps: '10 reps', rest: '90 sec'},
      {exercise: '💪 Incline Dumbbell Press', sets: '3', reps: '12 reps', rest: '90 sec'},
      {exercise: '🤸 Cable Flyes', sets: '3', reps: '15 reps', rest: '60 sec'},
      {exercise: '💪 Tricep Pushdown', sets: '3', reps: '15 reps', rest: '60 sec'},
    ],
    Tuesday: [
      {exercise: '🏋️ Squats', sets: '4', reps: '8 reps', rest: '2 min'},
      {exercise: '🦵 Leg Press', sets: '3', reps: '12 reps', rest: '90 sec'},
      {exercise: '🦵 Leg Curls', sets: '3', reps: '15 reps', rest: '60 sec'},
      {exercise: '🦵 Calf Raises', sets: '4', reps: '20 reps', rest: '45 sec'},
    ],
    Wednesday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
    Thursday: [
      {exercise: '🏋️ Deadlifts', sets: '4', reps: '6 reps', rest: '2 min'},
      {exercise: '💪 Pull-ups', sets: '3', reps: '10 reps', rest: '90 sec'},
      {exercise: '🤸 Barbell Rows', sets: '3', reps: '12 reps', rest: '90 sec'},
      {exercise: '💪 Bicep Curls', sets: '3', reps: '15 reps', rest: '60 sec'},
    ],
    Friday: [
      {exercise: '🏋️ Shoulder Press', sets: '4', reps: '10 reps', rest: '90 sec'},
      {exercise: '🤸 Lateral Raises', sets: '3', reps: '15 reps', rest: '60 sec'},
      {exercise: '💪 Face Pulls', sets: '3', reps: '15 reps', rest: '60 sec'},
      {exercise: '🧘 Core Work', sets: '3', reps: '20 reps', rest: '45 sec'},
    ],
    Saturday: [
      {exercise: '🏃 Light Cardio', sets: '-', reps: '20 mins', rest: '-'},
      {exercise: '🧘 Full Body Stretch', sets: '-', reps: '15 mins', rest: '-'},
    ],
    Sunday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
  },
  'Improve Stamina': {
    Monday: [
      {exercise: '🏃 Running', sets: '-', reps: '40 mins', rest: '5 min'},
      {exercise: '⚡ Jump Rope', sets: '5', reps: '2 mins', rest: '30 sec'},
      {exercise: '🤸 Box Jumps', sets: '3', reps: '15 reps', rest: '60 sec'},
    ],
    Tuesday: [
      {exercise: '🚴 Cycling', sets: '-', reps: '45 mins', rest: '5 min'},
      {exercise: '🏊 Swimming', sets: '-', reps: '20 mins', rest: '5 min'},
    ],
    Wednesday: [{exercise: '😴 Active Rest', sets: '-', reps: '30 min walk', rest: '-'}],
    Thursday: [
      {exercise: '⚡ HIIT Circuit', sets: '4', reps: '30 sec on/15 off', rest: '1 min'},
      {exercise: '🏃 Interval Running', sets: '6', reps: '400m sprints', rest: '90 sec'},
    ],
    Friday: [
      {exercise: '🏃 Long Run', sets: '-', reps: '50 mins', rest: '5 min'},
      {exercise: '🧘 Yoga', sets: '-', reps: '20 mins', rest: '-'},
    ],
    Saturday: [
      {exercise: '🏊 Swimming', sets: '-', reps: '30 mins', rest: '5 min'},
      {exercise: '🚴 Cycling', sets: '-', reps: '30 mins', rest: '-'},
    ],
    Sunday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
  },
  'Stay Fit': {
    Monday: [
      {exercise: '🏃 Morning Jog', sets: '-', reps: '25 mins', rest: '5 min'},
      {exercise: '💪 Push-ups', sets: '3', reps: '15 reps', rest: '60 sec'},
      {exercise: '🦵 Squats', sets: '3', reps: '20 reps', rest: '60 sec'},
      {exercise: '🧘 Plank', sets: '3', reps: '30 sec', rest: '30 sec'},
    ],
    Tuesday: [
      {exercise: '🧘 Yoga', sets: '-', reps: '30 mins', rest: '-'},
      {exercise: '🤸 Stretching', sets: '-', reps: '15 mins', rest: '-'},
    ],
    Wednesday: [
      {exercise: '🚴 Cycling', sets: '-', reps: '30 mins', rest: '5 min'},
      {exercise: '💪 Bodyweight Circuit', sets: '2', reps: '15 reps each', rest: '60 sec'},
    ],
    Thursday: [{exercise: '😴 Rest Day', sets: '-', reps: 'Recovery', rest: '-'}],
    Friday: [
      {exercise: '🏃 Running', sets: '-', reps: '30 mins', rest: '5 min'},
      {exercise: '🏋️ Full Body Workout', sets: '3', reps: '12 reps', rest: '90 sec'},
    ],
    Saturday: [
      {exercise: '🚶 Long Walk', sets: '-', reps: '45 mins', rest: '-'},
      {exercise: '🧘 Meditation', sets: '-', reps: '10 mins', rest: '-'},
    ],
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

const getEmoji = (type: string) => {
  const found = WORKOUT_TYPES.find(w => w.value === type);
  return found ? found.label.split(' ')[0] : '💪';
};

const getTodayDate = () => new Date().toISOString().split('T')[0];
const getTime = () =>
  new Date().toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'});
const getDayName = (): string =>
  new Date().toLocaleDateString('en-US', {weekday: 'long'});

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

const getIdealWeight = (heightCm: number, gender: string) => {
  const heightInches = heightCm / 2.54;
  const inchesOver5Feet = heightInches - 60;
  if (gender === 'Male') {
    const base = 50 + 2.3 * inchesOver5Feet;
    return {min: Math.round(base - 5), max: Math.round(base + 5)};
  } else {
    const base = 45.5 + 2.3 * inchesOver5Feet;
    return {min: Math.round(base - 5), max: Math.round(base + 5)};
  }
};

const getDietPlan = (bmi: number, gender: string) => {
  if (bmi < 18.5) {
    return {
      title: '🍽️ Weight Gain Diet Plan',
      calories: gender === 'Male' ? '2800-3200' : '2200-2600',
      meals: [
        {time: '🌅 Breakfast (8 AM)', items: 'Eggs x3, Whole wheat toast, Banana, Full fat milk, Peanut butter'},
        {time: '🥜 Mid Morning (11 AM)', items: 'Mixed nuts, Dates x5, Fruit juice'},
        {time: '🍛 Lunch (1 PM)', items: 'Rice 2 cups, Chicken/Dal, Vegetables, Yogurt'},
        {time: '🍎 Evening (4 PM)', items: 'Protein shake, Banana, Whole grain crackers'},
        {time: '🌙 Dinner (8 PM)', items: 'Roti x3-4, Sabzi, Daal, Chicken/Fish'},
        {time: '🌛 Before Bed', items: 'Full fat milk with honey, Almonds x10'},
      ],
      tips: ['✅ Eat every 3-4 hours', '✅ Add healthy fats', '✅ Strength training 4x/week', '❌ Avoid skipping meals'],
      exercise: '🏋️ Focus on weight training to build muscle mass',
    };
  } else if (bmi < 25) {
    return {
      title: '✅ Weight Maintenance Diet Plan',
      calories: gender === 'Male' ? '2200-2600' : '1800-2200',
      meals: [
        {time: '🌅 Breakfast (8 AM)', items: 'Oats with fruits, 2 eggs, Green tea, Nuts'},
        {time: '🥜 Mid Morning (11 AM)', items: 'Fresh fruit, Handful of nuts'},
        {time: '🍛 Lunch (1 PM)', items: 'Brown rice or 2 roti, Chicken/dal, Vegetables, Yogurt'},
        {time: '🍎 Evening (4 PM)', items: 'Green tea, Roasted chana or fruit'},
        {time: '🌙 Dinner (7 PM)', items: '2 roti, Sabzi, Dal, Salad'},
        {time: '🌛 After Dinner', items: 'Warm milk or herbal tea'},
      ],
      tips: ['✅ Balanced macros', '✅ 8 glasses water daily', '✅ Exercise 4-5x/week', '❌ Avoid sugary drinks'],
      exercise: '⚡ Mix cardio (3x) and strength training (2x) weekly',
    };
  } else if (bmi < 30) {
    return {
      title: '⚠️ Weight Loss Diet Plan',
      calories: gender === 'Male' ? '1800-2200' : '1500-1800',
      meals: [
        {time: '🌅 Breakfast (8 AM)', items: '2 egg whites, Oats, Green tea, Apple'},
        {time: '🥜 Mid Morning (11 AM)', items: 'Green tea, Cucumber sticks, 5 almonds'},
        {time: '🍛 Lunch (1 PM)', items: '1 cup brown rice, Grilled chicken, Large salad'},
        {time: '🍎 Evening (4 PM)', items: 'Black coffee, Fruit, Roasted seeds'},
        {time: '🌙 Dinner (7 PM)', items: '1-2 roti, Sabzi (no potato), Soup'},
        {time: '⛔ After 9 PM', items: 'No food — only water or herbal tea'},
      ],
      tips: ['✅ 500 calorie deficit daily', '✅ Drink water before meals', '✅ High protein diet', '❌ No sugar or fried food'],
      exercise: '🏃 Daily cardio 45 mins + strength training 3x/week',
    };
  } else {
    return {
      title: '🚨 Obesity Management Plan',
      calories: gender === 'Male' ? '1500-1800' : '1200-1500',
      meals: [
        {time: '🌅 Breakfast (8 AM)', items: '2 egg whites, Vegetable omelette, Green tea'},
        {time: '🥜 Mid Morning (10 AM)', items: 'Cucumber salad, Lemon water, 5 almonds'},
        {time: '🍛 Lunch (1 PM)', items: '1 roti, Boiled chicken, Large vegetable salad'},
        {time: '🍎 Evening (4 PM)', items: 'Green tea, 1 small fruit'},
        {time: '🌙 Dinner (7 PM)', items: 'Vegetable soup, 1 roti, Sabzi without potato'},
        {time: '⛔ After 8 PM', items: 'No food — only water. Consult doctor!'},
      ],
      tips: ['✅ Consult a doctor', '✅ Start with walking 20-30 mins', '✅ Track every calorie', '❌ No sugar at all'],
      exercise: '🚶 Start with walking 20-30 mins daily, gradually increase',
    };
  }
};

// Progress Bar Component
const ProgressBar = ({progress, color}: {progress: number; color: string}) => (
  <View style={styles.progressBg}>
    <View style={[styles.progressFill, {width: `${Math.min(progress * 100, 100)}%`, backgroundColor: color}]} />
  </View>
);

// Stat Card Component
const StatCard = ({emoji, value, label, color, progress}: {
  emoji: string; value: string; label: string; color: string; progress?: number;
}) => (
  <View style={styles.statCard}>
    <Text style={styles.statEmoji}>{emoji}</Text>
    <Text style={[styles.statValue, {color}]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
    {progress !== undefined && <ProgressBar progress={progress} color={color} />}
  </View>
);

// ===== MAIN APP =====
export default function App() {
  const [screen, setScreen] = useState<'dashboard' | 'add' | 'history' | 'steps' | 'bmi' | 'workout' | 'water' | 'achievements'>('dashboard');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [steps, setSteps] = useState(0);
  const [stepsInput, setStepsInput] = useState('');
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [achievements, setAchievements] = useState<Achievement[]>(ACHIEVEMENTS_LIST);
  const [newAchievement, setNewAchievement] = useState<Achievement | null>(null);
  const notificationChannelId = 'fitness-reminders';

  // Add Workout
  const [selectedType, setSelectedType] = useState('Running');
  const [duration, setDuration] = useState('');
  const [calories, setCalories] = useState('');
  const [workoutSteps, setWorkoutSteps] = useState('');
  const [notes, setNotes] = useState('');
  const [showTypePicker, setShowTypePicker] = useState(false);

  // BMI
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [bmiResult, setBmiResult] = useState<any>(null);

  // AI Workout
  const [selectedGoal, setSelectedGoal] = useState('');

  // Achievement animation
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    configureNotifications();
    loadData();
  }, []);

  const configureNotifications = () => {
    PushNotification.configure({
      onNotification: function(notification: any) {
        if (Platform.OS === 'ios') {
          notification.finish(PushNotificationIOS.FetchResult.NoData);
        }
      },
      requestPermissions: Platform.OS === 'ios',
    });

    PushNotification.createChannel(
      {
        channelId: notificationChannelId,
        channelName: 'Fitness Tracker Reminders',
        importance: 4,
        vibrate: true,
      },
      (created: boolean) => console.log('Notification channel created:', created),
    );
  };

  const scheduleDailyReminder = (message: string, hour: number, minute = 0) => {
    const now = new Date();
    const fireDate = new Date();
    fireDate.setHours(hour, minute, 0, 0);
    if (fireDate <= now) {
      fireDate.setDate(fireDate.getDate() + 1);
    }
    PushNotification.localNotificationSchedule({
      channelId: notificationChannelId,
      message,
      date: fireDate,
      allowWhileIdle: true,
      repeatType: 'day',
      importance: 'high',
      visibility: 'public',
    });
  };

  const enableNotifications = async () => {
    PushNotification.cancelAllLocalNotifications();
    scheduleDailyReminder('Time to drink a glass of water and stay hydrated!', 9);
    scheduleDailyReminder('Time to move and log a workout if you can!', 18);
    setNotificationsEnabled(true);
    await AsyncStorage.setItem('notifications_enabled', 'true');
    Alert.alert('Reminders enabled', 'Daily hydration and workout alerts are set.');
  };

  const disableNotifications = async () => {
    PushNotification.cancelAllLocalNotifications();
    setNotificationsEnabled(false);
    await AsyncStorage.setItem('notifications_enabled', 'false');
    Alert.alert('Reminders disabled', 'Notifications have been turned off.');
  };

  const loadData = async () => {
    try {
      const w = await AsyncStorage.getItem('workouts');
      const s = await AsyncStorage.getItem(`steps_${getTodayDate()}`);
      const water = await AsyncStorage.getItem(`water_${getTodayDate()}`);
      const ach = await AsyncStorage.getItem('achievements');
      const notifications = await AsyncStorage.getItem('notifications_enabled');
      if (w) setWorkouts(JSON.parse(w));
      if (s) setSteps(parseInt(s));
      if (water) setWaterGlasses(parseInt(water));
      if (ach) setAchievements(JSON.parse(ach));
      if (notifications === 'true') {
        setNotificationsEnabled(true);
        enableNotifications();
      }
    } catch (e) {}
  };

  const saveWorkouts = async (data: Workout[]) => {
    await AsyncStorage.setItem('workouts', JSON.stringify(data));
  };

  const saveAchievements = async (data: Achievement[]) => {
    await AsyncStorage.setItem('achievements', JSON.stringify(data));
  };

  const unlockAchievement = async (id: string, currentAchievements: Achievement[]) => {
    const ach = currentAchievements.find(a => a.id === id);
    if (ach && !ach.unlocked) {
      const updated = currentAchievements.map(a =>
        a.id === id ? {...a, unlocked: true, unlockedDate: getTodayDate()} : a
      );
      setAchievements(updated);
      await saveAchievements(updated);
      setNewAchievement({...ach, unlocked: true});
      Animated.sequence([
        Animated.timing(fadeAnim, {toValue: 1, duration: 500, useNativeDriver: true}),
        Animated.delay(2500),
        Animated.timing(fadeAnim, {toValue: 0, duration: 500, useNativeDriver: true}),
      ]).start(() => setNewAchievement(null));
    }
  };

  const checkAchievements = async (updatedWorkouts: Workout[], updatedSteps: number, updatedWater: number, currentAch: Achievement[]) => {
    let ach = [...currentAch];
    if (updatedWorkouts.length >= 1) await unlockAchievement('first_workout', ach);
    if (updatedWorkouts.length >= 5) await unlockAchievement('workouts_5', ach);
    if (updatedWorkouts.length >= 10) await unlockAchievement('workouts_10', ach);
    if (updatedWorkouts.length >= 25) await unlockAchievement('workouts_25', ach);
    if (updatedSteps >= 5000) await unlockAchievement('steps_5k', ach);
    if (updatedSteps >= 10000) await unlockAchievement('steps_10k', ach);
    if (updatedWater >= 8) await unlockAchievement('water_8', ach);
    const todayCalories = updatedWorkouts.filter(w => w.date === getTodayDate()).reduce((s, w) => s + w.calories, 0);
    if (todayCalories >= 500) await unlockAchievement('calories_500', ach);
    const streak = getStreak(updatedWorkouts);
    if (streak >= 3) await unlockAchievement('streak_3', ach);
    if (streak >= 7) await unlockAchievement('streak_7', ach);
    const hour = new Date().getHours();
    if (updatedWorkouts.length > 0 && hour < 8) await unlockAchievement('early_bird', ach);
  };

  const today = getTodayDate();
  const todayWorkouts = workouts.filter(w => w.date === today);
  const todayCalories = todayWorkouts.reduce((s, w) => s + w.calories, 0);
  const todayDuration = todayWorkouts.reduce((s, w) => s + w.duration, 0);

  const getWeekDates = () => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };
  const weeklyWorkouts = workouts.filter(w => getWeekDates().includes(w.date));
  const weeklyCalories = weeklyWorkouts.reduce((s, w) => s + w.calories, 0);
  const weeklyMinutes = weeklyWorkouts.reduce((s, w) => s + w.duration, 0);

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning! 💪';
    if (h < 17) return 'Keep Going! 🔥';
    return 'Great Job Today! ⭐';
  };

  const getStreak = (w = workouts) => {
    let streak = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      if (w.some(wo => wo.date === dateStr)) streak++;
      else break;
    }
    return streak;
  };

  const handleSaveWorkout = async () => {
    if (!duration || !calories) {
      Alert.alert('Missing Info', 'Please enter duration and calories!');
      return;
    }
    const newWorkout: Workout = {
      id: Date.now().toString(),
      type: selectedType,
      duration: parseFloat(duration),
      calories: parseFloat(calories),
      steps: parseInt(workoutSteps) || 0,
      notes,
      date: today,
      time: getTime(),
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
    Alert.alert('✅ Success', 'Workout logged successfully!');
    setScreen('dashboard');
  };

  const handleDeleteWorkout = (id: string) => {
    Alert.alert('Delete', 'Delete this workout?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Delete', style: 'destructive', onPress: async () => {
        const updated = workouts.filter(w => w.id !== id);
        setWorkouts(updated);
        await saveWorkouts(updated);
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
    Alert.alert('✅', `+${stepsInput} steps added!`);
  };

  const handleAddWater = async () => {
    if (waterGlasses >= 12) {
      Alert.alert('Great!', 'You have already hit your water goal! 💧');
      return;
    }
    const newWater = waterGlasses + 1;
    setWaterGlasses(newWater);
    await AsyncStorage.setItem(`water_${today}`, newWater.toString());
    await checkAchievements(workouts, steps, newWater, achievements);
  };

  const handleRemoveWater = async () => {
    if (waterGlasses <= 0) return;
    const newWater = waterGlasses - 1;
    setWaterGlasses(newWater);
    await AsyncStorage.setItem(`water_${today}`, newWater.toString());
  };

  const handleCalculateBMI = () => {
    if (!height || !weight) {
      Alert.alert('Missing Info', 'Please enter height and weight!');
      return;
    }
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (h < 50 || h > 250 || w < 20 || w > 300) {
      Alert.alert('Invalid', 'Please enter valid height (50-250 cm) and weight (20-300 kg)');
      return;
    }
    const bmi = calculateBMI(w, h);
    const category = getBMICategory(bmi);
    const ideal = getIdealWeight(h, gender);
    const diet = getDietPlan(bmi, gender);
    setBmiResult({bmi: bmi.toFixed(1), category, ideal, diet});
    unlockAchievement('bmi_check', achievements);
  };

  // ===== DASHBOARD =====
  const DashboardScreen = () => {
    const unlockedCount = achievements.filter(a => a.unlocked).length;
    return (
      <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.dateText}>
              {new Date().toLocaleDateString('en-US', {weekday: 'long', month: 'short', day: 'numeric'})}
            </Text>
          </View>
          <Text style={styles.streak}>🔥 {getStreak()} day streak</Text>
        </View>

        <Text style={styles.sectionTitle}>TODAY'S SUMMARY</Text>
        <View style={styles.statsGrid}>
          <StatCard emoji="🔥" value={todayCalories.toString()} label="CALORIES" color={C.primary} progress={todayCalories / 500} />
          <StatCard emoji="👟" value={steps.toString()} label="STEPS" color={C.accent} progress={steps / 10000} />
          <StatCard emoji="💧" value={`${waterGlasses}/8`} label="WATER" color={C.blue} progress={waterGlasses / 8} />
          <StatCard emoji="⏱️" value={todayDuration.toString()} label="MINUTES" color={C.purple} />
        </View>

        {/* Quick Action Cards */}
        <Text style={styles.sectionTitle}>QUICK ACTIONS</Text>
        <View style={styles.quickRow}>
          <TouchableOpacity style={[styles.quickCard, {borderColor: C.blue}]} onPress={() => setScreen('water')}>
            <Text style={styles.quickEmoji}>💧</Text>
            <Text style={styles.quickLabel}>Water</Text>
            <Text style={[styles.quickVal, {color: C.blue}]}>{waterGlasses} glasses</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickCard, {borderColor: C.purple}]} onPress={() => setScreen('workout')}>
            <Text style={styles.quickEmoji}>🤖</Text>
            <Text style={styles.quickLabel}>AI Coach</Text>
            <Text style={[styles.quickVal, {color: C.purple}]}>Today's Plan</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickCard, {borderColor: C.yellow}]} onPress={() => setScreen('achievements')}>
            <Text style={styles.quickEmoji}>🏆</Text>
            <Text style={styles.quickLabel}>Awards</Text>
            <Text style={[styles.quickVal, {color: C.yellow}]}>{unlockedCount}/{achievements.length}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[styles.notificationCard, notificationsEnabled && styles.notificationCardActive]} onPress={() => {
          notificationsEnabled ? disableNotifications() : enableNotifications();
        }}>
          <View>
            <Text style={styles.notificationTitle}>🔔 Daily Reminders</Text>
            <Text style={styles.notificationText}>
              {notificationsEnabled ? 'Hydration and workout reminders are enabled.' : 'Tap to enable daily reminders for water and exercise.'}
            </Text>
          </View>
          <Text style={styles.notificationAction}>{notificationsEnabled ? 'Disable' : 'Enable'}</Text>
        </TouchableOpacity>

        {/* BMI Quick Card */}
        <TouchableOpacity style={styles.bmiQuickCard} onPress={() => setScreen('bmi')}>
          <View>
            <Text style={styles.bmiQuickTitle}>⚖️ BMI & Diet Plan</Text>
            <Text style={styles.bmiQuickSub}>Check your BMI & get personalized diet plan</Text>
          </View>
          <Text style={styles.bmiQuickArrow}>→</Text>
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>RECENT WORKOUTS</Text>
          <TouchableOpacity onPress={() => setScreen('history')}>
            <Text style={styles.seeAll}>See All →</Text>
          </TouchableOpacity>
        </View>

        {todayWorkouts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No workouts today!{'\n'}Tap Log to add your first workout 💪</Text>
          </View>
        ) : (
          todayWorkouts.slice(0, 3).map(w => (
            <WorkoutItem key={w.id} workout={w} onDelete={handleDeleteWorkout} />
          ))
        )}
        <View style={{height: 100}} />
      </ScrollView>
    );
  };

  // ===== WATER TRACKER =====
  const WaterScreen = () => {
    const glasses = [1,2,3,4,5,6,7,8];
    return (
      <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>💧 Water Tracker</Text>

        <View style={styles.waterMainCard}>
          <Text style={styles.waterEmoji}>💧</Text>
          <Text style={styles.waterCount}>{waterGlasses}</Text>
          <Text style={styles.waterLabel}>glasses today</Text>
          <Text style={styles.waterGoal}>Daily Goal: 8 glasses = 2 litres</Text>
          <ProgressBar progress={waterGlasses / 8} color={C.blue} />
          <Text style={[styles.waterPercent, {color: waterGlasses >= 8 ? C.green : C.blue}]}>
            {waterGlasses >= 8 ? '🎉 Goal Achieved!' : `${Math.round((waterGlasses/8)*100)}% of daily goal`}
          </Text>
        </View>

        {/* Glass Icons */}
        <Text style={styles.label}>TAP TO LOG A GLASS</Text>
        <View style={styles.glassGrid}>
          {glasses.map(g => (
            <TouchableOpacity key={g} style={[styles.glassIcon, g <= waterGlasses && styles.glassIconFilled]}
              onPress={handleAddWater}>
              <Text style={styles.glassEmoji}>{g <= waterGlasses ? '💧' : '🫙'}</Text>
              <Text style={[styles.glassNum, {color: g <= waterGlasses ? C.blue : C.textHint}]}>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.waterBtns}>
          <TouchableOpacity style={styles.btnPrimary} onPress={handleAddWater}>
            <Text style={styles.btnText}>+ Add Glass</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btnReset, {marginTop: 12}]} onPress={handleRemoveWater}>
            <Text style={styles.btnResetText}>- Remove Glass</Text>
          </TouchableOpacity>
        </View>

        {/* Water Benefits */}
        <View style={styles.waterBenefits}>
          <Text style={styles.dietSectionTitle}>💡 Why Stay Hydrated?</Text>
          {[
            '💪 Boosts muscle performance',
            '🧠 Improves brain function & focus',
            '🔥 Speeds up metabolism',
            '✨ Clears skin & flushes toxins',
            '😴 Improves sleep quality',
            '⚡ Increases energy levels',
          ].map((b, i) => (
            <Text key={i} style={styles.tipText}>{b}</Text>
          ))}
        </View>
        <View style={{height: 100}} />
      </ScrollView>
    );
  };

  // ===== AI WORKOUT COACH =====
  const WorkoutCoachScreen = () => {
    const goals = ['Weight Loss', 'Muscle Gain', 'Improve Stamina', 'Stay Fit'];
    const dayName = getDayName();
    const todayPlan = selectedGoal ? WORKOUT_PLANS[selectedGoal][dayName] : null;

    return (
      <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>🤖 AI Workout Coach</Text>

        <Text style={styles.label}>SELECT YOUR GOAL</Text>
        <View style={styles.goalGrid}>
          {goals.map(g => (
            <TouchableOpacity key={g} style={[styles.goalBtn, selectedGoal === g && styles.goalBtnActive]}
              onPress={() => setSelectedGoal(g)}>
              <Text style={styles.goalBtnText}>
                {g === 'Weight Loss' ? '🔥' : g === 'Muscle Gain' ? '💪' : g === 'Improve Stamina' ? '⚡' : '✅'} {g}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {selectedGoal && (
          <>
            <View style={styles.todayPlanHeader}>
              <Text style={styles.todayPlanDay}>📅 {dayName}'s Plan</Text>
              <Text style={[styles.todayPlanGoal, {color: C.primary}]}>{selectedGoal}</Text>
            </View>

            {todayPlan && todayPlan.map((ex: any, i: number) => (
              <View key={i} style={[styles.exerciseCard, ex.exercise.includes('Rest') && {borderColor: C.accent}]}>
                <View style={styles.exerciseHeader}>
                  <Text style={styles.exerciseName}>{ex.exercise}</Text>
                  {ex.sets !== '-' && (
                    <View style={styles.exerciseBadge}>
                      <Text style={styles.exerciseBadgeText}>{ex.sets} sets</Text>
                    </View>
                  )}
                </View>
                <View style={styles.exerciseDetails}>
                  <View style={styles.exerciseDetail}>
                    <Text style={styles.exerciseDetailLabel}>REPS/TIME</Text>
                    <Text style={styles.exerciseDetailVal}>{String(ex.reps)}</Text>
                  </View>
                  {ex.rest !== '-' && (
                    <View style={styles.exerciseDetail}>
                      <Text style={styles.exerciseDetailLabel}>REST</Text>
                      <Text style={styles.exerciseDetailVal}>{String(ex.rest)}</Text>
                    </View>
                  )}
                </View>
              </View>
            ))}

            {/* Weekly Overview */}
            <Text style={[styles.dietSectionTitle, {marginTop: 20}]}>📆 Weekly Overview</Text>
            {Object.keys(WORKOUT_PLANS[selectedGoal]).map(day => (
              <View key={day} style={[styles.weekDayCard, day === dayName && {borderColor: C.primary, borderWidth: 1}]}>
                <Text style={[styles.weekDayName, day === dayName && {color: C.primary}]}>{day}</Text>
                <Text style={styles.weekDayExercises}>
                  {WORKOUT_PLANS[selectedGoal][day][0].exercise}
                  {WORKOUT_PLANS[selectedGoal][day].length > 1 ? ` +${WORKOUT_PLANS[selectedGoal][day].length - 1} more` : ''}
                </Text>
              </View>
            ))}
          </>
        )}

        {!selectedGoal && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>👆 Select your goal above{'\n'}to get your personalized workout plan!</Text>
          </View>
        )}
        <View style={{height: 100}} />
      </ScrollView>
    );
  };

  // ===== ACHIEVEMENTS =====
  const AchievementsScreen = () => {
    const unlocked = achievements.filter(a => a.unlocked);
    const locked = achievements.filter(a => !a.unlocked);

    return (
      <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>🏆 Achievements</Text>

        <View style={styles.achSummary}>
          <Text style={styles.achSummaryNum}>{unlocked.length}</Text>
          <Text style={styles.achSummaryLabel}>of {achievements.length} unlocked</Text>
          <ProgressBar progress={unlocked.length / achievements.length} color={C.yellow} />
        </View>

        {unlocked.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>✅ UNLOCKED</Text>
            {unlocked.map(a => (
              <View key={a.id} style={[styles.achCard, styles.achCardUnlocked]}>
                <Text style={styles.achEmoji}>{a.emoji}</Text>
                <View style={styles.achInfo}>
                  <Text style={styles.achTitle}>{a.title}</Text>
                  <Text style={styles.achDesc}>{a.desc}</Text>
                  {a.unlockedDate && <Text style={styles.achDate}>Unlocked: {a.unlockedDate}</Text>}
                </View>
                <Text style={styles.achCheck}>✅</Text>
              </View>
            ))}
          </>
        )}

        <Text style={styles.sectionTitle}>🔒 LOCKED</Text>
        {locked.map(a => (
          <View key={a.id} style={styles.achCard}>
            <Text style={[styles.achEmoji, {opacity: 0.4}]}>{a.emoji}</Text>
            <View style={styles.achInfo}>
              <Text style={[styles.achTitle, {color: C.textSec}]}>{a.title}</Text>
              <Text style={styles.achDesc}>{a.desc}</Text>
            </View>
            <Text style={styles.achLock}>🔒</Text>
          </View>
        ))}
        <View style={{height: 100}} />
      </ScrollView>
    );
  };

  // ===== ADD WORKOUT =====
  const AddWorkoutScreen = () => (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
      <Text style={styles.screenTitle}>Log Workout</Text>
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
      <TouchableOpacity style={styles.btnPrimary} onPress={handleSaveWorkout}>
        <Text style={styles.btnText}>💾  SAVE WORKOUT</Text>
      </TouchableOpacity>
      <View style={{height: 100}} />
      <Modal visible={showTypePicker} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowTypePicker(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Workout Type</Text>
            {WORKOUT_TYPES.map(t => (
              <TouchableOpacity key={t.value} style={[styles.modalOption, selectedType === t.value && styles.modalOptionSelected]}
                onPress={() => {setSelectedType(t.value); setShowTypePicker(false);}}>
                <Text style={styles.modalOptionText}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );

  // ===== HISTORY =====
  const HistoryScreen = () => (
    <View style={styles.screen}>
      <Text style={styles.screenTitle}>Workout History</Text>
      <View style={styles.weeklyCard}>
        <View style={styles.weeklyItem}>
          <Text style={[styles.weeklyVal, {color: C.purple}]}>{weeklyWorkouts.length}</Text>
          <Text style={styles.weeklyLabel}>WORKOUTS</Text>
        </View>
        <View style={styles.weeklyItem}>
          <Text style={[styles.weeklyVal, {color: C.primary}]}>{weeklyCalories}</Text>
          <Text style={styles.weeklyLabel}>CALORIES</Text>
        </View>
        <View style={styles.weeklyItem}>
          <Text style={[styles.weeklyVal, {color: C.blue}]}>{weeklyMinutes}</Text>
          <Text style={styles.weeklyLabel}>MINUTES</Text>
        </View>
      </View>
      {workouts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No workouts yet!{'\n'}Start logging your fitness journey 💪</Text>
        </View>
      ) : (
        <FlatList data={workouts} keyExtractor={item => item.id}
          renderItem={({item}) => <WorkoutItem workout={item} onDelete={handleDeleteWorkout} />}
          showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 100}} />
      )}
    </View>
  );

  // ===== STEPS =====
  const StepsScreen = () => (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
      <Text style={styles.screenTitle}>Step Tracker</Text>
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
        <TouchableOpacity style={styles.btnAdd} onPress={handleAddSteps}>
          <Text style={styles.btnText}>ADD</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.btnReset} onPress={async () => {
        setSteps(0);
        await AsyncStorage.setItem(`steps_${today}`, '0');
        Alert.alert('Reset', 'Steps reset to 0');
      }}>
        <Text style={styles.btnResetText}>Reset Today's Steps</Text>
      </TouchableOpacity>
      <View style={{height: 100}} />
    </ScrollView>
  );

  // ===== BMI =====
  const BMIScreen = () => (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
      <Text style={styles.screenTitle}>⚖️ BMI Calculator</Text>
      <Text style={styles.label}>GENDER</Text>
      <View style={styles.genderRow}>
        <TouchableOpacity style={[styles.genderBtn, gender === 'Male' && styles.genderBtnActive]} onPress={() => setGender('Male')}>
          <Text style={[styles.genderText, gender === 'Male' && {color: C.text}]}>👨 Male</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.genderBtn, gender === 'Female' && styles.genderBtnActive]} onPress={() => setGender('Female')}>
          <Text style={[styles.genderText, gender === 'Female' && {color: C.text}]}>👩 Female</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.label}>HEIGHT (CM)</Text>
      <TextInput style={styles.input} placeholder="e.g. 170" placeholderTextColor={C.textHint} keyboardType="numeric" value={height} onChangeText={setHeight} />
      <Text style={styles.label}>WEIGHT (KG)</Text>
      <TextInput style={styles.input} placeholder="e.g. 65" placeholderTextColor={C.textHint} keyboardType="numeric" value={weight} onChangeText={setWeight} />
      <Text style={styles.label}>AGE (OPTIONAL)</Text>
      <TextInput style={styles.input} placeholder="e.g. 25" placeholderTextColor={C.textHint} keyboardType="numeric" value={age} onChangeText={setAge} />
      <TouchableOpacity style={styles.btnPrimary} onPress={handleCalculateBMI}>
        <Text style={styles.btnText}>⚖️  CALCULATE BMI</Text>
      </TouchableOpacity>
      {bmiResult && (
        <View style={{marginTop: 24}}>
          <View style={[styles.bmiResultCard, {borderColor: bmiResult.category.color}]}>
            <Text style={styles.bmiEmoji}>{bmiResult.category.emoji}</Text>
            <Text style={[styles.bmiValue, {color: bmiResult.category.color}]}>{bmiResult.bmi}</Text>
            <Text style={styles.bmiValueLabel}>BMI</Text>
            <Text style={[styles.bmiCategory, {color: bmiResult.category.color}]}>{bmiResult.category.label}</Text>
            <Text style={styles.bmiIdeal}>Ideal Weight: {bmiResult.ideal.min} - {bmiResult.ideal.max} kg</Text>
          </View>
          <View style={styles.dietCard}>
            <Text style={styles.dietTitle}>{bmiResult.diet.title}</Text>
            <Text style={styles.dietCalories}>Daily Calories: {bmiResult.diet.calories} kcal</Text>
            <Text style={styles.dietSectionTitle}>🍽️ Meal Plan</Text>
            {bmiResult.diet.meals.map((meal: any, i: number) => (
              <View key={i} style={styles.mealItem}>
                <Text style={styles.mealTime}>{meal.time}</Text>
                <Text style={styles.mealItems}>{meal.items}</Text>
              </View>
            ))}
            <Text style={styles.dietSectionTitle}>💡 Tips</Text>
            {bmiResult.diet.tips.map((tip: string, i: number) => (
              <Text key={i} style={styles.tipText}>{tip}</Text>
            ))}
            <View style={styles.exerciseCard2}>
              <Text style={styles.exerciseText}>{bmiResult.diet.exercise}</Text>
            </View>
          </View>
        </View>
      )}
      <View style={{height: 100}} />
    </ScrollView>
  );

  const NAV_ITEMS = [
    {key: 'dashboard', emoji: '🏠', label: 'Home'},
    {key: 'add', emoji: '➕', label: 'Log'},
    {key: 'water', emoji: '💧', label: 'Water'},
    {key: 'workout', emoji: '🤖', label: 'Coach'},
    {key: 'achievements', emoji: '🏆', label: 'Awards'},
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={C.bg} barStyle="light-content" />

      {screen === 'dashboard' && <DashboardScreen />}
      {screen === 'add' && <AddWorkoutScreen />}
      {screen === 'history' && <HistoryScreen />}
      {screen === 'steps' && <StepsScreen />}
      {screen === 'bmi' && <BMIScreen />}
      {screen === 'water' && <WaterScreen />}
      {screen === 'workout' && <WorkoutCoachScreen />}
      {screen === 'achievements' && <AchievementsScreen />}

      {/* Achievement Toast */}
      {newAchievement && (
        <Animated.View style={[styles.achToast, {opacity: fadeAnim}]}>
          <Text style={styles.achToastEmoji}>{newAchievement.emoji}</Text>
          <View>
            <Text style={styles.achToastTitle}>Achievement Unlocked!</Text>
            <Text style={styles.achToastDesc}>{newAchievement.title}</Text>
          </View>
        </Animated.View>
      )}

      {/* Bottom Nav */}
      <View style={styles.bottomNav}>
        {NAV_ITEMS.map(nav => (
          <TouchableOpacity key={nav.key} style={styles.navItem} onPress={() => setScreen(nav.key as any)}>
            <Text style={styles.navEmoji}>{nav.emoji}</Text>
            <Text style={[styles.navLabel, screen === nav.key && {color: C.primary}]}>{nav.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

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
    <TouchableOpacity onPress={() => onDelete(workout.id)}>
      <Text style={styles.deleteBtn}>🗑</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: C.bg},
  screen: {flex: 1, paddingHorizontal: 20},
  header: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 24},
  greeting: {fontSize: 22, fontWeight: 'bold', color: C.text},
  dateText: {fontSize: 13, color: C.textSec, marginTop: 2},
  streak: {fontSize: 13, color: C.primary, fontWeight: 'bold'},
  sectionTitle: {fontSize: 12, color: C.textSec, letterSpacing: 1.5, marginBottom: 12, marginTop: 4},
  sectionHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 8},
  seeAll: {fontSize: 13, color: C.primary},
  screenTitle: {fontSize: 22, fontWeight: 'bold', color: C.text, marginTop: 20, marginBottom: 24},
  statsGrid: {flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6, marginBottom: 24},
  statCard: {width: (width - 40 - 24) / 2, backgroundColor: C.card, borderRadius: 20, padding: 16, margin: 6},
  statEmoji: {fontSize: 28},
  statValue: {fontSize: 32, fontWeight: 'bold', marginTop: 4},
  statLabel: {fontSize: 11, color: C.textSec, letterSpacing: 1, marginTop: 2},
  progressBg: {height: 8, backgroundColor: '#2A2A3E', borderRadius: 10, marginTop: 10, overflow: 'hidden'},
  progressFill: {height: '100%', borderRadius: 10},
  workoutItem: {backgroundColor: C.card, borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 10},
  workoutEmoji: {fontSize: 28, width: 48, textAlign: 'center'},
  workoutInfo: {flex: 1, marginLeft: 12},
  workoutType: {fontSize: 16, fontWeight: 'bold', color: C.text},
  workoutDate: {fontSize: 12, color: C.textSec, marginTop: 2},
  workoutStats: {flexDirection: 'row', marginTop: 6},
  workoutStat: {fontSize: 12, marginRight: 12},
  deleteBtn: {fontSize: 20, padding: 4},
  emptyCard: {backgroundColor: C.card, borderRadius: 20, padding: 32, alignItems: 'center'},
  emptyText: {color: C.textSec, fontSize: 15, textAlign: 'center', lineHeight: 24},
  label: {fontSize: 12, color: C.textSec, letterSpacing: 1.5, marginBottom: 8, marginTop: 4},
  input: {backgroundColor: C.card2, borderRadius: 12, padding: 14, color: C.text, fontSize: 16, marginBottom: 20, borderWidth: 1, borderColor: C.divider},
  inputMulti: {height: 100, textAlignVertical: 'top'},
  picker: {backgroundColor: C.card2, borderRadius: 12, padding: 14, marginBottom: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: C.divider},
  pickerText: {color: C.text, fontSize: 16},
  pickerArrow: {color: C.textSec},
  btnPrimary: {backgroundColor: C.primary, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8},
  btnText: {color: '#fff', fontSize: 16, fontWeight: 'bold'},
  btnAdd: {backgroundColor: C.primary, borderRadius: 12, padding: 14, alignItems: 'center', justifyContent: 'center'},
  btnReset: {backgroundColor: C.card, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 16, borderWidth: 1, borderColor: C.divider},
  btnResetText: {color: C.red, fontSize: 14},
  notificationCard: {backgroundColor: C.card, borderRadius: 20, padding: 18, marginTop: 20, borderWidth: 1, borderColor: C.divider, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  notificationCardActive: {borderColor: C.primary},
  notificationTitle: {fontSize: 16, fontWeight: 'bold', color: C.text},
  notificationText: {fontSize: 13, color: C.textSec, lineHeight: 20, marginTop: 4, maxWidth: '80%'},
  notificationAction: {fontSize: 14, color: C.primary, fontWeight: 'bold'},
  modalOverlay: {flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end'},
  modalContent: {backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 40},
  modalTitle: {fontSize: 18, fontWeight: 'bold', color: C.text, marginBottom: 16, textAlign: 'center'},
  modalOption: {padding: 14, borderRadius: 12, marginBottom: 4},
  modalOptionSelected: {backgroundColor: C.card2},
  modalOptionText: {color: C.text, fontSize: 16},
  weeklyCard: {backgroundColor: C.card, borderRadius: 20, padding: 16, flexDirection: 'row', marginBottom: 20},
  weeklyItem: {flex: 1, alignItems: 'center'},
  weeklyVal: {fontSize: 24, fontWeight: 'bold'},
  weeklyLabel: {fontSize: 11, color: C.textSec, letterSpacing: 1, marginTop: 4},
  stepsCard: {backgroundColor: C.card, borderRadius: 20, padding: 32, alignItems: 'center', marginBottom: 24},
  stepsEmoji: {fontSize: 56},
  stepsCount: {fontSize: 64, fontWeight: 'bold', color: C.accent, marginTop: 8},
  stepsLabel: {fontSize: 16, color: C.textSec},
  stepsGoal: {fontSize: 13, color: C.textSec, marginTop: 8},
  stepsInputRow: {flexDirection: 'row', alignItems: 'center'},
  bottomNav: {flexDirection: 'row', backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingVertical: 8, elevation: 16},
  navItem: {flex: 1, alignItems: 'center', paddingVertical: 8},
  navEmoji: {fontSize: 20},
  navLabel: {fontSize: 10, color: C.textSec, marginTop: 2},
  bmiQuickCard: {backgroundColor: C.card2, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, borderWidth: 1, borderColor: C.primary},
  bmiQuickTitle: {fontSize: 16, fontWeight: 'bold', color: C.text},
  bmiQuickSub: {fontSize: 12, color: C.textSec, marginTop: 4},
  bmiQuickArrow: {fontSize: 24, color: C.primary},
  genderRow: {flexDirection: 'row', marginBottom: 20, gap: 12},
  genderBtn: {flex: 1, backgroundColor: C.card2, borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: C.divider},
  genderBtnActive: {backgroundColor: C.primary, borderColor: C.primary},
  genderText: {fontSize: 16, color: C.textSec, fontWeight: 'bold'},
  bmiResultCard: {backgroundColor: C.card, borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16, borderWidth: 2},
  bmiEmoji: {fontSize: 48},
  bmiValue: {fontSize: 64, fontWeight: 'bold', marginTop: 8},
  bmiValueLabel: {fontSize: 16, color: C.textSec},
  bmiCategory: {fontSize: 22, fontWeight: 'bold', marginTop: 8},
  bmiIdeal: {fontSize: 14, color: C.textSec, marginTop: 8},
  dietCard: {backgroundColor: C.card, borderRadius: 20, padding: 20, marginBottom: 16},
  dietTitle: {fontSize: 18, fontWeight: 'bold', color: C.text, marginBottom: 4},
  dietCalories: {fontSize: 13, color: C.accent, marginBottom: 16},
  dietSectionTitle: {fontSize: 14, fontWeight: 'bold', color: C.primary, marginBottom: 10, marginTop: 8},
  mealItem: {backgroundColor: C.card2, borderRadius: 12, padding: 12, marginBottom: 8},
  mealTime: {fontSize: 13, fontWeight: 'bold', color: C.accent, marginBottom: 4},
  mealItems: {fontSize: 13, color: C.textSec, lineHeight: 20},
  tipText: {fontSize: 13, color: C.textSec, marginBottom: 6, lineHeight: 20},
  exerciseCard2: {backgroundColor: C.card2, borderRadius: 12, padding: 14, marginTop: 12},
  exerciseText: {fontSize: 14, color: C.purple, fontWeight: 'bold', lineHeight: 22},
  // Quick Actions
  quickRow: {flexDirection: 'row', marginHorizontal: -6, marginBottom: 16},
  quickCard: {flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 12, margin: 6, alignItems: 'center', borderWidth: 1},
  quickEmoji: {fontSize: 24},
  quickLabel: {fontSize: 11, color: C.textSec, marginTop: 4},
  quickVal: {fontSize: 12, fontWeight: 'bold', marginTop: 2},
  // Water
  waterMainCard: {backgroundColor: C.card, borderRadius: 20, padding: 28, alignItems: 'center', marginBottom: 24},
  waterEmoji: {fontSize: 56},
  waterCount: {fontSize: 64, fontWeight: 'bold', color: C.blue, marginTop: 8},
  waterLabel: {fontSize: 16, color: C.textSec},
  waterGoal: {fontSize: 13, color: C.textSec, marginTop: 4},
  waterPercent: {fontSize: 14, fontWeight: 'bold', marginTop: 8},
  glassGrid: {flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6, marginBottom: 24},
  glassIcon: {width: (width - 40 - 48) / 4, backgroundColor: C.card, borderRadius: 14, padding: 12, margin: 6, alignItems: 'center', borderWidth: 1, borderColor: C.divider},
  glassIconFilled: {borderColor: C.blue, backgroundColor: C.card2},
  glassEmoji: {fontSize: 24},
  glassNum: {fontSize: 12, marginTop: 4, fontWeight: 'bold'},
  waterBtns: {marginBottom: 24},
  waterBenefits: {backgroundColor: C.card, borderRadius: 20, padding: 20, marginBottom: 16},
  // AI Workout
  goalGrid: {flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6, marginBottom: 20},
  goalBtn: {backgroundColor: C.card, borderRadius: 12, padding: 12, margin: 6, borderWidth: 1, borderColor: C.divider},
  goalBtnActive: {backgroundColor: C.primary, borderColor: C.primary},
  goalBtnText: {color: C.text, fontSize: 14, fontWeight: 'bold'},
  todayPlanHeader: {backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  todayPlanDay: {fontSize: 18, fontWeight: 'bold', color: C.text},
  todayPlanGoal: {fontSize: 14, fontWeight: 'bold'},
  exerciseCard: {backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: C.divider},
  exerciseHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8},
  exerciseName: {fontSize: 16, fontWeight: 'bold', color: C.text, flex: 1},
  exerciseBadge: {backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4},
  exerciseBadgeText: {color: '#fff', fontSize: 12, fontWeight: 'bold'},
  exerciseDetails: {flexDirection: 'row', gap: 16},
  exerciseDetail: {},
  exerciseDetailLabel: {fontSize: 10, color: C.textSec, letterSpacing: 1},
  exerciseDetailVal: {fontSize: 14, fontWeight: 'bold', color: C.accent, marginTop: 2},
  weekDayCard: {backgroundColor: C.card, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.divider},
  weekDayName: {fontSize: 14, fontWeight: 'bold', color: C.text, width: 90},
  weekDayExercises: {fontSize: 13, color: C.textSec, flex: 1},
  // Achievements
  achSummary: {backgroundColor: C.card, borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 24},
  achSummaryNum: {fontSize: 48, fontWeight: 'bold', color: C.yellow},
  achSummaryLabel: {fontSize: 16, color: C.textSec, marginBottom: 12},
  achCard: {backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.divider},
  achCardUnlocked: {borderColor: C.yellow},
  achEmoji: {fontSize: 32, width: 48, textAlign: 'center'},
  achInfo: {flex: 1, marginLeft: 12},
  achTitle: {fontSize: 16, fontWeight: 'bold', color: C.text},
  achDesc: {fontSize: 13, color: C.textSec, marginTop: 2},
  achDate: {fontSize: 11, color: C.yellow, marginTop: 4},
  achCheck: {fontSize: 20},
  achLock: {fontSize: 20},
  achToast: {position: 'absolute', top: 60, left: 20, right: 20, backgroundColor: C.card, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.yellow, elevation: 20},
  achToastEmoji: {fontSize: 32, marginRight: 12},
  achToastTitle: {fontSize: 12, color: C.yellow, fontWeight: 'bold'},
  achToastDesc: {fontSize: 16, color: C.text, fontWeight: 'bold'},
});
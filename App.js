import React, { useMemo, useState, useCallback } from 'react';
import { Animated, StatusBar, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


import {

  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  Pressable,
  Switch,
} from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Modal from 'react-native-modal';
import { HORIZONTAL } from 'react-native/types_generated/Libraries/Components/ScrollView/ScrollViewContext';

// Mock Data

const CATEGORY_TABS = [
  { key: 'STARTER', label: 'Starter' },
  { key: 'MAIN COURSE', label: 'Main Course' },
  { key: 'DESSERT', label: 'Dessert' },
  { key: 'SIDES', label: 'Sides' },
];

const CATEGORY_META = {
  1: {
    id: 1,
    
    image:
      'https://storage.googleapis.com/chefkartimages/customer_app_assets/star_chef/north_indian.png',
    isRecommendedForMealSuggestion: true,
  },
};
// Generate 30 dishes for Main Course (VEG)
const mainCourseDishes = Array.from({ length: 30 }).map((_, i) => ({
  categoryId: 1,
  mealType: 'MAIN COURSE',
  type: i % 5 === 0 ? 'NON_VEG' : 'VEG', // sprinkle some non-veg for filter 
  description:
    'Paneer cubes in spicy onion gravy with onions and capsicum cubes.',
  image: null, // will fall back to category image
  category: CATEGORY_META[1],
  dishType: 'CURRY',
  forChefit: true,
  forParty: true,
  nameHi: '',
  nameBn: '',
  id: i + 1,
  name: `Kadhai Paneer ${i + 1}`,
}));

// A few items 
const starterDishes = [
  {
    id: 101,
    name: 'Hara Bhara Kebab',
    description: 'Spinach & peas cutlets, crispy outside.',
    type: 'VEG',
    mealType: 'STARTER',
    image: null,
    categoryId: 1,
    category: CATEGORY_META[1],
  },
  {
    id: 102,
    name: 'Chicken Tikka',
    description: 'Juicy boneless chicken marinated & grilled.',
    type: 'NON_VEG',
    mealType: 'STARTER',
    image: null,
    categoryId: 1,
    category: CATEGORY_META[1],
  },
];

const dessertDishes = [
  {
    id: 201,
    name: 'Gulab Jamun',
    description: 'Soft khoya dumplings soaked in sugar syrup.',
    type: 'VEG',
    mealType: 'DESSERT',
    image: null,
    categoryId: 1,
    category: CATEGORY_META[1],
  },
  {
    id: 202,
    name: 'Rasmalai',
    description: 'Cottage cheese patties in saffron milk.',
    type: 'VEG',
    mealType: 'DESSERT',
    image: null,
    categoryId: 1,
    category: CATEGORY_META[1],
  },
];

const sidesDishes = [
  {
    id: 301,
    name: 'Butter Naan',
    description: 'Soft leavened flatbread with butter.',
    type: 'VEG',
    mealType: 'SIDES',
    image: null,
    categoryId: 1,
    category: CATEGORY_META[1],
  },
  {
    id: 302,
    name: 'Jeera Rice',
    description: 'Fragrant basmati rice tempered with cumin.',
    type: 'VEG',
    mealType: 'SIDES',
    image: null,
    categoryId: 1,
    category: CATEGORY_META[1],
  },
];

const ALL_DISHES = [
  ...starterDishes,
  ...mainCourseDishes,
  ...dessertDishes,
  ...sidesDishes,
];

// Mock Ingredients 
const MOCK_INGREDIENTS = [
  { name: 'Cauliflower', qty: '01 Pc' },
  { name: 'Mustard Oil', qty: '1/2 litres' },
  { name: 'Cauliflower', qty: '01 Pc' },
  { name: 'Tomato', qty: '01 Pc' },
];


// UI Helpers

const pill = (text, active) => (
  <View style={[styles.pill, active && styles.pillActive]}>
    <Text style={[styles.pillText, active && styles.pillTextActive]}>{text}</Text>
  </View>
);

const CountBadge = ({ count }) => (
  <View style={styles.badge}>
    <Text style={styles.badgeText}>{count}</Text>
  </View>
);


// Screens

function MenuScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('MAIN COURSE');
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [nonVegOnly, setNonVegOnly] = useState(false);
  const [selected, setSelected] = useState({}); 
  const [selectedDish, setSelectedDish] = useState(null);


  const byTab = useMemo(
    () => ALL_DISHES.filter((d) => d.mealType === activeTab),
    [activeTab]
  );

  const filtered = useMemo(() => {
    let list = byTab;
    if (vegOnly && !nonVegOnly) list = list.filter((d) => d.type === 'VEG');
    if (nonVegOnly && !vegOnly) list = list.filter((d) => d.type === 'NON_VEG');
    if (vegOnly && nonVegOnly) list = list;
    const q = search.trim().toLowerCase();
    if (q) list = list.filter((d) => d.name.toLowerCase().includes(q));
    return list;
  }, [byTab, vegOnly, nonVegOnly, search]);

  const onToggleSelect = useCallback((id) => {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const perCategorySelectedCounts = useMemo(() => {
    const counts = { STARTER: 0, 'MAIN COURSE': 0, DESSERT: 0, SIDES: 0 };
    Object.keys(selected).forEach((idStr) => {
      if (!selected[idStr]) return;
      const dish = ALL_DISHES.find((d) => d.id === Number(idStr));
      if (dish) counts[dish.mealType] += 1;
    });
    return counts;
  }, [selected]);

  const totalSelected = useMemo(
    () => Object.values(selected).filter(Boolean).length,
    [selected]
  );
const renderDish = ({ item }) => {
  const isSelected = !!selected[item.id];
  const imgSrc = item.image
    ? { uri: item.image }
    : { uri: item?.category?.image };

  return (
    <TouchableOpacity onPress={() => setSelectedDish(item)} style={styles.card}>
      <View style={styles.cardRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.categoryTitle}>{item?.category?.name}</Text>
          <View style={styles.cardHeader}>
            <Text style={styles.dishName}>{item.name}</Text>
            <View style={styles.dotVegWrap}>
              <View style={styles.square}>
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: item.type === 'VEG' ? '#22c55e' : '#ef4444' }
                  ]}
                />
              </View>
            </View>
          </View>
          <Text numberOfLines={2} style={styles.dishDesc}>
            {item.description}
          </Text>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              navigation.navigate('Ingredient', { dish: item });
            }}
            style={styles.ingredientRow}
          >
            <Image
              source={{
                uri: 'https://cdn-icons-png.flaticon.com/512/1046/1046857.png',
              }}
              style={{ width: 16, height: 16, marginRight: 6 }}
            />
            <Text style={styles.ingredientLink}>Ingredient</Text>
          </Pressable>
        </View>

        <View style={styles.imageWrap}>
          <Image source={imgSrc} style={styles.cardImage} resizeMode="cover" />

          {/* Overlay Add/Remove Button */}
          <TouchableOpacity
            style={[styles.overlayBtn, isSelected ? styles.btnRemove : styles.btnAdd]}
            onPress={(e) => {
              e.stopPropagation(); // Prevents the parent TouchableOpacity from firing
              onToggleSelect(item.id);
            }}
          >
            <Text
              style={[
                styles.overlayBtnText,
                isSelected ? styles.removeText : styles.addText,
              ]}
            >
              {isSelected ? "Remove" : "Add +"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};
  

   return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#fff"
        translucent={true}
      />
      {/* Search Bar */}
<View style={styles.searchWrap}>
  <View style={styles.searchContainer}>
      {/* Your existing Menu UI here */}
      <View>
        <Text style={{ fontSize: 20 }}> {"<"} </Text>
      </View>
    

    {/* Search Input */}
    <TextInput
      placeholder="  Search dish for your party..."
      placeholderTextColor="#1C1C1C"
      value={search}
      onChangeText={setSearch}
      style={styles.searchInput}
    />

    {/* Search Icon */}
    <TouchableOpacity onPress={() => console.log("Search pressed")}>
      <Image
        source={{ uri: "https://cdn-icons-png.flaticon.com/512/622/622669.png" }}
        style={styles.searchIcon}
      />
    </TouchableOpacity>
  </View>
</View>


      {/* Category Tabs with counts */}
      <View style={styles.tabsRow}>
        {CATEGORY_TABS.map((t) => {
          const active = activeTab === t.key;
          const count = perCategorySelectedCounts[t.key] || 0;
          return (
            <Pressable key={t.key} onPress={() => setActiveTab(t.key)} style={styles.tabBtn}>
              {pill(
                `${t.label}${count ? ` ${count}` : ''}`,
                active
              )}
            </Pressable>
          );
        })}
      </View>
{/* Main Course Count + Veg/Non-Veg Filters */}
<View style={styles.filterRow}>
  <View style={styles.selectedCountWrap}>
    <Text style={styles.selectedCountText}>
      Main Courses Selected ({perCategorySelectedCounts['MAIN COURSE'] || 0})
    </Text>
    
 
    <Text style={styles.northIndiaText}>
      North India
    </Text>
  </View>
  







{/* Veg Filter Button */}
{/* Veg Filter Button */}
<View style={styles.toggleContainer}>
  {/* Veg Filter Button */}
  <Pressable
    style={[
      styles.togglePill,
      vegOnly && { borderColor: '#ffffff' },
    ]}
    onPress={() => setVegOnly((prev) => !prev)}
  >
    <View
      style={[
        styles.toggleSquare,
        { backgroundColor: '#fff', borderColor: '#539A64' },
        vegOnly && { transform: [{ translateX: 15 }] },
      ]}
    >
      <View
        style={[
          styles.toggleDot,
          { backgroundColor: '#539A64' },
        ]}
      />
    </View>
  </Pressable>

  {/* Non-Veg Filter Button */}
  <Pressable
    style={[
      styles.togglePill,
      nonVegOnly && { borderColor: '#ffffff' },
    ]}
    onPress={() => setNonVegOnly((prev) => !prev)}
  >
    <View
      style={[
        styles.toggleSquare,
        { backgroundColor: '#fff', borderColor: '#E2574C' },
        nonVegOnly && { transform: [{ translateX: 15 }] },
      ]}
    >
      <View
        style={[
          styles.toggleDot,
          { backgroundColor: '#E2574C' },
        ]}
      />
    </View>
  </Pressable>
</View>
</View>



{/* List */}
<FlatList
  data={filtered}
  keyExtractor={(item) => String(item.id)}
  renderItem={renderDish}
  contentContainerStyle={{ paddingBottom: 120, paddingHorizontal: 16 }}
  ItemSeparatorComponent={() => (
    <View style={styles.itemSeparator} />
  )}
/>

    {/* Dish Detail Modal */}
<Modal
  isVisible={!!selectedDish} // `!!` converts the object to a boolean
  onBackdropPress={() => setSelectedDish(null)} // Closes the modal when clicking outside
  style={{ justifyContent: "flex-end", margin: 0 }}
>
  <View
    style={{
      backgroundColor: "#fff",
      padding: 16,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
    }}
  >
    {selectedDish && (
      <>
        {/* Dish Image */}
        <Image
          source={
            selectedDish.image
              ? { uri: selectedDish.image }
              : { uri: selectedDish?.category?.image }
          }
          style={{
            width: "100%",
            height: 180,
            borderRadius: 12,
            marginBottom: 12,
          }}
          resizeMode="cover"
        />

        {/* Header Row → Name + Veg/Non-Veg + Button */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={{ fontSize: 18, fontWeight: "700" }}>
              {selectedDish.name}
            </Text>

            {/* Veg/Non-Veg Symbol */}
            <View
              style={{
                width: 16,
                height: 16,
                borderWidth: 1,
                borderColor: "#000",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 2,
                marginLeft: 8,
              }}
            >
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 50,
                  backgroundColor:
                    selectedDish.type === "VEG" ? "#539A64" : "#E2574C",
                }}
              />
            </View>
          </View>

          {/* Add / Remove Button */}
          <TouchableOpacity
            style={[
              styles.detailBtn,
              selected[selectedDish.id] ? styles.btnRemove : styles.btnAdd,
            ]}
            onPress={() => {
              onToggleSelect(selectedDish.id);
              setSelectedDish(null);
            }}
          >
            <Text
              style={[
                styles.overlayBtnText,
                selected[selectedDish.id] ? styles.removeText : styles.addText,
              ]}
            >
              {selected[selectedDish.id] ? "Remove" : "Add +"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Description */}
        <Text style={{ color: "#6B7280", marginBottom: 12 }}>
          {selectedDish.description}
        </Text>

        {/* Ingredient Row */}
        <Pressable
          onPress={() =>
            navigation.navigate("Ingredient", { dish: selectedDish })
          }
          style={{ flexDirection: "row", alignItems: "center" }}
        >
          <Image
            source={{
              uri: "https://cdn-icons-png.flaticon.com/512/1046/1046857.png",
            }}
            style={{ width: 18, height: 18, marginRight: 6 }}
          />
          <Text style={{ color: "#f97316", fontWeight: "600" }}>Ingredient</Text>
        </Pressable>
      </>
    )}
  </View>
</Modal>




    {/* Bottom Bar */}
<View style={styles.bottomBar}>
  {/* Top Row */}
  <View style={styles.topRow}>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Text style={styles.bottomCountLabel}>Total Dish Selected </Text>
      <CountBadge count={totalSelected} />
    </View>
    <Text style={styles.arrow}>{'>'}</Text>
  </View>

  {/* Full-width Continue Button */}
  <TouchableOpacity style={styles.continueBtn}>
    <Text style={styles.continueText}>Continue</Text>
  </TouchableOpacity>
</View>

</SafeAreaView>
); 
};

function IngredientScreen({ route, navigation }) {
  const dish = route.params?.dish;
  const imgSrc = dish?.image ? { uri: dish.image } : { uri: dish?.category?.image };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backArrow}>{'<'}</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Ingredient list</Text>
      </View>

      <View style={styles.mainContainer}>
        {/* Top Section: Text on the left, Image on the right */}
        <View style={styles.topSection}>
          <View style={styles.textDetailsLeft}>
            <Text style={styles.ingDishTitle}>{dish?.name}</Text>
            <Text style={styles.ingDishDesc}>{dish?.description}</Text>
          </View>
          <View style={styles.imageDetailsRight}>
            <View style={styles.heroImageWrap}>
              <Image source={imgSrc} style={styles.heroImage} resizeMode="cover" />
              <Image
                source={{ uri: 'https://storage.googleapis.com/chefkartimages/customer_app_assets/star_chef/north_indian.png', }}
                style={styles.heroImageOverlay}
              />
            </View>
          </View>
        </View>

        {/* Bottom Section: Ingredients list (full width) */}
        <View style={styles.bottomSection}>
          <Text style={styles.ingSectionTitle}>Ingredients</Text>
          <Text style={styles.ingForPeople}>For 2 people</Text>
          {MOCK_INGREDIENTS.map((it, idx) => (
            <View key={idx} style={styles.ingRow}>
              <Text style={styles.ingName}>{it.name}</Text>
              <Text style={styles.ingQty}>{it.qty}</Text>
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}


// App Entry

const Stack = createNativeStackNavigator();


export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Menu" component={MenuScreen} />
        <Stack.Screen name="Ingredient" component={IngredientScreen} />
        <Stack.Screen name="DishDetail" component={DishDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
function DishDetailScreen({ route }) {
  const { dish } = route.params;
  const imgSrc = dish?.image ? { uri: dish.image } : { uri: dish?.category?.image };

  return (
    <View style={{ flex: 1, backgroundColor: '#fff', padding: 16 }}>
      {/* Big Image */}
      <Image source={imgSrc} style={{ width: '100%', height: 220, borderRadius: 16 }} resizeMode="cover" />

      {/* Dish Name + Veg/Non-Veg */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
        <Text style={{ fontSize: 18, fontWeight: '700' }}>{dish.name}</Text>
        <View style={styles.square}>
          <View
            style={[
              styles.dot,
              { backgroundColor: dish.type === 'VEG' ? '#539A64' : '#E2574C' },
            ]}
          />
        </View>
      </View>

      {/* Description */}
      <Text style={{ marginTop: 6, color: '#374151' }}>{dish.description}</Text>

      {/* Ingredient link */}
      <TouchableOpacity style={{ marginTop: 10 }}>
        <Text style={{ color: '#f97316', fontWeight: '600' }}>Ingredient</Text>
      </TouchableOpacity>

      {/* Add / Remove button */}
      <TouchableOpacity
        style={[styles.detailBtn, dish.isSelected ? styles.btnRemove : styles.btnAdd]}
      >
        <Text style={[styles.overlayBtnText, dish.isSelected ? styles.removeText : styles.addText]}>
          {dish.isSelected ? 'Remove' : 'Add +'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}



// Styles (approximated to match the provided mock)

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  searchWrap: {
  paddingHorizontal: 16,
  paddingTop: 8,
  
},
searchContainer: {
  flexDirection: "row",
  alignItems: "center",
  borderRadius: 12,
  backgroundColor: "#ffffff",
  borderWidth: 1,
  borderColor: '#0f0f10ff',
  paddingHorizontal: 10,
  paddingVertical: 8,
},
backArrow: {
  fontSize: 18,
  color: "#374151",
  marginRight: 8,
},
detailBtn: {
  marginTop: 20,
  paddingVertical: 10,
  paddingHorizontal: 20,
  borderRadius: 8,
  alignItems: 'center',
},

searchInput: {
  flex: 1,
  fontSize: 14,
  color: "#111827",
},
searchIcon: {
  width: 18,
  height: 18,
  tintColor: "#374151",
},

  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  tabBtn: { marginRight: 8 },
pill: {
  backgroundColor: '#ffffff',
  borderColor: '#E5E7EB',
  borderWidth: 0.5,
  borderRadius: 8,
  paddingVertical: 6,
  paddingHorizontal: 15,

  },
  
  pillActive: {
    backgroundColor: '#FF941A',
    borderColor: '#FF941A',
  },
  pillText: { fontSize: 12, color: '#1C1C1C' },
  pillTextActive: { color: '#ffffff', fontWeight: '600' },

 filterRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
},

filterRight: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 16, // space between veg and non-veg filters
},

filterItem: {
  flexDirection: 'row',
  alignItems: 'center',
},
  filterLabel: { marginRight: 6, color: '#374151' },
 
  badge: {
    
    
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 6,
  },
  badgeText: { color: 'black', fontSize: 12, fontWeight: '700' },

  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
   
    padding: 12,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  categoryTitle: { color: '#111827', fontWeight: '700', marginBottom: 6 },
  dishName: { fontSize: 16, fontWeight: '700', color: '#111827' },
  dotVegWrap: { marginLeft: 6 },
  dotVeg: { width: 10, height: 10, borderRadius: 5 },
  dishDesc: { color: '#6B7280', marginTop: 6 },
  ingredientRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  ingredientLink: { color: '#F59E0B', fontWeight: '600' },
  cardImage: { width: '100%', height: '100%', borderRadius: 12, backgroundColor: '#F3F4F6' },

  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  actionBtn: {
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  btnAdd: {
    backgroundColor: '#FFFFFF',
  },
  btnRemove: {
    backgroundColor: '#FFFFFF',
  },
  addText: {
  color: '#73AE78',       
},


  actionBtnText: { color: '#73AE78', fontWeight: '700' },
  removeText: { color: '#FF941A', fontWeight: '700', fontStyle: 'bold' },

  bottomBar: {
  position: 'absolute',
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: '#fff',
  borderTopWidth: 1,
  borderColor: '#E5E7EB',
  padding: 12,
},

topRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 10,
},

bottomCountLabel: {
  fontWeight: '600',
  color: '#374151',
},

arrow: {
  fontSize: 18,
  color: '#374151',
},
continueBtn: {
  backgroundColor: '#111827',
  paddingVertical: 12,
  borderRadius: 8,
  alignItems: 'center',
  marginHorizontal: 28, // creates equal space left & right
  marginBottom: 10,    // gives space from bottom
},


continueText: {
  color: 'white',
  fontWeight: '700',
  fontSize: 16,
},

square: {
  width: 16,
  height: 16,
  borderWidth: 1,
  borderColor: '#374151',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 2,
},
dot: {
  width: 8,
  height: 8,
  borderRadius: 4,
},
circle: {
  width: 26,
  height: 26,
  borderRadius: 13,
  borderWidth: 1,
  borderColor: '#D1D5DB', // gray border when not active
  alignItems: 'center',
  justifyContent: 'center',
  marginHorizontal: 6,
},


 selectedCountWrap: {
    flexDirection: 'column', // 👈 important, stacks texts vertically
    alignItems: 'center',
    gap: 8,
    marginLeft: 25,
  },

selectedCountText: {
  fontSize: 16,
  fontWeight: '600',
  color: '#111827',
  marginBottom: 12,
  marginTop: 30,
  marginLeft: 0,
 
},

northIndiaText: {
  fontSize: 15,
  fontWeight: '600',
  color: '#1C1C1C',
  marginTop: 10,
  marginBottom: 2,
  marginLeft: -110,   // 👈 gap after previous liner
},



imageWrap: {
  position: 'relative',
  width: 115, // match your screenshot size
  height: 115,
  borderRadius: 12,
  overflow: 'hidden',
  backgroundColor: '#F3F4F6',
},



overlayBtn: {
  position: 'absolute',
  bottom: 6,
  left: '50%',
  transform: [{ translateX: -44 }, { translateY: 15 }],
  paddingVertical: 8,
  paddingHorizontal: 16,
  borderRadius: 6,
  alignItems: 'center',
  color: '#73Ae78',
  width: 89,

  height: 35,
  
},
overlayBtnText: {
  fontWeight: '700',
  fontSize: 14,
  fontStyle: 'bold',

    
},


 // ... (your existing component code)

// Add these new styles
  // ... (all of your existing styles like safe, searchWrap, card, etc.)

  // --- New styles for the Ingredient Screen ---
 
  // ... (keep all your existing styles)

  // --- Updated styles for the Ingredient Screen ---
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  backButton: {
    paddingRight: 10,
  },
 
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  mainContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  topSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20, // Space between top and bottom sections
  },
  textDetailsLeft: {
    flex: 0.6,
    paddingRight: 15,
  },
  imageDetailsRight: {
    flex: 0.4,
    alignItems: 'flex-end',
  },
  heroImageWrap: {
    width: '100%',
    height: 180, // Reduced height for better proportion
    borderRadius: 20,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroImageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  bottomSection: {
    // This section flows below the topSection, taking full width
    flex: 1,
  },
  ingDishTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  ingDishDesc: {
    color: '#6B7280',
    marginTop: 6,
    marginBottom: 16,
  },
  ingSectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  ingForPeople: {
    color: '#6B7280',
    marginBottom: 12,
  },
  ingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#F3F4F6',
  },
  ingName: {
    color: '#111827',
    fontSize: 14,
  },
  ingQty: {
    color: '#374151',
    fontSize: 14,
  },


  // ---------------- New Styles for Toggle Switch ----------------
toggleContainer: {
  flexDirection: 'row',   // side by side
  alignItems: 'center',
  gap: 12,
  marginBottom: 12,
  marginTop: -10,                // RN 0.71+ (for spacing between pills)
},

togglePill: {
  width: 48,
  height: 26,
  borderRadius: 13,
  borderWidth: 2,
  borderColor: '#E5E7EB',
  backgroundColor: '#F3F4F6',
  justifyContent: 'center',
  paddingHorizontal: 2,
},

toggleSquare: {
  width: 22,
  height: 22,
  borderRadius: 6,
  borderWidth: 2,
  justifyContent: 'center',
  alignItems: 'center',
},

toggleDot: {
  width: 10,
  height: 10,
  borderRadius: 5,
},

toggleSquareActive: {
    borderColor: '#22c55e',
    backgroundColor: '#fff',
},
itemSeparator: {
  height: 1,
  width: 304,          // fixed width as you asked
  backgroundColor: '#E5E7EB', // light gray like borders
  alignSelf: 'center', // center the line under the dish
  marginVertical: 12,  // space between dish and line
},


 
  toggleDotActive: {
    
  },
});
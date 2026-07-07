import type { MealType, MealTypeInfo, Profile, Recipe, SlotRole, Template } from './types'

export const mealTypes: MealTypeInfo[] = [
  { key: 'breakfast', label: '早餐', symbol: '早' },
  { key: 'lunch', label: '午餐', symbol: '午' },
  { key: 'dinner', label: '晚餐', symbol: '晚' }
]

export const defaultProfile: Profile = {
  childAgeRange: '7-12',
  enabledMeals: ['breakfast', 'lunch', 'dinner'],
  frequency: 'weekend_holiday',
  allergies: [],
  avoidItems: [],
  defaultMaxMinutesByMeal: {
    breakfast: 15,
    lunch: 30,
    dinner: 45
  },
  defaultTemplateByMeal: {
    breakfast: 'tpl-breakfast-two',
    lunch: 'tpl-lunch-simple',
    dinner: 'tpl-dinner-two'
  },
  otherInputs: []
}

export const templates: Template[] = [
  {
    id: 'tpl-breakfast-two',
    name: '早餐两件套',
    mealTypes: ['breakfast'],
    maxMinutes: 15,
    slots: [
      { id: 'bf-staple', role: 'staple', label: '主食', required: true },
      { id: 'bf-pairing', role: 'pairing', label: '搭配', required: true }
    ],
    tags: ['快手', '低操作']
  },
  {
    id: 'tpl-breakfast-three',
    name: '早餐三件套',
    mealTypes: ['breakfast'],
    maxMinutes: 15,
    slots: [
      { id: 'bf3-staple', role: 'staple', label: '主食', required: true },
      { id: 'bf3-main', role: 'main', label: '蛋白', required: true },
      { id: 'bf3-pairing', role: 'pairing', label: '奶/水果', required: true }
    ],
    tags: ['早餐', '营养均衡']
  },
  {
    id: 'tpl-one-bowl',
    name: '一碗搞定',
    mealTypes: ['breakfast', 'lunch'],
    maxMinutes: 25,
    slots: [
      { id: 'bowl-staple', role: 'staple', label: '主食', required: true },
      { id: 'bowl-main', role: 'main', label: '蛋白', required: true },
      { id: 'bowl-veg', role: 'vegetable', label: '蔬菜', required: true }
    ],
    tags: ['一碗搞定', '少收拾']
  },
  {
    id: 'tpl-lunch-simple',
    name: '午餐简餐',
    mealTypes: ['lunch'],
    maxMinutes: 30,
    slots: [
      { id: 'lunch-staple', role: 'staple', label: '主食', required: true },
      { id: 'lunch-main', role: 'main', label: '主菜', required: true },
      { id: 'lunch-side', role: 'side', label: '配菜', required: true }
    ],
    tags: ['简餐', '快手']
  },
  {
    id: 'tpl-dinner-two',
    name: '一荤一素',
    mealTypes: ['dinner'],
    maxMinutes: 40,
    slots: [
      { id: 'dinner-main', role: 'main', label: '主菜', required: true },
      { id: 'dinner-veg', role: 'vegetable', label: '蔬菜', required: true }
    ],
    tags: ['家常', '晚餐']
  },
  {
    id: 'tpl-dinner-soup',
    name: '一荤一素一汤',
    mealTypes: ['dinner'],
    maxMinutes: 45,
    slots: [
      { id: 'dinner3-main', role: 'main', label: '主菜', required: true },
      { id: 'dinner3-veg', role: 'vegetable', label: '蔬菜', required: true },
      { id: 'dinner3-soup', role: 'soup', label: '汤/小菜', required: true }
    ],
    tags: ['周末', '完整晚餐']
  }
]

function makeRecipe({
  id,
  name,
  mealTypes: recipeMealTypes,
  slotRoles,
  mainIngredients,
  methods,
  minutes,
  tasteTags,
  childFriendlyLevel = 3,
  equipment = ['普通锅具'],
  allergens = []
}: {
  id: string
  name: string
  mealTypes: MealType[]
  slotRoles: SlotRole[]
  mainIngredients: string[]
  methods: string[]
  minutes: number
  tasteTags: string[]
  childFriendlyLevel?: number
  equipment?: string[]
  allergens?: string[]
}): Recipe {
  return {
    id,
    name,
    mealTypes: recipeMealTypes,
    slotRoles,
    mainIngredients,
    methods,
    minutes,
    tasteTags,
    childFriendlyLevel,
    equipment,
    allergens
  }
}

const seedRecipes: Recipe[] = [
  makeRecipe({
    id: 'bf-staple-egg-toast',
    name: '全麦鸡蛋吐司',
    mealTypes: ['breakfast'],
    slotRoles: ['staple'],
    mainIngredients: ['面包', '鸡蛋'],
    methods: ['煎', '夹'],
    minutes: 10,
    tasteTags: ['家常', '快手'],
    allergens: ['鸡蛋', '麸质']
  }),
  makeRecipe({
    id: 'bf-staple-millet-pumpkin',
    name: '小米南瓜粥',
    mealTypes: ['breakfast'],
    slotRoles: ['staple'],
    mainIngredients: ['小米', '南瓜'],
    methods: ['煮'],
    minutes: 12,
    tasteTags: ['清淡', '暖胃']
  }),
  makeRecipe({
    id: 'bf-staple-corn-egg-cake',
    name: '玉米鸡蛋饼',
    mealTypes: ['breakfast'],
    slotRoles: ['staple'],
    mainIngredients: ['玉米', '鸡蛋'],
    methods: ['煎'],
    minutes: 12,
    tasteTags: ['微甜', '快手'],
    allergens: ['鸡蛋']
  }),
  makeRecipe({
    id: 'bf-staple-oat-banana',
    name: '香蕉燕麦碗',
    mealTypes: ['breakfast'],
    slotRoles: ['staple'],
    mainIngredients: ['燕麦', '香蕉'],
    methods: ['拌'],
    minutes: 8,
    tasteTags: ['微甜', '低操作'],
    allergens: ['麸质']
  }),
  makeRecipe({
    id: 'bf-staple-wonton-noodle',
    name: '鲜虾云吞面',
    mealTypes: ['breakfast'],
    slotRoles: ['staple'],
    mainIngredients: ['面条', '虾'],
    methods: ['煮'],
    minutes: 15,
    tasteTags: ['暖胃', '一碗搞定'],
    allergens: ['虾', '麸质']
  }),
  makeRecipe({
    id: 'bf-staple-purple-potato',
    name: '紫薯杂粮饭团',
    mealTypes: ['breakfast'],
    slotRoles: ['staple'],
    mainIngredients: ['紫薯', '米饭'],
    methods: ['蒸', '捏'],
    minutes: 14,
    tasteTags: ['微甜', '可提前准备']
  }),
  makeRecipe({
    id: 'bf-main-boiled-egg',
    name: '水煮蛋',
    mealTypes: ['breakfast'],
    slotRoles: ['main', 'pairing'],
    mainIngredients: ['鸡蛋'],
    methods: ['煮'],
    minutes: 8,
    tasteTags: ['清淡', '低操作'],
    allergens: ['鸡蛋']
  }),
  makeRecipe({
    id: 'bf-main-cheese-omelet',
    name: '奶酪滑蛋',
    mealTypes: ['breakfast'],
    slotRoles: ['main'],
    mainIngredients: ['鸡蛋', '奶酪'],
    methods: ['炒'],
    minutes: 10,
    tasteTags: ['奶香', '软嫩'],
    allergens: ['鸡蛋', '牛奶']
  }),
  makeRecipe({
    id: 'bf-main-chicken-slices',
    name: '低盐鸡胸肉片',
    mealTypes: ['breakfast'],
    slotRoles: ['main'],
    mainIngredients: ['鸡肉'],
    methods: ['煎'],
    minutes: 12,
    tasteTags: ['清淡', '高蛋白']
  }),
  makeRecipe({
    id: 'bf-main-tofu',
    name: '嫩豆腐蒸蛋',
    mealTypes: ['breakfast'],
    slotRoles: ['main'],
    mainIngredients: ['豆腐', '鸡蛋'],
    methods: ['蒸'],
    minutes: 14,
    tasteTags: ['软嫩', '清淡'],
    allergens: ['鸡蛋', '大豆']
  }),
  makeRecipe({
    id: 'bf-main-yogurt',
    name: '原味酸奶',
    mealTypes: ['breakfast'],
    slotRoles: ['main', 'pairing'],
    mainIngredients: ['酸奶'],
    methods: ['即食'],
    minutes: 2,
    tasteTags: ['清爽', '低操作'],
    allergens: ['牛奶']
  }),
  makeRecipe({
    id: 'bf-main-soy-milk',
    name: '温豆浆',
    mealTypes: ['breakfast'],
    slotRoles: ['main', 'pairing'],
    mainIngredients: ['大豆'],
    methods: ['加热'],
    minutes: 5,
    tasteTags: ['温热', '低操作'],
    allergens: ['大豆']
  }),
  makeRecipe({
    id: 'bf-pairing-milk-banana',
    name: '牛奶 + 香蕉',
    mealTypes: ['breakfast'],
    slotRoles: ['pairing'],
    mainIngredients: ['牛奶', '香蕉'],
    methods: ['即食'],
    minutes: 2,
    tasteTags: ['微甜', '快手'],
    allergens: ['牛奶']
  }),
  makeRecipe({
    id: 'bf-pairing-apple',
    name: '苹果切片',
    mealTypes: ['breakfast'],
    slotRoles: ['pairing'],
    mainIngredients: ['苹果'],
    methods: ['切'],
    minutes: 4,
    tasteTags: ['清爽', '低操作']
  }),
  makeRecipe({
    id: 'bf-pairing-blueberry',
    name: '蓝莓酸奶杯',
    mealTypes: ['breakfast'],
    slotRoles: ['pairing'],
    mainIngredients: ['蓝莓', '酸奶'],
    methods: ['拌'],
    minutes: 5,
    tasteTags: ['清爽', '微甜'],
    allergens: ['牛奶']
  }),
  makeRecipe({
    id: 'bf-pairing-orange',
    name: '橙子 + 温水',
    mealTypes: ['breakfast'],
    slotRoles: ['pairing'],
    mainIngredients: ['橙子'],
    methods: ['切'],
    minutes: 4,
    tasteTags: ['清爽', '低操作']
  }),
  makeRecipe({
    id: 'bf-pairing-pear',
    name: '豆浆 + 梨',
    mealTypes: ['breakfast'],
    slotRoles: ['pairing'],
    mainIngredients: ['大豆', '梨'],
    methods: ['加热', '切'],
    minutes: 6,
    tasteTags: ['温热', '清爽'],
    allergens: ['大豆']
  }),
  makeRecipe({
    id: 'bf-pairing-corn',
    name: '蒸玉米段',
    mealTypes: ['breakfast'],
    slotRoles: ['pairing'],
    mainIngredients: ['玉米'],
    methods: ['蒸'],
    minutes: 10,
    tasteTags: ['微甜', '家常']
  }),
  makeRecipe({
    id: 'bf-veg-spinach',
    name: '清烫菠菜',
    mealTypes: ['breakfast'],
    slotRoles: ['vegetable'],
    mainIngredients: ['菠菜'],
    methods: ['焯'],
    minutes: 8,
    tasteTags: ['清淡', '快手']
  }),
  makeRecipe({
    id: 'bf-veg-cucumber',
    name: '黄瓜条',
    mealTypes: ['breakfast'],
    slotRoles: ['vegetable'],
    mainIngredients: ['黄瓜'],
    methods: ['切'],
    minutes: 4,
    tasteTags: ['清爽', '低操作']
  }),
  makeRecipe({
    id: 'bf-veg-cherry-tomato',
    name: '小番茄',
    mealTypes: ['breakfast'],
    slotRoles: ['vegetable'],
    mainIngredients: ['番茄'],
    methods: ['即食'],
    minutes: 3,
    tasteTags: ['酸甜', '低操作']
  }),
  makeRecipe({
    id: 'bf-veg-carrot',
    name: '胡萝卜细条',
    mealTypes: ['breakfast'],
    slotRoles: ['vegetable'],
    mainIngredients: ['胡萝卜'],
    methods: ['切'],
    minutes: 5,
    tasteTags: ['微甜', '清爽']
  }),
  makeRecipe({
    id: 'bf-veg-lettuce',
    name: '生菜小卷',
    mealTypes: ['breakfast'],
    slotRoles: ['vegetable'],
    mainIngredients: ['生菜'],
    methods: ['卷'],
    minutes: 5,
    tasteTags: ['清爽', '低操作']
  }),
  makeRecipe({
    id: 'bf-veg-corn-peas',
    name: '玉米豌豆粒',
    mealTypes: ['breakfast'],
    slotRoles: ['vegetable'],
    mainIngredients: ['玉米', '豌豆'],
    methods: ['煮'],
    minutes: 8,
    tasteTags: ['微甜', '快手']
  }),
  makeRecipe({
    id: 'lunch-staple-rice',
    name: '米饭',
    mealTypes: ['lunch'],
    slotRoles: ['staple'],
    mainIngredients: ['米饭'],
    methods: ['蒸'],
    minutes: 25,
    tasteTags: ['家常', '百搭']
  }),
  makeRecipe({
    id: 'lunch-staple-noodle',
    name: '乌冬面',
    mealTypes: ['lunch'],
    slotRoles: ['staple'],
    mainIngredients: ['面条'],
    methods: ['煮'],
    minutes: 10,
    tasteTags: ['一碗搞定', '快手'],
    allergens: ['麸质']
  }),
  makeRecipe({
    id: 'lunch-staple-fried-rice',
    name: '杂蔬炒饭',
    mealTypes: ['lunch'],
    slotRoles: ['staple'],
    mainIngredients: ['米饭', '胡萝卜'],
    methods: ['炒'],
    minutes: 18,
    tasteTags: ['快手', '家常']
  }),
  makeRecipe({
    id: 'lunch-staple-rice-ball',
    name: '海苔饭团',
    mealTypes: ['lunch'],
    slotRoles: ['staple'],
    mainIngredients: ['米饭', '海苔'],
    methods: ['捏'],
    minutes: 12,
    tasteTags: ['便携', '低操作']
  }),
  makeRecipe({
    id: 'lunch-staple-pasta',
    name: '番茄意面',
    mealTypes: ['lunch'],
    slotRoles: ['staple'],
    mainIngredients: ['意面', '番茄'],
    methods: ['煮', '拌'],
    minutes: 20,
    tasteTags: ['酸甜', '简餐'],
    allergens: ['麸质']
  }),
  makeRecipe({
    id: 'lunch-staple-millet-rice',
    name: '小米杂粮饭',
    mealTypes: ['lunch'],
    slotRoles: ['staple'],
    mainIngredients: ['小米', '米饭'],
    methods: ['蒸'],
    minutes: 28,
    tasteTags: ['家常', '清淡']
  }),
  makeRecipe({
    id: 'lunch-main-tomato-beef',
    name: '番茄牛肉',
    mealTypes: ['lunch'],
    slotRoles: ['main'],
    mainIngredients: ['牛肉', '番茄'],
    methods: ['炖'],
    minutes: 28,
    tasteTags: ['酸甜', '下饭']
  }),
  makeRecipe({
    id: 'lunch-main-shrimp-egg',
    name: '虾仁滑蛋',
    mealTypes: ['lunch'],
    slotRoles: ['main'],
    mainIngredients: ['虾', '鸡蛋'],
    methods: ['炒'],
    minutes: 18,
    tasteTags: ['鲜香', '软嫩'],
    allergens: ['虾', '鸡蛋']
  }),
  makeRecipe({
    id: 'lunch-main-chicken',
    name: '照烧鸡肉',
    mealTypes: ['lunch'],
    slotRoles: ['main'],
    mainIngredients: ['鸡肉'],
    methods: ['煎'],
    minutes: 22,
    tasteTags: ['酱香', '孩子友好']
  }),
  makeRecipe({
    id: 'lunch-main-tofu-mince',
    name: '豆腐肉末',
    mealTypes: ['lunch'],
    slotRoles: ['main'],
    mainIngredients: ['豆腐', '猪肉'],
    methods: ['烧'],
    minutes: 20,
    tasteTags: ['家常', '软嫩'],
    allergens: ['大豆']
  }),
  makeRecipe({
    id: 'lunch-main-salmon',
    name: '香煎三文鱼',
    mealTypes: ['lunch'],
    slotRoles: ['main'],
    mainIngredients: ['鱼'],
    methods: ['煎'],
    minutes: 18,
    tasteTags: ['清爽', '少油']
  }),
  makeRecipe({
    id: 'lunch-main-egg-tomato',
    name: '番茄炒蛋',
    mealTypes: ['lunch'],
    slotRoles: ['main'],
    mainIngredients: ['番茄', '鸡蛋'],
    methods: ['炒'],
    minutes: 15,
    tasteTags: ['酸甜', '家常'],
    allergens: ['鸡蛋']
  }),
  makeRecipe({
    id: 'lunch-side-cucumber-corn',
    name: '黄瓜玉米粒',
    mealTypes: ['lunch'],
    slotRoles: ['side', 'vegetable'],
    mainIngredients: ['黄瓜', '玉米'],
    methods: ['拌'],
    minutes: 8,
    tasteTags: ['清爽', '快手']
  }),
  makeRecipe({
    id: 'lunch-side-lettuce',
    name: '清炒生菜',
    mealTypes: ['lunch'],
    slotRoles: ['side', 'vegetable'],
    mainIngredients: ['生菜'],
    methods: ['炒'],
    minutes: 8,
    tasteTags: ['清淡', '家常']
  }),
  makeRecipe({
    id: 'lunch-side-broccoli',
    name: '凉拌西兰花',
    mealTypes: ['lunch'],
    slotRoles: ['side', 'vegetable'],
    mainIngredients: ['西兰花'],
    methods: ['焯', '拌'],
    minutes: 12,
    tasteTags: ['清爽', '少油']
  }),
  makeRecipe({
    id: 'lunch-side-baby-cabbage',
    name: '清炒娃娃菜',
    mealTypes: ['lunch'],
    slotRoles: ['side', 'vegetable'],
    mainIngredients: ['娃娃菜'],
    methods: ['炒'],
    minutes: 10,
    tasteTags: ['清淡', '家常']
  }),
  makeRecipe({
    id: 'lunch-side-carrot',
    name: '胡萝卜黄瓜丝',
    mealTypes: ['lunch'],
    slotRoles: ['side', 'vegetable'],
    mainIngredients: ['胡萝卜', '黄瓜'],
    methods: ['切', '拌'],
    minutes: 10,
    tasteTags: ['清爽', '脆口']
  }),
  makeRecipe({
    id: 'lunch-side-tomato-corn',
    name: '番茄玉米粒',
    mealTypes: ['lunch'],
    slotRoles: ['side', 'vegetable'],
    mainIngredients: ['番茄', '玉米'],
    methods: ['拌'],
    minutes: 8,
    tasteTags: ['酸甜', '快手']
  }),
  makeRecipe({
    id: 'dinner-main-teriyaki-chicken',
    name: '照烧鸡腿',
    mealTypes: ['dinner'],
    slotRoles: ['main'],
    mainIngredients: ['鸡肉'],
    methods: ['煎', '烧'],
    minutes: 35,
    tasteTags: ['酱香', '下饭']
  }),
  makeRecipe({
    id: 'dinner-main-tomato-fish',
    name: '番茄鱼片',
    mealTypes: ['dinner'],
    slotRoles: ['main'],
    mainIngredients: ['鱼', '番茄'],
    methods: ['煮'],
    minutes: 32,
    tasteTags: ['酸甜', '清爽']
  }),
  makeRecipe({
    id: 'dinner-main-potato-beef',
    name: '土豆炖牛肉',
    mealTypes: ['dinner'],
    slotRoles: ['main'],
    mainIngredients: ['牛肉', '土豆'],
    methods: ['炖'],
    minutes: 42,
    tasteTags: ['家常', '下饭']
  }),
  makeRecipe({
    id: 'dinner-main-pork-meatball',
    name: '冬瓜肉丸',
    mealTypes: ['dinner'],
    slotRoles: ['main'],
    mainIngredients: ['猪肉', '冬瓜'],
    methods: ['煮'],
    minutes: 35,
    tasteTags: ['清淡', '软嫩']
  }),
  makeRecipe({
    id: 'dinner-main-cod',
    name: '香煎鳕鱼',
    mealTypes: ['dinner'],
    slotRoles: ['main'],
    mainIngredients: ['鱼'],
    methods: ['煎'],
    minutes: 25,
    tasteTags: ['清爽', '少油']
  }),
  makeRecipe({
    id: 'dinner-main-tofu',
    name: '香菇豆腐煲',
    mealTypes: ['dinner'],
    slotRoles: ['main'],
    mainIngredients: ['豆腐', '香菇'],
    methods: ['炖'],
    minutes: 28,
    tasteTags: ['家常', '软嫩'],
    allergens: ['大豆']
  }),
  makeRecipe({
    id: 'dinner-veg-broccoli',
    name: '蒜蓉西兰花',
    mealTypes: ['dinner'],
    slotRoles: ['vegetable'],
    mainIngredients: ['西兰花'],
    methods: ['炒'],
    minutes: 12,
    tasteTags: ['清爽', '家常']
  }),
  makeRecipe({
    id: 'dinner-veg-lettuce',
    name: '蚝油生菜',
    mealTypes: ['dinner'],
    slotRoles: ['vegetable'],
    mainIngredients: ['生菜'],
    methods: ['炒'],
    minutes: 10,
    tasteTags: ['清淡', '快手']
  }),
  makeRecipe({
    id: 'dinner-veg-cabbage',
    name: '上汤娃娃菜',
    mealTypes: ['dinner'],
    slotRoles: ['vegetable'],
    mainIngredients: ['娃娃菜'],
    methods: ['煮'],
    minutes: 15,
    tasteTags: ['清淡', '暖胃']
  }),
  makeRecipe({
    id: 'dinner-veg-carrot-zucchini',
    name: '胡萝卜炒西葫芦',
    mealTypes: ['dinner'],
    slotRoles: ['vegetable'],
    mainIngredients: ['胡萝卜', '西葫芦'],
    methods: ['炒'],
    minutes: 12,
    tasteTags: ['清爽', '微甜']
  }),
  makeRecipe({
    id: 'dinner-veg-choy',
    name: '白灼菜心',
    mealTypes: ['dinner'],
    slotRoles: ['vegetable'],
    mainIngredients: ['菜心'],
    methods: ['焯'],
    minutes: 10,
    tasteTags: ['清爽', '少油']
  }),
  makeRecipe({
    id: 'dinner-veg-oil-wheat',
    name: '清炒油麦菜',
    mealTypes: ['dinner'],
    slotRoles: ['vegetable'],
    mainIngredients: ['油麦菜'],
    methods: ['炒'],
    minutes: 10,
    tasteTags: ['清淡', '家常']
  }),
  makeRecipe({
    id: 'dinner-soup-seaweed',
    name: '紫菜蛋花汤',
    mealTypes: ['dinner'],
    slotRoles: ['soup'],
    mainIngredients: ['紫菜', '鸡蛋'],
    methods: ['煮'],
    minutes: 10,
    tasteTags: ['清淡', '快手'],
    allergens: ['鸡蛋']
  }),
  makeRecipe({
    id: 'dinner-soup-tomato-egg',
    name: '番茄蛋花汤',
    mealTypes: ['dinner'],
    slotRoles: ['soup'],
    mainIngredients: ['番茄', '鸡蛋'],
    methods: ['煮'],
    minutes: 12,
    tasteTags: ['酸甜', '暖胃'],
    allergens: ['鸡蛋']
  }),
  makeRecipe({
    id: 'dinner-soup-corn-pork',
    name: '玉米排骨汤',
    mealTypes: ['dinner'],
    slotRoles: ['soup'],
    mainIngredients: ['玉米', '猪肉'],
    methods: ['炖'],
    minutes: 40,
    tasteTags: ['清甜', '家常']
  }),
  makeRecipe({
    id: 'dinner-soup-mushroom-tofu',
    name: '菌菇豆腐汤',
    mealTypes: ['dinner'],
    slotRoles: ['soup'],
    mainIngredients: ['香菇', '豆腐'],
    methods: ['煮'],
    minutes: 18,
    tasteTags: ['清淡', '鲜香'],
    allergens: ['大豆']
  }),
  makeRecipe({
    id: 'dinner-side-cucumber',
    name: '凉拌黄瓜',
    mealTypes: ['dinner'],
    slotRoles: ['soup', 'side'],
    mainIngredients: ['黄瓜'],
    methods: ['拌'],
    minutes: 8,
    tasteTags: ['清爽', '快手']
  }),
  makeRecipe({
    id: 'dinner-side-egg-cucumber',
    name: '黄瓜鸡蛋小菜',
    mealTypes: ['dinner'],
    slotRoles: ['soup', 'side'],
    mainIngredients: ['黄瓜', '鸡蛋'],
    methods: ['拌'],
    minutes: 10,
    tasteTags: ['清爽', '家常'],
    allergens: ['鸡蛋']
  })
]

export const recipes: Recipe[] = seedRecipes

export function buildDefaultRecipes(): Recipe[] {
  return structuredClone(seedRecipes)
}

export function buildDefaultTemplates(): Template[] {
  return structuredClone(templates)
}

function getCandidatesForSlot(mealType: MealType, role: SlotRole, allRecipes: Recipe[]): Recipe[] {
  return allRecipes.filter((recipe) => recipe.mealTypes.includes(mealType) && recipe.slotRoles.includes(role))
}

export function getRecipeCombinationsByMeal(
  allTemplates: Template[] = templates,
  allRecipes: Recipe[] = recipes
): Record<MealType, number> {
  return mealTypes.reduce(
    (totals, meal) => {
      const mealTemplates = allTemplates.filter((template) => template.mealTypes.includes(meal.key))
      totals[meal.key] = mealTemplates.reduce((sum, template) => {
        const requiredSlots = template.slots.filter((slot) => slot.required)
        const count = requiredSlots.reduce((product, slot) => {
          return product * getCandidatesForSlot(meal.key, slot.role, allRecipes).length
        }, 1)
        return sum + count
      }, 0)
      return totals
    },
    {} as Record<MealType, number>
  )
}

function hasRequiredRecipeFields(recipe: Recipe): boolean {
  return Boolean(
    recipe.id &&
      recipe.name &&
      recipe.mealTypes?.length &&
      recipe.slotRoles?.length &&
      recipe.mainIngredients?.length &&
      recipe.methods?.length &&
      Number.isInteger(recipe.minutes) &&
      recipe.tasteTags?.length &&
      [1, 2, 3].includes(recipe.childFriendlyLevel) &&
      Array.isArray(recipe.equipment) &&
      Array.isArray(recipe.allergens)
  )
}

export function validateSeedData({
  templates: allTemplates = templates,
  recipes: allRecipes = recipes
}: { templates?: Template[]; recipes?: Recipe[] } = {}) {
  const errors: string[] = []
  for (const meal of mealTypes) {
    if (!allTemplates.some((template) => template.mealTypes.includes(meal.key))) {
      errors.push(`${meal.key} missing template`)
    }
  }
  for (const template of allTemplates) {
    for (const mealType of template.mealTypes) {
      for (const slot of template.slots.filter((item) => item.required)) {
        const count = getCandidatesForSlot(mealType, slot.role, allRecipes).length
        if (count < 6) {
          errors.push(`${template.id}:${mealType}:${slot.role} has ${count} candidates`)
        }
      }
    }
  }
  for (const recipe of allRecipes) {
    if (!hasRequiredRecipeFields(recipe)) {
      errors.push(`${recipe.id || 'unknown'} missing required recipe fields`)
    }
  }
  const combinations = getRecipeCombinationsByMeal(allTemplates, allRecipes)
  for (const meal of mealTypes) {
    if (combinations[meal.key] < 14) {
      errors.push(`${meal.key} has ${combinations[meal.key]} combinations`)
    }
  }
  return errors
}

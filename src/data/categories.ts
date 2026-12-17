import type { Category } from "@/types/category";

export const CATEGORIES: Category[] = [
  {
    id: "oils-ghee",
    name: "زيوت وسمن",
    image: "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/thumbnail.webp",
    description: "زيوت طعام نقية وسمن طبيعي ونباتي للطبخ اليومي",
  },
  {
    id: "sugar-rice-pasta",
    name: "سكر وأرز ومكرونة",
    image: "https://cdn.dummyjson.com/product-images/groceries/rice/thumbnail.webp",
    description: "أساسيات المطبخ من السكر والأرز والمكرونة والدقيق",
  },
  {
    id: "legumes-grains",
    name: "بقوليات وحبوب",
    image: "https://www.themealdb.com/images/ingredients/Red_Lentils.png",
    description: "بقوليات وحبوب منتقاة بجودة عالية",
  },
  {
    id: "dairy-cheese",
    name: "ألبان وجبن",
    image: "https://cdn.dummyjson.com/product-images/groceries/milk/thumbnail.webp",
    description: "حليب طازج، أجبان متنوعة، وزبادي يومي",
  },
  {
    id: "beverages-juices",
    name: "مشروبات وعصائر",
    image: "https://cdn.dummyjson.com/product-images/groceries/juice/thumbnail.webp",
    description: "شاي وقهوة وعصائر ومياه معدنية منعشة",
  },
  {
    id: "sweets-biscuits",
    name: "حلويات وبسكويت",
    image: "https://www.themealdb.com/images/ingredients/Digestive_Biscuits.png",
    description: "بسكويت ومقرمشات وشيبسي وحلويات لكل الأوقات",
  },
  {
    id: "detergents",
    name: "منظفات",
    image: "https://cdn.dummyjson.com/product-images/skin-care/olay-ultra-moisture-shea-butter-body-wash/thumbnail.webp",
    description: "مساحيق غسيل ومنظفات فعالة لنظافة البيت",
  },
  {
    id: "personal-care",
    name: "عناية شخصية",
    image: "https://cdn.dummyjson.com/product-images/skin-care/attitude-super-leaves-hand-soap/thumbnail.webp",
    description: "صابون وشامبو ومستلزمات العناية اليومية",
  },
  {
    id: "canned-food",
    name: "معلبات",
    image: "https://www.themealdb.com/images/ingredients/Tuna.png",
    description: "تونة وفول وصلصة طماطم ومعلبات سريعة التحضير",
  },
  {
    id: "misc",
    name: "منتجات متنوعة",
    image: "https://www.themealdb.com/images/ingredients/Paprika.png",
    description: "توابل ومنتجات متنوعة يحتاجها كل بيت",
  },
];

export function getCategories(): Category[] {
  return CATEGORIES;
}

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((category) => category.id === id);
}

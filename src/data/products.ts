import type { Product, ProductSortOption } from "@/types/product";

export const PRODUCTS: Product[] = [
  {
    id: "sunflower-oil-1l",
    name: "زيت عباد الشمس نقي ١ لتر",
    description:
      "زيت عباد شمس خفيف ونقي مناسب للقلي والطبخ اليومي، معبأ بعناية للحفاظ على الطعم الطبيعي.",
    price: 85,
    oldPrice: 95,
    image: "https://www.themealdb.com/images/ingredients/Sunflower_Oil.png",
    categoryId: "oils-ghee",
    unit: "١ لتر",
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    isOnSale: true,
    popularity: 98,
    createdAt: "2026-11-10T10:00:00Z",
  },
  {
    id: "corn-oil-1l",
    name: "زيت ذرة صافي ١ لتر",
    description:
      "زيت ذرة فاخر مثالي لتحضير الأطعمة الخفيفة والسلطات والمخبوزات اليومية.",
    price: 98,
    image: "https://cdn.dummyjson.com/product-images/groceries/cooking-oil/thumbnail.webp",
    categoryId: "oils-ghee",
    unit: "١ لتر",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: false,
    popularity: 88,
    createdAt: "2026-11-12T10:00:00Z",
  },
  {
    id: "ghee-jar-700g",
    name: "سمن نباتي ذهبي ٧٠٠ جم",
    description:
      "سمن نباتي بطعم غني ورائحة مميزة يناسب الأكلات الشرقية والحلويات المنزلية.",
    price: 78,
    oldPrice: 88,
    image: "https://www.themealdb.com/images/ingredients/Ghee.png",
    categoryId: "oils-ghee",
    unit: "٧٠٠ جم",
    isAvailable: true,
    isFeatured: true,
    isBestSeller: false,
    isOnSale: true,
    popularity: 82,
    createdAt: "2026-11-15T10:00:00Z",
  },
  {
    id: "white-sugar-1kg",
    name: "سكر أبيض ناعم ١ كجم",
    description:
      "سكر أبيض نقي سريع الذوبان، مثالي للمشروبات الساخنة والحلويات اليومية.",
    price: 36,
    image: "https://www.themealdb.com/images/ingredients/Sugar.png",
    categoryId: "sugar-rice-pasta",
    unit: "١ كجم",
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    isOnSale: false,
    popularity: 99,
    createdAt: "2026-11-05T10:00:00Z",
  },
  {
    id: "egyptian-rice-1kg",
    name: "أرز مصري أبيض ١ كجم",
    description:
      "أرز مصري حبة قصيرة نظيف ومنقى بعناية، مثالي للمحشي والأطباق المصرية التقليدية.",
    price: 38,
    oldPrice: 44,
    image: "https://cdn.dummyjson.com/product-images/groceries/rice/thumbnail.webp",
    categoryId: "sugar-rice-pasta",
    unit: "١ كجم",
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    isOnSale: true,
    popularity: 97,
    createdAt: "2026-11-08T10:00:00Z",
  },
  {
    id: "pasta-penne-400g",
    name: "مكرونة فرن ٤٠٠ جم",
    description:
      "مكرونة قمح صلب عالية الجودة لا تعجن أثناء السلق، مثالية لصواني الفرن والصلصات.",
    price: 18,
    image: "https://www.themealdb.com/images/ingredients/Penne_Rigate.png",
    categoryId: "sugar-rice-pasta",
    unit: "٤٠٠ جم",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: false,
    popularity: 91,
    createdAt: "2026-11-18T10:00:00Z",
  },
  {
    id: "wheat-flour-1kg",
    name: "دقيق أبيض فاخر ١ كجم",
    description:
      "دقيق قمح متعدد الاستخدامات للمعجنات والكيك والخبز المنزلي بقوام مثالي.",
    price: 28,
    image: "https://www.themealdb.com/images/ingredients/Plain_Flour.png",
    categoryId: "sugar-rice-pasta",
    unit: "١ كجم",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: false,
    popularity: 79,
    createdAt: "2026-11-20T10:00:00Z",
  },
  {
    id: "yellow-lentils-500g",
    name: "عدس أصفر مجروش ٥٠٠ جم",
    description:
      "عدس أصفر منقى ونظيف، سريع النضج وغني بالبروتين، مثالي لشوربة العدس الدافئة.",
    price: 39,
    image: "https://www.themealdb.com/images/ingredients/Red_Lentils.png",
    categoryId: "legumes-grains",
    unit: "٥٠٠ جم",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: false,
    popularity: 76,
    createdAt: "2026-11-21T10:00:00Z",
  },
  {
    id: "fava-beans-500g",
    name: "فول تدميس بلدي ٥٠٠ جم",
    description:
      "فول تدميس مصري حبة كبيرة طرية، سهل التحضير في المنزل لطعم أصيل.",
    price: 34,
    oldPrice: 40,
    image: "https://www.themealdb.com/images/ingredients/Broad_Beans.png",
    categoryId: "legumes-grains",
    unit: "٥٠٠ جم",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true,
    popularity: 74,
    createdAt: "2026-11-22T10:00:00Z",
  },
  {
    id: "full-cream-milk-1l",
    name: "لبن كامل الدسم ١ لتر",
    description:
      "لبن طبيعي معقم كامل الدسم غني بالكالسيوم والفيتامينات، مناسب للشرب والطبخ.",
    price: 46,
    image: "https://cdn.dummyjson.com/product-images/groceries/milk/thumbnail.webp",
    categoryId: "dairy-cheese",
    unit: "١ لتر",
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    isOnSale: false,
    popularity: 95,
    createdAt: "2026-11-24T10:00:00Z",
  },
  {
    id: "white-cheese-500g",
    name: "جبنة بيضاء كريمي ٥٠٠ جم",
    description:
      "جبنة بيضاء طرية بملح خفيف، مثالية لساندويتشات الفطار والعشاء.",
    price: 62,
    oldPrice: 72,
    image: "https://www.themealdb.com/images/ingredients/Feta.png",
    categoryId: "dairy-cheese",
    unit: "٥٠٠ جم",
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    isOnSale: true,
    popularity: 92,
    createdAt: "2026-11-25T10:00:00Z",
  },
  {
    id: "natural-yogurt-pack",
    name: "زبادي طبيعي عبوة عائلية (٤ قطع)",
    description:
      "زبادي طازج بقوام كريمي ناعم، خفيف على المعدة ومناسب لجميع أفراد الأسرة.",
    price: 32,
    image: "https://www.themealdb.com/images/ingredients/Greek_Yogurt.png",
    categoryId: "dairy-cheese",
    unit: "٤ × ١٠٥ جم",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: false,
    popularity: 81,
    createdAt: "2026-11-26T10:00:00Z",
  },
  {
    id: "black-tea-250g",
    name: "شاي أسود ناعم ٢٥٠ جم",
    description:
      "شاي أسود فاخر بنكهة قوية ولون غني، يضبط مزاجك في كل كوباية شاي.",
    price: 58,
    oldPrice: 66,
    image: "https://www.themealdb.com/images/ingredients/Tea.png",
    categoryId: "beverages-juices",
    unit: "٢٥٠ جم",
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    isOnSale: true,
    popularity: 96,
    createdAt: "2026-11-28T10:00:00Z",
  },
  {
    id: "turkish-coffee-200g",
    name: "قهوة تركي محوجة ٢٠٠ جم",
    description:
      "قهوة تركي مطحونة طازجة محوجة بالحبهان لرائحة مميزة ووش ثقيل.",
    price: 82,
    image: "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/thumbnail.webp",
    categoryId: "beverages-juices",
    unit: "٢٠٠ جم",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: false,
    popularity: 89,
    createdAt: "2026-11-29T10:00:00Z",
  },
  {
    id: "mango-juice-1l",
    name: "عصير مانجو طبيعي ١ لتر",
    description:
      "عصير مانجو منعش بقوام غني وطعم فاكهة طبيعي، يُقدم بارداً.",
    price: 35,
    image: "https://cdn.dummyjson.com/product-images/groceries/juice/thumbnail.webp",
    categoryId: "beverages-juices",
    unit: "١ لتر",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: false,
    popularity: 80,
    createdAt: "2026-12-01T10:00:00Z",
  },
  {
    id: "mineral-water-pack",
    name: "مياه معدنية طبيعية (١٢ زجاجة × ٦٠٠ مل)",
    description:
      "كرتونة مياه شرب نقية متوازنة المعادن، مناسبة للبيت والرحلات.",
    price: 55,
    image: "https://cdn.dummyjson.com/product-images/groceries/water/thumbnail.webp",
    categoryId: "beverages-juices",
    unit: "١٢ زجاجة",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: false,
    popularity: 87,
    createdAt: "2026-12-02T10:00:00Z",
  },
  {
    id: "tea-biscuits-pack",
    name: "بسكويت شاي مقرمش (عبوة ٦ باكيت)",
    description:
      "بسكويت خفيف ومقرمش بنكهة الفانيليا، مثالي مع الشاي أو اللبن صباحاً.",
    price: 30,
    oldPrice: 36,
    image: "https://www.themealdb.com/images/ingredients/Digestive_Biscuits.png",
    categoryId: "sweets-biscuits",
    unit: "٦ باكيت",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true,
    popularity: 83,
    createdAt: "2026-12-03T10:00:00Z",
  },
  {
    id: "potato-chips-family",
    name: "شيبسي بطاطس مقرمش حجم عائلي",
    description:
      "رقائق بطاطس مقرمشة بنكهة الجبنة المتبلة، مناسبة للتجمعات العائلية.",
    price: 22,
    image: "https://www.themealdb.com/images/ingredients/Potatoes.png",
    categoryId: "sweets-biscuits",
    unit: "١٤٠ جم",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: false,
    popularity: 86,
    createdAt: "2026-12-04T10:00:00Z",
  },
  {
    id: "laundry-powder-2-5kg",
    name: "مسحوق غسيل أوتوماتيك ٢.٥ كجم",
    description:
      "مسحوق غسيل قوي لإزالة البقع الصعبة مع الحفاظ على ألوان الملابس ورائحة منعشة.",
    price: 135,
    oldPrice: 155,
    image: "https://cdn.dummyjson.com/product-images/groceries/tissue-paper-box/thumbnail.webp",
    categoryId: "detergents",
    unit: "٢.٥ كجم",
    isAvailable: true,
    isFeatured: true,
    isBestSeller: true,
    isOnSale: true,
    popularity: 94,
    createdAt: "2026-12-05T10:00:00Z",
  },
  {
    id: "dish-liquid-1l",
    name: "سائل غسيل أطباق بالليمون ١ لتر",
    description:
      "تركيبة مركزة لإزالة الدهون بسهولة مع رغوة وفيرة ورائحة ليمون منعشة.",
    price: 42,
    image: "https://cdn.dummyjson.com/product-images/skin-care/olay-ultra-moisture-shea-butter-body-wash/thumbnail.webp",
    categoryId: "detergents",
    unit: "١ لتر",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: false,
    popularity: 84,
    createdAt: "2026-12-06T10:00:00Z",
  },
  {
    id: "hand-soap-pack",
    name: "صابون عناية بالبشرة (٤ قطع)",
    description:
      "صابون لطيف مرطب للبشرة برغوة ناعمة وعطر هادئ للاستخدام اليومي.",
    price: 48,
    oldPrice: 56,
    image: "https://cdn.dummyjson.com/product-images/skin-care/attitude-super-leaves-hand-soap/thumbnail.webp",
    categoryId: "personal-care",
    unit: "٤ × ١٢٥ جم",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true,
    popularity: 78,
    createdAt: "2026-12-07T10:00:00Z",
  },
  {
    id: "tuna-chunks-185g",
    name: "تونة قطع في زيت نباتي ١٨٥ جم",
    description:
      "قطع تونة مختارة عالية الجودة جاهزة للتقديم في السلطات والساندويتشات.",
    price: 54,
    oldPrice: 64,
    image: "https://www.themealdb.com/images/ingredients/Tuna.png",
    categoryId: "canned-food",
    unit: "١٨٥ جم",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: true,
    popularity: 85,
    createdAt: "2026-12-08T10:00:00Z",
  },
  {
    id: "tomato-paste-360g",
    name: "صلصة طماطم مركزة ٣٦٠ جم",
    description:
      "صلصة طماطم طبيعية مركزة بلون أحمر غني مثالية للطبخ والمكرونة.",
    price: 26,
    image: "https://www.themealdb.com/images/ingredients/Tomato_Puree.png",
    categoryId: "canned-food",
    unit: "٣٦٠ جم",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: false,
    popularity: 77,
    createdAt: "2026-12-09T10:00:00Z",
  },
  {
    id: "kitchen-spices-pack",
    name: "تشكيلة توابل المطبخ الأساسية",
    description:
      "عبوة عملية تضم فلفل أسود وكمون وكزبرة مطحونة طازجة لنكهة مثالية.",
    price: 49,
    image: "https://www.themealdb.com/images/ingredients/Paprika.png",
    categoryId: "misc",
    unit: "٣ عبوات × ٦٠ جم",
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: false,
    popularity: 72,
    createdAt: "2026-12-10T10:00:00Z",
  },
];

export function getProducts(): Product[] {
  return PRODUCTS;
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

export function getProductsByCategory(categoryId: string): Product[] {
  return PRODUCTS.filter((product) => product.categoryId === categoryId);
}

export function getFeaturedProducts(): Product[] {
  return PRODUCTS.filter((product) => product.isFeatured);
}

export function getBestSellerProducts(): Product[] {
  return [...PRODUCTS]
    .filter((product) => product.isBestSeller)
    .sort((a, b) => b.popularity - a.popularity);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = PRODUCTS.filter(
    (item) => item.categoryId === product.categoryId && item.id !== product.id
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const others = PRODUCTS.filter(
    (item) => item.categoryId !== product.categoryId && item.id !== product.id
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function sortProducts(
  items: Product[],
  sortBy: ProductSortOption
): Product[] {
  const list = [...items];
  switch (sortBy) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "newest":
      return list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    case "most-popular":
    default:
      return list.sort((a, b) => b.popularity - a.popularity);
  }
}

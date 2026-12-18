-- =============================================================================
-- ASWAQ ELWAHSH (أسواق الوحش) — Initial Development Seed Data
-- Note: Derived strictly from existing frontend mock data (categories.ts, products.ts).
-- These records are initial development/seed data, not verified live business data.
-- =============================================================================

-- 1. Seed Categories (10 categories)
INSERT INTO public.categories (name, slug, description, image_url, is_active, display_order)
VALUES
  ('زيوت وسمن', 'oils-ghee', 'زيوت طعام نقية وسمن طبيعي ونباتي للطبخ اليومي', 'https://cdn.dummyjson.com/product-images/groceries/cooking-oil/thumbnail.webp', true, 1),
  ('سكر وأرز ومكرونة', 'sugar-rice-pasta', 'أساسيات المطبخ من السكر والأرز والمكرونة والدقيق', 'https://cdn.dummyjson.com/product-images/groceries/rice/thumbnail.webp', true, 2),
  ('بقوليات وحبوب', 'legumes-grains', 'بقوليات وحبوب منتقاة بجودة عالية', 'https://www.themealdb.com/images/ingredients/Red_Lentils.png', true, 3),
  ('ألبان وجبن', 'dairy-cheese', 'حليب طازج، أجبان متنوعة، وزبادي يومي', 'https://cdn.dummyjson.com/product-images/groceries/milk/thumbnail.webp', true, 4),
  ('مشروبات وعصائر', 'beverages-juices', 'شاي وقهوة وعصائر ومياه معدنية منعشة', 'https://cdn.dummyjson.com/product-images/groceries/juice/thumbnail.webp', true, 5),
  ('حلويات وبسكويت', 'sweets-biscuits', 'بسكويت ومقرمشات وشيبسي وحلويات لكل الأوقات', 'https://www.themealdb.com/images/ingredients/Digestive_Biscuits.png', true, 6),
  ('منظفات', 'detergents', 'مساحيق غسيل ومنظفات فعالة لنظافة البيت', 'https://cdn.dummyjson.com/product-images/skin-care/olay-ultra-moisture-shea-butter-body-wash/thumbnail.webp', true, 7),
  ('عناية شخصية', 'personal-care', 'صابون وشامبو ومستلزمات العناية اليومية', 'https://cdn.dummyjson.com/product-images/skin-care/attitude-super-leaves-hand-soap/thumbnail.webp', true, 8),
  ('معلبات', 'canned-food', 'تونة وفول وصلصة طماطم ومعلبات سريعة التحضير', 'https://www.themealdb.com/images/ingredients/Tuna.png', true, 9),
  ('منتجات متنوعة', 'misc', 'توابل ومنتجات متنوعة يحتاجها كل بيت', 'https://www.themealdb.com/images/ingredients/Paprika.png', true, 10)
ON CONFLICT (slug) DO NOTHING;

-- 2. Seed Products (24 products)
INSERT INTO public.products (
  category_id, name, slug, description, price, old_price, unit, image_url,
  is_available, is_active, is_featured, is_best_seller, is_on_sale, popularity, display_order, created_at
)
SELECT
  c.id, v.name, v.slug, v.description, v.price, v.old_price, v.unit, v.image_url,
  v.is_available, true, v.is_featured, v.is_best_seller, v.is_on_sale, v.popularity, v.display_order, v.created_at
FROM (
  VALUES
    ('oils-ghee', 'زيت عباد الشمس نقي ١ لتر', 'sunflower-oil-1l', 'زيت عباد شمس خفيف ونقي مناسب للقلي والطبخ اليومي، معبأ بعناية للحفاظ على الطعم الطبيعي.', 85.00, 95.00, '١ لتر', 'https://www.themealdb.com/images/ingredients/Sunflower_Oil.png', true, true, true, true, 98, 1, '2026-11-10T10:00:00Z'::timestamptz),
    ('oils-ghee', 'زيت ذرة صافي ١ لتر', 'corn-oil-1l', 'زيت ذرة فاخر مثالي لتحضير الأطعمة الخفيفة والسلطات والمخبوزات اليومية.', 98.00, NULL::numeric, '١ لتر', 'https://cdn.dummyjson.com/product-images/groceries/cooking-oil/thumbnail.webp', true, false, true, false, 88, 2, '2026-11-12T10:00:00Z'::timestamptz),
    ('oils-ghee', 'سمن نباتي ذهبي ٧٠٠ جم', 'ghee-jar-700g', 'سمن نباتي بطعم غني ورائحة مميزة يناسب الأكلات الشرقية والحلويات المنزلية.', 78.00, 88.00, '٧٠٠ جم', 'https://www.themealdb.com/images/ingredients/Ghee.png', true, true, false, true, 82, 3, '2026-11-15T10:00:00Z'::timestamptz),
    ('sugar-rice-pasta', 'سكر أبيض ناعم ١ كجم', 'white-sugar-1kg', 'سكر أبيض نقي سريع الذوبان، مثالي للمشروبات الساخنة والحلويات اليومية.', 36.00, NULL::numeric, '١ كجم', 'https://www.themealdb.com/images/ingredients/Sugar.png', true, true, true, false, 99, 4, '2026-11-05T10:00:00Z'::timestamptz),
    ('sugar-rice-pasta', 'أرز مصري أبيض ١ كجم', 'egyptian-rice-1kg', 'أرز مصري حبة قصيرة نظيف ومنقى بعناية، مثالي للمحشي والأطباق المصرية التقليدية.', 38.00, 44.00, '١ كجم', 'https://cdn.dummyjson.com/product-images/groceries/rice/thumbnail.webp', true, true, true, true, 97, 5, '2026-11-08T10:00:00Z'::timestamptz),
    ('sugar-rice-pasta', 'مكرونة فرن ٤٠٠ جم', 'pasta-penne-400g', 'مكرونة قمح صلب عالية الجودة لا تعجن أثناء السلق، مثالية لصواني الفرن والصلصات.', 18.00, NULL::numeric, '٤٠٠ جم', 'https://www.themealdb.com/images/ingredients/Penne_Rigate.png', true, false, true, false, 91, 6, '2026-11-18T10:00:00Z'::timestamptz),
    ('sugar-rice-pasta', 'دقيق أبيض فاخر ١ كجم', 'wheat-flour-1kg', 'دقيق قمح متعدد الاستخدامات للمعجنات والكيك والخبز المنزلي بقوام مثالي.', 28.00, NULL::numeric, '١ كجم', 'https://www.themealdb.com/images/ingredients/Plain_Flour.png', true, false, false, false, 79, 7, '2026-11-20T10:00:00Z'::timestamptz),
    ('legumes-grains', 'عدس أصفر مجروش ٥٠٠ جم', 'yellow-lentils-500g', 'عدس أصفر منقى ونظيف، سريع النضج وغني بالبروتين، مثالي لشوربة العدس الدافئة.', 39.00, NULL::numeric, '٥٠٠ جم', 'https://www.themealdb.com/images/ingredients/Red_Lentils.png', true, false, false, false, 76, 8, '2026-11-21T10:00:00Z'::timestamptz),
    ('legumes-grains', 'فول تدميس بلدي ٥٠٠ جم', 'fava-beans-500g', 'فول تدميس مصري حبة كبيرة طرية، سهل التحضير في المنزل لطعم أصيل.', 34.00, 40.00, '٥٠٠ جم', 'https://www.themealdb.com/images/ingredients/Broad_Beans.png', true, false, false, true, 74, 9, '2026-11-22T10:00:00Z'::timestamptz),
    ('dairy-cheese', 'لبن كامل الدسم ١ لتر', 'full-cream-milk-1l', 'لبن طبيعي معقم كامل الدسم غني بالكالسيوم والفيتامينات، مناسب للشرب والطبخ.', 46.00, NULL::numeric, '١ لتر', 'https://cdn.dummyjson.com/product-images/groceries/milk/thumbnail.webp', true, true, true, false, 95, 10, '2026-11-24T10:00:00Z'::timestamptz),
    ('dairy-cheese', 'جبنة بيضاء كريمي ٥٠٠ جم', 'white-cheese-500g', 'جبنة بيضاء طرية بملح خفيف، مثالية لساندويتشات الفطار والعشاء.', 62.00, 72.00, '٥٠٠ جم', 'https://www.themealdb.com/images/ingredients/Feta.png', true, true, true, true, 92, 11, '2026-11-25T10:00:00Z'::timestamptz),
    ('dairy-cheese', 'زبادي طبيعي عبوة عائلية (٤ قطع)', 'natural-yogurt-pack', 'زبادي طازج بقوام كريمي ناعم، خفيف على المعدة ومناسب لجميع أفراد الأسرة.', 32.00, NULL::numeric, '٤ × ١٠٥ جم', 'https://www.themealdb.com/images/ingredients/Greek_Yogurt.png', true, false, false, false, 81, 12, '2026-11-26T10:00:00Z'::timestamptz),
    ('beverages-juices', 'شاي أسود ناعم ٢٥٠ جم', 'black-tea-250g', 'شاي أسود فاخر بنكهة قوية ولون غني، يضبط مزاجك في كل كوباية شاي.', 58.00, 66.00, '٢٥٠ جم', 'https://www.themealdb.com/images/ingredients/Tea.png', true, true, true, true, 96, 13, '2026-11-28T10:00:00Z'::timestamptz),
    ('beverages-juices', 'قهوة تركي محوجة ٢٠٠ جم', 'turkish-coffee-200g', 'قهوة تركي مطحونة طازجة محوجة بالحبهان لرائحة مميزة ووش ثقيل.', 82.00, NULL::numeric, '٢٠٠ جم', 'https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/thumbnail.webp', true, false, true, false, 89, 14, '2026-11-29T10:00:00Z'::timestamptz),
    ('beverages-juices', 'عصير مانجو طبيعي ١ لتر', 'mango-juice-1l', 'عصير مانجو منعش بقوام غني وطعم فاكهة طبيعي، يُقدم بارداً.', 35.00, NULL::numeric, '١ لتر', 'https://cdn.dummyjson.com/product-images/groceries/juice/thumbnail.webp', true, false, false, false, 80, 15, '2026-12-01T10:00:00Z'::timestamptz),
    ('beverages-juices', 'مياه معدنية طبيعية (١٢ زجاجة × ٦٠٠ مل)', 'mineral-water-pack', 'كرتونة مياه شرب نقية متوازنة المعادن، مناسبة للبيت والرحلات.', 55.00, NULL::numeric, '١٢ زجاجة', 'https://cdn.dummyjson.com/product-images/groceries/water/thumbnail.webp', true, false, true, false, 87, 16, '2026-12-02T10:00:00Z'::timestamptz),
    ('sweets-biscuits', 'بسكويت شاي مقرمش (عبوة ٦ باكيت)', 'tea-biscuits-pack', 'بسكويت خفيف ومقرمش بنكهة الفانيليا، مثالي مع الشاي أو اللبن صباحاً.', 30.00, 36.00, '٦ باكيت', 'https://www.themealdb.com/images/ingredients/Digestive_Biscuits.png', true, false, false, true, 83, 17, '2026-12-03T10:00:00Z'::timestamptz),
    ('sweets-biscuits', 'شيبسي بطاطس مقرمش حجم عائلي', 'potato-chips-family', 'رقائق بطاطس مقرمشة بنكهة الجبنة المتبلة، مناسبة للتجمعات العائلية.', 22.00, NULL::numeric, '١٤٠ جم', 'https://www.themealdb.com/images/ingredients/Potatoes.png', true, false, true, false, 86, 18, '2026-12-04T10:00:00Z'::timestamptz),
    ('detergents', 'مسحوق غسيل أوتوماتيك ٢.٥ كجم', 'laundry-powder-2-5kg', 'مسحوق غسيل قوي لإزالة البقع الصعبة مع الحفاظ على ألوان الملابس ورائحة منعشة.', 135.00, 155.00, '٢.٥ كجم', 'https://cdn.dummyjson.com/product-images/groceries/tissue-paper-box/thumbnail.webp', true, true, true, true, 94, 19, '2026-12-05T10:00:00Z'::timestamptz),
    ('detergents', 'سائل غسيل أطباق بالليمون ١ لتر', 'dish-liquid-1l', 'تركيبة مركزة لإزالة الدهون بسهولة مع رغوة وفيرة ورائحة ليمون منعشة.', 42.00, NULL::numeric, '١ لتر', 'https://cdn.dummyjson.com/product-images/skin-care/olay-ultra-moisture-shea-butter-body-wash/thumbnail.webp', true, false, false, false, 84, 20, '2026-12-06T10:00:00Z'::timestamptz),
    ('personal-care', 'صابون عناية بالبشرة (٤ قطع)', 'hand-soap-pack', 'صابون لطيف مرطب للبشرة برغوة ناعمة وعطر هادئ للاستخدام اليومي.', 48.00, 56.00, '٤ × ١٢٥ جم', 'https://cdn.dummyjson.com/product-images/skin-care/attitude-super-leaves-hand-soap/thumbnail.webp', true, false, false, true, 78, 21, '2026-12-07T10:00:00Z'::timestamptz),
    ('canned-food', 'تونة قطع في زيت نباتي ١٨٥ جم', 'tuna-chunks-185g', 'قطع تونة مختارة عالية الجودة جاهزة للتقديم في السلطات والساندويتشات.', 54.00, 64.00, '١٨٥ جم', 'https://www.themealdb.com/images/ingredients/Tuna.png', true, false, true, true, 85, 22, '2026-12-08T10:00:00Z'::timestamptz),
    ('canned-food', 'صلصة طماطم مركزة ٣٦٠ جم', 'tomato-paste-360g', 'صلصة طماطم طبيعية مركزة بلون أحمر غني مثالية للطبخ والمكرونة.', 26.00, NULL::numeric, '٣٦٠ جم', 'https://www.themealdb.com/images/ingredients/Tomato_Puree.png', true, false, false, false, 77, 23, '2026-12-09T10:00:00Z'::timestamptz),
    ('misc', 'تشكيلة توابل المطبخ الأساسية', 'kitchen-spices-pack', 'عبوة عملية تضم فلفل أسود وكمون وكزبرة مطحونة طازجة لنكهة مثالية.', 49.00, NULL::numeric, '٣ عبوات × ٦٠ جم', 'https://www.themealdb.com/images/ingredients/Paprika.png', true, false, false, false, 72, 24, '2026-12-10T10:00:00Z'::timestamptz)
) AS v(
  category_slug, name, slug, description, price, old_price, unit, image_url,
  is_available, is_featured, is_best_seller, is_on_sale, popularity, display_order, created_at
)
JOIN public.categories c ON c.slug = v.category_slug
ON CONFLICT (slug) DO NOTHING;

-- 3. Seed Offers (from products marked is_on_sale = true with old_price > price)
INSERT INTO public.offers (product_id, title, description, discount_type, discount_value, starts_at, ends_at, is_active)
SELECT
  p.id,
  'عرض خاص على ' || p.name,
  'تخفيض تجريبي من البيانات الأولية للمتجر',
  'fixed',
  (p.old_price - p.price),
  timezone('utc', now()),
  NULL,
  true
FROM public.products p
WHERE p.is_on_sale = true
  AND p.old_price IS NOT NULL
  AND p.old_price > p.price
  AND NOT EXISTS (
    SELECT 1 FROM public.offers o WHERE o.product_id = p.id
  );

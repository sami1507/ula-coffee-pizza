export type Lang = "ar" | "en";
export type Kind = "coffee" | "pizza";
export const words = (ar: string, en: string) => ({ ar, en });
type Text = ReturnType<typeof words>;
export const image = (name: string) => "/images/" + name + ".webp";
export const brands = {
  coffee: {
    name: words("بُنّ", "BUNN"),
    title: words("من الحبّة إلى الفنجان", "From bean to cup"),
    colors: {
      surface: "#F6EFE3",
      ink: "#241710",
      accent: "#713A26",
      detail: "#B86B42",
      panel: "#fffaf1",
      roast: "#492416",
      tan: "#96502f",
      ivory: "#fff5e2",
      copper: "#995032",
      glow: "#c47a4b",
      deep: "#673322",
      shade: "#814129",
    },
    hero: image("grinder"),
    preview: "/coffee.jpg",
  },
  pizza: {
    name: words("جَمْر", "JAMR"),
    title: words("بيتزا على الحطب", "Wood-fired pizza"),
    colors: {
      surface: "#081426",
      ink: "#fff4df",
      accent: "#d32f29",
      detail: "#ff6251",
      panel: "#102038",
      glow: "#263950",
    },
    hero: image("board"),
    preview: "/pizza.jpg",
  },
};
export const contact = {
  whatsapp: "" as string, // Digits with country code, or leave empty to copy.
  message: {
    coffee: "مرحبا علا، جرّبت موقع قهوة وحابب أعمل إشي مشابه لمشروعي",
    pizza: "مرحبا علا، جرّبت موقع بيتزا وحابب أعمل إشي مشابه لمشروعي",
  },
  action: words("بدي موقع زي هاد", "I want a site like this"),
};
export const visuals = {
  beans: Array.from({ length: 6 }, (_, i) => image("beans" + i)),
  branch: image("branch"),
  brewer: image("brewer"),
  kettle: image("kettle"),
  cup: image("cup"),
  splash: image("splash"),
  ingredients: Array.from({ length: 6 }, (_, i) => image("ingredients" + i)),
  oven: image("oven"),
};
export const story = [
  {
    title: words("نطحن", "GRIND"),
    line: words("كل فنجان ببلّش بحبّة.", "Every cup starts with a bean."),
    position: 0,
  },
  {
    title: words("نصبّ", "POUR"),
    line: words("شوي شوي، بتطلع النكهة.", "Slowly, the flavor unfolds."),
    position: 0.465,
  },
  {
    title: words("نرتشف", "SIP"),
    line: words("أيّ قهوة عبالك اليوم؟", "What are you craving today?"),
    position: 1,
  },
];
export type Product = {
  id: string;
  name: Text;
  description: Text;
  price: number;
  photo: string;
  ingredients?: Text;
  allergens?: Text;
  garnish?: number[];
};
const coffee: Product[] = [
  {
    id: "ethiopia",
    name: words("إثيوبيا", "Ethiopia"),
    description: words(
      "ياسمين، خوخ أبيض ولمسة ليمون.",
      "Jasmine, white peach and a hint of lemon.",
    ),
    price: 58,
    photo: image("bags0"),
  },
  {
    id: "colombia",
    name: words("كولومبيا", "Colombia"),
    description: words(
      "كراميل وتفّاح أحمر بقوام مخملي.",
      "Caramel and red apple with a silky finish.",
    ),
    price: 54,
    photo: image("bags1"),
  },
  {
    id: "brazil",
    name: words("البرازيل", "Brazil"),
    description: words(
      "شوكولاتة بالحليب وبندق محمّص.",
      "Milk chocolate and toasted hazelnut.",
    ),
    price: 49,
    photo: image("bags2"),
  },
  {
    id: "house",
    name: words("خلطة البيت", "House Blend"),
    description: words(
      "كاكاو وتمر بحلاوة متوازنة.",
      "Cocoa and dates with a balanced sweetness.",
    ),
    price: 46,
    photo: image("bags3"),
  },
];
const allergens = words("قمح (غلوتين)، حليب", "Wheat (gluten), milk");
const pizza: Product[] = [
  {
    id: "burrata",
    name: words("بوراتا", "Burrata"),
    description: words(
      "قلب كريمي بارد على عجينة طالعة من نار الحطب.",
      "Cool, creamy burrata meets a hot, blistered crust.",
    ),
    price: 62,
    photo: image("burrata"),
    ingredients: words(
      "بوراتا، طماطم كرزية، موزاريلا وريحان",
      "Burrata, cherry tomatoes, mozzarella and basil",
    ),
    allergens,
    garnish: [0, 1, 2],
  },
  {
    id: "margherita",
    name: words("مارغريتا", "Margherita"),
    description: words(
      "وصفة نابولي البسيطة، بطماطم حلوة وريحان طازج.",
      "A Naples classic with sweet tomato and fresh basil.",
    ),
    price: 48,
    photo: image("margherita"),
    ingredients: words(
      "طماطم، موزاريلا، ريحان وزيت زيتون",
      "Tomato, mozzarella, basil and olive oil",
    ),
    allergens,
    garnish: [1, 2, 0],
  },
  {
    id: "mushroom",
    name: words("فطر الغابة", "Wild Mushroom"),
    description: words(
      "فطر محمّر على صلصة بيضا بلمسة من زيت الكمأة.",
      "Golden mushrooms on a white base with a touch of truffle.",
    ),
    price: 56,
    photo: image("mushroom"),
    ingredients: words(
      "فطر، كريمة، موزاريلا، زعتر وزيت كمأة",
      "Mushrooms, cream, mozzarella, thyme and truffle oil",
    ),
    allergens,
    garnish: [3, 0, 3],
  },
  {
    id: "honey",
    name: words("فلفل حار وعسل", "Hot Honey"),
    description: words(
      "حرارة الفلفل الأحمر بتلتقي بحلاوة العسل.",
      "Red chilies balanced with a drizzle of honey.",
    ),
    price: 58,
    photo: image("honey"),
    ingredients: words(
      "فلفل حار، عسل، طماطم، موزاريلا وريحان",
      "Chili, honey, tomato, mozzarella and basil",
    ),
    allergens,
    garnish: [4, 1, 0],
  },
  {
    id: "pepper",
    name: words("زيتون وفلفل مشوي", "Olive & Roasted Pepper"),
    description: words(
      "فلفل مشوي عالحطب مع ملوحة زيتون كالاماتا.",
      "Smoky sweet peppers and salty Kalamata olives.",
    ),
    price: 52,
    photo: image("pepper"),
    ingredients: words(
      "زيتون، فلفل حلو، طماطم، فيتا وموزاريلا",
      "Olives, bell peppers, tomato, feta and mozzarella",
    ),
    allergens,
    garnish: [5, 1, 5],
  },
];
export const menu = { coffee, pizza };
export const options = {
  coffee: [
    { name: words("حبّ", "Whole beans"), price: 0 },
    { name: words("مطحون", "Ground"), price: 0 },
  ],
  pizza: [
    { name: words("وسط ٣٠ سم", "Medium 30 cm"), price: 0 },
    { name: words("كبير ٣٦ سم", "Large 36 cm"), price: 12 },
  ],
};
export const extras = [
  { name: words("موزاريلا إضافية", "Extra mozzarella"), price: 8 },
  { name: words("فطر", "Mushrooms"), price: 6 },
  { name: words("زيتون", "Olives"), price: 4 },
];
export const hours = { open: "12:00", last: "22:30", maxGuests: 12 };
export type Selection = {
  id: string;
  option: number;
  extras: number[];
  qty: number;
};
export const standard = (id: string): Selection => ({
  id,
  option: 0,
  extras: [],
  qty: 1,
});
export const product = (kind: Kind, id: string) =>
  menu[kind].find((p) => p.id === id)!;
export const unit = (kind: Kind, item: Selection) =>
  product(kind, item.id).price +
  options[kind][item.option].price +
  item.extras.reduce((s, i) => s + extras[i].price, 0);
export const keyFor = (s: Selection) => [s.id, s.option, ...s.extras].join(".");

export type GarmentCategory = "top" | "bottom" | "shoes";

export type Garment = {
  id: string;
  category: GarmentCategory;
  name: string;
  brand: string;
  color: string;
  colorName: string;
  image: import("react-native").ImageSourcePropType;
  shape:
    | "shirt"
    | "tee"
    | "sweatshirt"
    | "jacket"
    | "jeans"
    | "trousers"
    | "shorts"
    | "casual"
    | "sport";
};

export const garments: Garment[] = [
  {
    id: "15970",
    category: "top",
    name: "Turtle Check Shirt",
    brand: "Turtle",
    color: "#233452",
    colorName: "Navy blue",
    image: require("../../assets/wardrobe/15970.jpg"),
    shape: "shirt",
  },
  {
    id: "53759",
    category: "top",
    name: "Essential Grey T-shirt",
    brand: "Puma",
    color: "#777878",
    colorName: "Grey",
    image: require("../../assets/wardrobe/53759.jpg"),
    shape: "tee",
  },
  {
    id: "13089",
    category: "top",
    name: "LFC Auth Hoodie",
    brand: "Adidas",
    color: "#53575b",
    colorName: "Graphite",
    image: require("../../assets/wardrobe/13089.jpg"),
    shape: "sweatshirt",
  },
  {
    id: "6889",
    category: "top",
    name: "Stone Cream Jacket",
    brand: "Forever New",
    color: "#d0c5af",
    colorName: "Cream",
    image: require("../../assets/wardrobe/6889.jpg"),
    shape: "jacket",
  },
  {
    id: "39386",
    category: "bottom",
    name: "Party Blue Jeans",
    brand: "Peter England",
    color: "#37577b",
    colorName: "Denim blue",
    image: require("../../assets/wardrobe/39386.jpg"),
    shape: "jeans",
  },
  {
    id: "10257",
    category: "bottom",
    name: "Solid Black Trousers",
    brand: "John Miller",
    color: "#242526",
    colorName: "Black",
    image: require("../../assets/wardrobe/10257.jpg"),
    shape: "trousers",
  },
  {
    id: "18005",
    category: "bottom",
    name: "Long Logo Bermuda",
    brand: "Puma",
    color: "#18191a",
    colorName: "Black",
    image: require("../../assets/wardrobe/18005.jpg"),
    shape: "shorts",
  },
  {
    id: "9204",
    category: "shoes",
    name: "Future Cat Remix",
    brand: "Puma",
    color: "#1a1b1c",
    colorName: "Black",
    image: require("../../assets/wardrobe/9204.jpg"),
    shape: "casual",
  },
  {
    id: "3168",
    category: "shoes",
    name: "Incinerate MSL",
    brand: "Nike",
    color: "#e7e5df",
    colorName: "White",
    image: require("../../assets/wardrobe/3168.jpg"),
    shape: "sport",
  },
];

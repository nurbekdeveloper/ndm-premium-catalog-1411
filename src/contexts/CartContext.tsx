import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Product } from "@/data/products";

// Savatda mahsulotning faqat kerakli qismi saqlanadi (localStorage kichik bo'lishi uchun)
type CartProduct = Pick<Product, "id" | "name" | "images" | "description">;

interface CartItem {
  product: CartProduct;
  quantity: number;
}

const STORAGE_KEY = "ndm-cart";

const toCartProduct = (product: CartProduct): CartProduct => ({
  id: product.id,
  name: product.name,
  images: product.images.slice(0, 1),
  description: {
    uz: product.description.uz.slice(0, 200),
    ru: product.description.ru.slice(0, 200),
  },
});

// Buzilgan yoki eski formatdagi ma'lumot butun saytni to'xtatib qo'ymasligi kerak
const loadCart = (): CartItem[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CartItem =>
          !!item?.product?.id &&
          typeof item.product.name === "string" &&
          Array.isArray(item.product.images) &&
          typeof item.product.description?.uz === "string" &&
          typeof item.product.description?.ru === "string" &&
          Number.isFinite(item.quantity) &&
          item.quantity > 0
      )
      .map((item) => ({ product: toCartProduct(item.product), quantity: item.quantity }));
  } catch {
    return [];
  }
};

interface CartContextType {
  items: CartItem[];
  addToCart: (product: CartProduct, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // localStorage to'lgan yoki yopiq bo'lsa (masalan, maxfiy rejim) — e'tiborsiz qoldiramiz
    }
  }, [items]);

  const addToCart = (product: CartProduct, quantity: number = 1) => {
    setItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.product.id === product.id);
      if (existingItem) {
        return prevItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevItems, { product: toCartProduct(product), quantity }];
    });
  };

  const removeFromCart = (productId: string) => {
    setItems((prevItems) => prevItems.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return items.length;
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalItems,
        getTotalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
};

import { useLanguage } from "@/contexts/LanguageContext";
import { products, categories } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import ProductSearch from "@/components/ProductSearch";
import SEO from "@/components/SEO";
import { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Bir vaqtda ko'rsatiladigan mahsulotlar soni (yuzlab kartani birdan chizmaslik uchun)
const PAGE_SIZE = 24;

const Catalog = () => {
  const { language, t } = useLanguage();
  const location = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Check if there's a category in the navigation state
  useEffect(() => {
    if (location.state?.selectedCategory) {
      setSelectedCategory(location.state.selectedCategory);
    }
  }, [location.state]);

  // Kategoriya yoki qidiruv o'zgarsa, ro'yxat boshidan ko'rsatiladi
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCategory, searchQuery]);

  // Filter products based on search query and category
  const categoryProducts = useMemo(() => {
    if (!selectedCategory) return [];
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (product.category !== selectedCategory) return false;
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.description.uz.toLowerCase().includes(query) ||
        product.description.ru.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      );
    });
  }, [selectedCategory, searchQuery]);

  const visibleProducts = categoryProducts.slice(0, visibleCount);

  return (
    <>
      <SEO
        title={language === "uz" 
          ? "Katalog - Suv Isitgich, PPR Quvurlar, Nasos | NDM.uz Toshkent" 
          : "Каталог - Водонагреватели, ППР Трубы, Насосы | NDM.uz Ташкент"}
        description={language === "uz"
          ? "🏆 To'liq katalog: Shimge nasos, Hydro Plast PPR quvurlar, ПЕНОПЛЕХ izolyatsiya, Blesk suv isitgichlar Toshkentda. ✓ 500+ mahsulot ✓ Rasmiy kafolat ✓ Tez yetkazish"
          : "🏆 Полный каталог: насосы Shimge, трубы PPR Hydro Plast, изоляция ПЕНОПЛЕХ, водонагреватели Blesk в Ташкенте. ✓ 500+ товаров ✓ Гарантия ✓ Быстрая доставка"}
        keywords={language === "uz"
          ? "katalog, suv isitgich toshkent, shimge nasos narx, hydro plast quvur, penopleks sotish, ventilyatsiya katalog uzbekistan"
          : "каталог, водонагреватели ташкент, насосы shimge цена, трубы hydro plast, пеноплекс купить, вентиляция каталог узбекистан"}
        url="/catalog"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: language === "uz" ? "Mahsulotlar katalogi" : "Каталог продукции",
          description: language === "uz" 
            ? "To'liq mahsulotlar to'plami - Shimge, Hydro Plast, ПЕНОПЛЕХ, Blesk" 
            : "Полная коллекция товаров - Shimge, Hydro Plast, ПЕНОПЛЕХ, Blesk",
          numberOfItems: products.length,
          url: "https://ndm.uz/catalog"
        }}
      />
      <div className="min-h-screen py-12 bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl font-heading font-bold mb-4 text-primary animate-fade-in-up">
              {t("Bizning Katalog", "Наш Каталог")}
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: "0.1s" }}>
              {t(
                "Premium mahsulotlar to'plami. Eng yaxshi brendlar va sifatli mahsulotlar.",
                "Коллекция премиум продукции. Лучшие бренды и качественные товары."
              )}
            </p>
          </div>

          {/* Search Bar */}
          {selectedCategory && (
            <ProductSearch 
              onSearch={setSearchQuery}
              searchQuery={searchQuery}
            />
          )}

          {!selectedCategory ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
              {categories.map((category, index) => (
                <Card
                  key={category.id}
                  className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-2 border-2 hover:border-primary/50 animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                  onClick={() => setSelectedCategory(category.id)}
                >
                  <CardContent className="p-8 text-center">
                    <div className="w-32 h-32 mx-auto mb-6 flex items-center justify-center">
                      <img 
                        src={category.logo} 
                        alt={`${language === "uz" ? category.name.uz : category.name.ru} - ${language === "uz" ? category.description.uz : category.description.ru} | NDM.uz Toshkent`}
                        loading="lazy"
                        width="128"
                        height="128"
                        className="max-w-full max-h-full object-contain transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                    <h2 className="text-2xl font-heading font-bold mb-3 text-foreground group-hover:text-primary transition-colors">
                      {language === "uz" ? category.name.uz : category.name.ru}
                    </h2>
                    <p className="text-muted-foreground leading-relaxed">
                      {language === "uz" ? category.description.uz : category.description.ru}
                    </p>
                    <div className="mt-6 text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      {t("Ko'rish →", "Смотреть →")}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="animate-fade-in">
              <button
                onClick={() => setSelectedCategory(null)}
                className="mb-8 text-primary hover:text-primary/80 font-medium flex items-center gap-2 transition-colors"
              >
                ← {t("Orqaga", "Назад")}
              </button>
              
              <div className="mb-12 text-center">
                <h2 className="text-4xl font-heading font-bold mb-4 text-foreground">
                  {language === "uz" 
                    ? categories.find(c => c.id === selectedCategory)?.name.uz 
                    : categories.find(c => c.id === selectedCategory)?.name.ru}
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  {language === "uz" 
                    ? categories.find(c => c.id === selectedCategory)?.description.uz 
                    : categories.find(c => c.id === selectedCategory)?.description.ru}
                </p>
              </div>

              {categoryProducts.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                  {visibleCount < categoryProducts.length && (
                    <div className="mt-10 flex flex-col items-center gap-2">
                      <Button
                        size="lg"
                        variant="outline"
                        onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                      >
                        {t("Yana ko'rsatish", "Показать ещё")}
                      </Button>
                      <p className="text-sm text-muted-foreground">
                        {visibleProducts.length} / {categoryProducts.length}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-16">
                  <div className="w-32 h-32 mx-auto mb-6 opacity-30">
                    <img 
                      src={categories.find(c => c.id === selectedCategory)?.logo} 
                      alt="No products"
                      className="w-full h-full object-contain grayscale"
                    />
                  </div>
                  <p className="text-xl text-muted-foreground">
                    {searchQuery ? t(
                      `"${searchQuery}" bo'yicha natija topilmadi`,
                      `По запросу "${searchQuery}" ничего не найдено`
                    ) : t(
                      "Bu kategoriyada hozircha mahsulotlar yo'q",
                      "В этой категории пока нет товаров"
                    )}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Catalog;

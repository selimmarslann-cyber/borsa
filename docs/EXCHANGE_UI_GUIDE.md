# AntiCEX - UI Style Guide

**Binance-inspired Design System**  
**Last Updated:** 2024

---

## 1. Design Philosophy

Bu proje **Binance**'in profesyonel, temiz ve koyu temalı tasarım dilini takip eder. Ana prensipler:

- **Koyu & Minimal:** Abartısız, odaklı arayüz
- **Profesyonel:** Kripto borsası seviyesinde kalite
- **Tutarlı:** Tüm bileşenler aynı design token'larını kullanır
- **Performanslı:** Hafif animasyonlar, smooth transitions

---

## 2. Color Palette

### Backgrounds

```typescript
bg-main: #020617          // Ana uygulama arka planı (en koyu)
bg-surface: #050814       // Kart/panel arka planları
bg-surfaceSoft: #0B1020   // Hover state'leri ve yumuşak yüzeyler
```

**Kullanım Kuralları:**
- `bg-main`: Root layout, body background
- `bg-surface`: Kartlar, paneller, modal içerikleri
- `bg-surfaceSoft`: Hover state'leri, aktif seçimler, hafif vurgular

### Borders

```typescript
border-subtle: #1F2937    // İnce, profesyonel border'lar
```

**Kullanım:**
- Kartlar: `border border-border-subtle`
- Bölüm ayırıcıları: `border-b border-border-subtle`
- Input'lar: `border border-border-subtle focus:border-accent-primary`

### Text Colors

```typescript
text-primary: #F9FAFB     // Ana metin (yüksek kontrast)
text-muted: #9CA3AF       // İkincil metin, label'lar
```

**Kullanım:**
- Başlıklar, önemli veriler: `text-primary`
- Label'lar, yardımcı metin: `text-muted`
- Hover'da: `hover:text-text-primary`

### Accent Colors

```typescript
accent-primary: #22C55E   // Yeşil - kazançlar, buy emirleri
accent-soft: rgba(34, 197, 94, 0.16)  // Yumuşak yeşil arka plan
```

**Kullanım:**
- Pozitif değişimler: `text-accent-primary`
- Buy button'lar: `bg-accent-primary`
- Aktif tab indicator: `bg-accent-primary`
- Vurgu arka planları: `bg-accent-soft`

### Danger Colors

```typescript
danger: #EF4444           // Kırmızı - kayıplar, sell emirleri
danger-soft: rgba(239, 68, 68, 0.12)  // Yumuşak kırmızı arka plan
```

**Kullanım:**
- Negatif değişimler: `text-danger`
- Sell button'lar: `bg-danger`
- Hata mesajları: `text-danger`
- Vurgu arka planları: `bg-danger-soft`

---

## 3. Spacing Scale

**Base Unit: 4px** (Binance-style)

```
xs:   4px   (0.25rem)   // Minimal spacing
sm:   8px   (0.5rem)    // Küçük elemanlar arası
md:  12px   (0.75rem)   // Orta spacing
base: 16px  (1rem)      // Varsayılan, kart padding
lg:  20px   (1.25rem)   // Büyük elemanlar arası
xl:  24px   (1.5rem)    // Section spacing
2xl: 32px   (2rem)      // Major section spacing
3xl: 40px   (2.5rem)    // Page section spacing
4xl: 48px   (3rem)      // Large gaps
5xl: 64px   (4rem)      // Hero spacing
6xl: 80px   (5rem)      // Extra large gaps
7xl: 96px   (6rem)      // Maximum spacing
```

**Kullanım Örnekleri:**
- Kart padding: `p-4` (16px)
- Button padding: `px-4 py-2` (16px horizontal, 8px vertical)
- Section gap: `gap-4` veya `gap-6`
- Margin: `mb-4`, `mt-6`

---

## 4. Border Radius

```typescript
card: 8px        // Kartlar, paneller
pill: 9999px     // Pill button'lar, badge'ler
```

**Kullanım:**
- Kartlar: `rounded-lg` (8px)
- Button'lar: `rounded` (default) veya `rounded-lg`
- Pill elements: `rounded-full`

---

## 5. Typography

### Font Family
```css
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', ...
```
Sistem fontları kullanılır (performans için).

### Font Sizes & Weights

| Element | Size | Weight | Usage |
|---------|------|--------|-------|
| Heading 1 | `text-2xl` (24px) | `font-bold` | Ana başlıklar |
| Heading 2 | `text-xl` (20px) | `font-bold` | Alt başlıklar |
| Heading 3 | `text-lg` (18px) | `font-semibold` | Section başlıkları |
| Body | `text-sm` (14px) | `font-medium` | Normal metin |
| Small | `text-xs` (12px) | `font-medium` | Yardımcı metin, label'lar |
| Tiny | `text-[10px]` | `font-medium` | Çok küçük metin |

**Kullanım:**
- Trading verisi: `text-sm font-semibold` veya `text-xs font-medium`
- Fiyatlar: `text-sm font-semibold` (önemli), `text-xs` (ikincil)
- Label'lar: `text-xs text-text-muted`

---

## 6. Component Tokens

### Button

**Variants:**
- `primary`: `bg-bg-surface` - Varsayılan buton
- `secondary`: `bg-bg-surfaceSoft` - İkincil aksiyonlar
- `accent`: `bg-accent-primary` - Ana aksiyonlar (buy)
- `danger`: `bg-danger` - Tehlikeli aksiyonlar (sell)
- `ghost`: `bg-transparent` - Minimal butonlar

**Sizes:**
- `sm`: `px-3 py-1.5 text-xs`
- `md`: `px-4 py-2 text-sm` (varsayılan)
- `lg`: `px-6 py-3 text-base font-semibold`

**Hover:**
- Subtle background değişimi: `hover:bg-bg-surfaceSoft`
- Transition: `transition-all duration-150`

### Card

**Variants:**
- `surface`: `bg-bg-surface` - Varsayılan kart
- `surfaceSoft`: `bg-bg-surfaceSoft` - Hover state için
- `elevated`: `bg-bg-surface shadow-lg` - Vurgulanmış kartlar

**Padding:**
- `none`: Padding yok
- `sm`: `p-3` (12px)
- `md`: `p-4` (16px) - Varsayılan
- `lg`: `p-6` (24px)

**Border:**
- `border border-border-subtle rounded-lg`

### Tabs

**Active Tab:**
- Alt çizgi: `border-b-2 border-accent-primary`
- Text: `text-text-primary`

**Inactive Tab:**
- Text: `text-text-muted`
- Hover: `hover:text-text-primary hover:bg-bg-surfaceSoft`

**Container:**
- `border-b border-border-subtle` - Alt border

### Table

**Header:**
- Background: `bg-bg-surfaceSoft/50`
- Text: `text-xs font-medium text-text-muted uppercase`
- Border: `border-b border-border-subtle`

**Rows:**
- Hover: `hover:bg-bg-surfaceSoft/30`
- Border: `divide-y divide-border-subtle`

**Cells:**
- Padding: `px-4 py-2`
- Text: `text-text-primary font-medium`

---

## 7. Hover Behaviors

### Genel Kural
**Hover'da full renk patlaması yok.** Sadece hafif, hissedilir değişimler:

- Background: `hover:bg-bg-surfaceSoft` veya `hover:bg-bg-surfaceSoft/50`
- Text: `hover:text-text-primary` (muted'dan primary'ye)
- Border: Genelde değişmez, özel durumlarda `hover:border-accent-primary`

### Transition Süreleri

```typescript
default: 150ms  // Çoğu element için
slow: 200ms     // Tab'ler, büyük state değişimleri
```

**Kullanım:**
- `transition-all duration-150` - Varsayılan
- `transition-colors duration-150` - Sadece renk değişimleri
- `transition-opacity duration-200` - Fade efektleri

---

## 8. Component Usage Guidelines

### Ana Sayfa Kartları
```tsx
<Card variant="surface" padding="md">
  {/* İçerik */}
</Card>
```

### Trade Panel
```tsx
<Card variant="surfaceSoft" padding="lg">
  {/* Trading içerik */}
</Card>
```

### Market List Item
```tsx
<Card 
  variant="surface" 
  padding="sm" 
  hover
  className="cursor-pointer"
>
  {/* Market item */}
</Card>
```

### Tab Bar
```tsx
<Tabs activeTab={currentTab} onChange={setCurrentTab}>
  <Tab value="gainers" label="Gainers" />
  <Tab value="losers" label="Losers" />
</Tabs>
```

### Button Örnekleri

**Buy Button:**
```tsx
<Button variant="accent" size="lg">
  BUY NOP
</Button>
```

**Sell Button:**
```tsx
<Button variant="danger" size="lg">
  SELL NOP
</Button>
```

**Secondary Action:**
```tsx
<Button variant="secondary" size="md">
  Cancel
</Button>
```

---

## 9. Layout Patterns

### 3-Column Trade Layout

```
┌──────────────┬────────────────────┬──────────────┐
│  18% width   │    47% width       │  35% width   │
│  bg-surface  │    bg-main         │  bg-surface  │
│  border-r    │                    │  border-l    │
└──────────────┴────────────────────┴──────────────┘
```

### Card Spacing

- Kartlar arası: `gap-4` veya `gap-6`
- Kart içi padding: `p-4` (md)
- Section spacing: `mb-6` veya `mt-6`

---

## 10. Best Practices

### ✅ DO

- Her zaman theme token'larını kullan (`bg-surface`, `text-primary`)
- Spacing'de 4px base unit'i takip et
- Hover'da subtle değişimler yap
- Transition sürelerini kısa tut (150-200ms)
- Border radius için `rounded-lg` (8px) veya `rounded-full`

### ❌ DON'T

- Hard-coded renk kodları kullanma (`#FF0000` gibi)
- Aşırı spacing kullanma (max 96px)
- Hover'da agresif renk değişimleri yapma
- Transition sürelerini uzun tutma (>300ms)
- Farklı border radius değerleri kullanma (tutarlı ol)

---

## 11. Accessibility

- **Contrast:** `text-primary` ve `bg-main` yüksek kontrast sağlar
- **Focus States:** `focus:ring-2 focus:ring-accent-primary` kullan
- **Hover:** Keyboard navigation için `hover:` yeterli değil, `focus:` de ekle
- **Color Blindness:** Sadece renge güvenme, icon veya text ekle (up/down arrows)

---

## 12. Dark Theme Best Practices

- **High Contrast:** Önemli veriler için `text-primary`
- **Subtle Borders:** `border-subtle` ile çok ince border'lar
- **Layered Backgrounds:** `bg-main` → `bg-surface` → `bg-surfaceSoft` hiyerarşisi
- **Accent Usage:** Yeşil/kırmızı sadece anlamlı yerlerde (gain/loss, buy/sell)

---

## Resources

- **Theme Tokens:** `lib/theme.ts`
- **Tailwind Config:** `tailwind.config.js`
- **Base Components:** `components/ui/`
- **Example Implementation:** `app/trade/page.tsx`

---

**Son Güncelleme:** 2024  
**Versiyon:** 1.0


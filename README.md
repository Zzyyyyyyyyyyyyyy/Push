# Push Merchant App (Standalone)

独立的商家端 Next.js 应用，运行在端口 **3931**。

## 启动

```bash
cd merchant-app
npm install
npm run dev
# → http://localhost:3931/merchant/dashboard
```

## 结构

```
merchant-app/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # → redirect to /merchant/dashboard
│   ├── globals.css         # Global styles & design tokens
│   └── merchant/           # All merchant routes
│       ├── dashboard/
│       ├── campaigns/
│       ├── applicants/
│       ├── analytics/
│       ├── billing/
│       ├── disputes/
│       ├── integrations/
│       ├── locations/
│       ├── login/
│       ├── messages/
│       ├── notifications/
│       ├── onboarding/
│       ├── payments/
│       ├── qr-codes/
│       ├── settings/
│       └── signup/
├── components/             # Merchant-specific components
├── lib/                    # Supabase, data, merchant lib
├── styles/                 # Auth styles
└── middleware.ts           # Auth guard (merchant only)
```

## 环境变量

如需真实 Supabase 认证，创建 `.env.local`：

```
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_key
```

无环境变量时，受保护路由会重定向到 `/merchant/login`。

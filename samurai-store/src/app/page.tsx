// src/app/page.tsx  トップページ
'use client'; // クライアント（ブラウザ）側で動作

import Link from 'next/link'
import Image from "next/image";
import { useState, useEffect, Suspense } from 'react';
import ProductCard from '@/components/ProductCard'; // 商品カードコンポーネント
import { type ProductData } from '@/types/product';
import { useSearchParams } from 'next/navigation'; // URLクエリパラメーターを取得するNext.jsのHook

// 商品データの型定義
// useStateで使用する
// type Product = {
//   id: number
//   name: string
//   price: number
//   imageUrl?: string
// };
type Product = Pick<ProductData, 'id' | 'name' | 'price' | 'image_url' | 'review_avg' | 'review_count'>;

export default function Home() {
  // 商品データを保持するための状態
  const [pickUp, setPickup] = useState<Product[]>([]);
  const [newArrival, setNewArrival] = useState<Product[]>([]);
  const [hotItems, setHotItems] = useState<Product[]>([]);

  // コンポーネントの表示直後に一度だけ実行される処理
  useEffect(() => {
    // 書き方①
    // // 商品APIからデータを取得
    // fetch('/api/products')
    //   .then(res => res.json()) 　　　　// JSON形式に変換
    //   .then(data => setProducts(data)) // 状態を更新
    //   .catch(err => console.error('商品データの取得に失敗しました。', err)); // エラー時の処理

    // 書き方②
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products/home'); // backエンドへ送信
        const data = await res.json();                 // JSONをJSObjectに変換  Promise.all([])で3件のQueryを実行して結果をレスポンスさせている。
        setPickup(data.pickUp);                        // 変数に保持　変数はProduct格納用として事前にuseStateで宣言
        setNewArrival(data.newArrival);
        setHotItems(data.hotItems);

      } catch (error) {
        // fetch の404・500エラーは自動的に例外になりません。必要なら res.ok を確認します。
        console.error('商品データの取得に失敗しました。', error);
      }
    };
    fetchProducts();
  }, []);

  // URLのパラメーターを読み取る
  // register-page.tsx  >> app-page.tsx
  const searchParams = useSearchParams();
  console.log(searchParams.get('submitted'));
  const message =
    searchParams.get('registered') ? '会員登録が完了しました。' :
      searchParams.get('logged-in') ? 'ログインしました。' :
        searchParams.get('logged-out') ? 'ログアウトしました。' :
          searchParams.get('submitted') ? 'お問い合わせを送信しました。ご返信までしばらくお待ちください。' :
            null;

  // imageUrl={item.image_url ?? undefined}
  // imageUrl?: string; // 商品画像URL  データを省略しても良いがその時は自動的にundefinedとなる。　nullだとエラーになるので上記の処理がいる

  return (

    <div className="min-h-screen font-[family-name:var(--font-geist-sans)]">
      {message && (
        <div className='bg-green-100 text-green-800 p-3 text-center shadow-md'>
          {message}
        </div>
      )}

      <section className="relative w-full h-[60vh] sm:h-[70vh] overflow-hidden">
        <Image
          src="/images/main-visual.jpg"
          alt="最新コレクションを発見"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white p-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 drop-shadow-md text-shadow-lg/50">
            最新コレクションを発見
          </h1>
          <p className="text-base sm:text-lg md:text-xl mb-8 drop-shadow-md text-shadow-lg/50"></p>
          あなたのスタイルをアップグレードするアイテムを見つけよう
          <Link href="/products">
            <button className="px-6 py-3 bg-white text-blue-800 font-semibold rounded-full shadow-md hover:bg-gray-200 transition-colors text-sm sm:text-base border border-gray-700">
              今すぐ見る
            </button>
          </Link>
        </div>
      </section>

      <main className="container mx-auto px-8 pt-8 pb-12 flex-col gap-4 max-w-screen-xl">
        <section>
          <h2>
            <span>Pick Up</span>
            <span className="mx-2 font-light text-gray-400">|</span>
            <span className="text-base">おすすめ商品</span>
          </h2>

          {/*
            Productsコンポーネントに各商品情報をpropsとして渡して呼び出す
          */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
            {pickUp
              .slice(0, 3)
              .map(item => (
                <ProductCard
                  key={`pickup-${item.id}`}
                  id={item.id.toString()}
                  title={item.name}
                  price={item.price}
                  imageUrl={item.image_url ?? undefined}
                  imageSize={400}
                />
              ))}
          </div>
        </section>

        <section>
          <h2>
            <span>New Arrival</span>
            <span className="mx-2 font-light text-gray-400">|</span>
            <span className="text-base">新着商品</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
            {newArrival
              .slice(0, 4)
              .map(item => (
                <ProductCard
                  key={`new-${item.id}`}
                  id={item.id.toString()}
                  title={item.name}
                  price={item.price}
                  imageUrl={item.image_url ?? undefined}
                  rating={item.review_avg}
                  reviewCount={item.review_count}
                  showCartButton
                />
              ))}
          </div>
        </section>

        <section>
          <h2>
            <span>Hot Items</span>
            <span className="mx-2 font-light text-gray-400">|</span>
            <span className="text-base">注目商品</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
            {hotItems
              .slice(0, 4)
              .map(item => (
                <ProductCard
                  key={`featured-${item.id}`}
                  id={item.id.toString()}
                  title={item.name}
                  price={item.price}
                  imageUrl={item.image_url ?? undefined}
                  rating={item.review_avg}
                  reviewCount={item.review_count}
                  showCartButton
                />
              ))}
          </div>
        </section>

      </main>
    </div>
  );
}

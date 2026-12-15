// トップページの表示に特化した商品API として作成

import { NextResponse } from 'next/server';
import { executeQuery } from '@/app/lib/db';
import { type ProductData } from '@/types/product';

// 商品データの型定義
// トップページに必要なデータ型のみ
// ユーティリティ型 Pick<T,k>
type Product = Pick<ProductData, 'id' | 'name' | 'price' | 'image_url' | 'review_avg' | 'review_count'>;

// トップページ専用の商品データ取得
export async function GET() {
  try {
    // 各セクションに対するSELECT文を並行処理で実施
    //  Promise.all([]): 複数の非同期処理を並列に実行・全ての完了を持つ
    const [pickUp, newArrival, hotItems] = await Promise.all([
    　// おすすめ（販売数が多い順）3件
      executeQuery<Product[]>(`
        SELECT id, name, price, image_url
        FROM products
        ORDER BY sales_count DESC
        LIMIT 3;
      `),
      // 新着　4件
      executeQuery<Product[]>(`
          SELECT
          p.id,
          p.name,
          p.price,
          p.image_url,
          COALESCE(ROUND(AVG(r.score), 1), 0) AS review_avg,
          COALESCE(COUNT(r.id), 0) AS review_count
        FROM products AS p
        LEFT JOIN reviews AS r ON r.product_id = p.id
        GROUP BY p.id
        ORDER BY p.created_at DESC
        LIMIT 4;
      `),
      // 注目　4件
      // RAND()  MySqlの関数 0以上1未満
      // s_featured=true で注目商品に絞り、ランダムで並べる
      executeQuery<Product[]>(`
          SELECT
          p.id,
          p.name,
          p.price,
          p.image_url,
          COALESCE(ROUND(AVG(r.score), 1), 0) AS review_avg,
          COALESCE(COUNT(r.id), 0) AS review_count
        FROM products AS p
        LEFT JOIN reviews AS r ON r.product_id = p.id
        WHERE p.is_featured = true
        GROUP BY p.id
        ORDER BY RAND()
        LIMIT 4;
      `)
    ]);

    // 取得したデータをJSON形式で返却
    return NextResponse.json({ pickUp, newArrival, hotItems });

  } catch (err) {
    console.error('トップページ商品取得エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}